import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  FiArrowUpRight,
  FiMaximize,
  FiMinimize,
  FiPause,
  FiPlay,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import { projects } from "../content";
import type { Locale } from "../types";
import "./film-player.css";

const text = {
  es: {
    title: "Podemos hacer esto",
    highlight: "posible.",
    overview:
      "Una landing 3D conectada a una API, un dashboard de ventas, consultas SQL con funciones de ventana, análisis con IA y un despliegue gradual con pruebas automatizadas.",
    note: "Demostración con datos simulados",
    visit: "Visitar la landing",
    sound: "Activar sonido",
    mute: "Silenciar",
    pause: "Pausar",
    play: "Reproducir",
    loading: "Cargando video…",
    failed: "No se pudo reproducir el video.",
    retry: "Reintentar",
    open: "Abrir video",
    full: "Pantalla completa",
    restore: "Salir de pantalla completa",
  },
  en: {
    title: "We can make this",
    highlight: "happen.",
    overview:
      "A 3D landing page connected to an API, a sales dashboard, SQL window functions, AI analysis and a gradual rollout with automated testing.",
    note: "Demo with simulated data",
    visit: "Visit the landing page",
    sound: "Sound on",
    mute: "Mute",
    pause: "Pause",
    play: "Play",
    loading: "Loading video…",
    failed: "Couldn’t play the video.",
    retry: "Try again",
    open: "Open video",
    full: "Fullscreen",
    restore: "Exit fullscreen",
  },
  pt: {
    title: "Podemos tornar isso",
    highlight: "possível.",
    overview:
      "Uma landing page 3D conectada a uma API, um painel de vendas, funções de janela em SQL, análise com IA e implantação gradual com testes automatizados.",
    note: "Demonstração com dados simulados",
    visit: "Visitar a landing page",
    sound: "Ativar som",
    mute: "Silenciar",
    pause: "Pausar",
    play: "Reproduzir",
    loading: "Carregando vídeo…",
    failed: "Não foi possível reproduzir o vídeo.",
    retry: "Tentar novamente",
    open: "Abrir vídeo",
    full: "Tela cheia",
    restore: "Sair da tela cheia",
  },
};
const project = projects.find((p) => p.id === "orbit")!;
const languages = { es: "Español", en: "English", pt: "Português" };
const captionLabels = { es: "Subtítulos", en: "Subtitles", pt: "Legendas" };
const portraitScreen = "(orientation: portrait)";
const reducedMotion = "(prefers-reduced-motion: reduce)";
const dwell = 3000;
const watchThreshold = 0.7;
type Screen = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type Playback = "paused" | "loading" | "slow" | "playing" | "native" | "error";
const chromeOnIPhone = /iPhone.*CriOS\//.test(navigator.userAgent);

// Animate the picture inside its letterbox, keeping the same video and decoder.
function movePicture(v: HTMLVideoElement, from: DOMRect, opening: boolean) {
  if (!v.animate || !v.videoHeight || window.matchMedia(reducedMotion).matches)
    return;
  const to = v.getBoundingClientRect();
  const ratio = v.videoWidth / v.videoHeight;
  const width = (r: DOMRect) => Math.min(r.width, r.height * ratio);
  if (!width(to) || !width(from)) return;
  const x = from.left - to.left + (from.width - to.width) / 2;
  const y = from.top - to.top + (from.height - to.height) / 2;
  const scale = width(from) / width(to);
  return v.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(${scale})`, zIndex: 1001 },
      { transform: "none", zIndex: 1001 },
    ],
    {
      duration: opening ? 810 : 490,
      easing: opening
        ? "cubic-bezier(.2,.8,.2,1)"
        : "cubic-bezier(.25,.8,.25,1)",
    },
  );
}

// Extend the colors at the edge of the frame into any unused screen space.
// A small canvas keeps the text and controls in the actual film pixel-sharp.
function useEdgeColors(
  media: React.RefObject<Screen | null>,
  visible: boolean,
) {
  const edges = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const video = media.current;
    if (!visible || !video || !video.requestVideoFrameCallback) return;
    const canvas = edges.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;
    let frame = 0;
    const paint = () => {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (w && h && video.readyState >= 2) {
        const ratio = window.innerWidth / window.innerHeight;
        if (Math.abs(ratio - w / h) < 0.002) return;
        const above = ratio < w / h;
        const dx = above ? 0 : 12;
        const dy = above ? 12 : 0;
        const sw = above ? w : 4;
        const sh = above ? 4 : h;
        for (const side of [0, 1]) {
          context.drawImage(
            video,
            side * (w - sw),
            side * (h - sh),
            sw,
            sh,
            side * dx,
            side * dy,
            24 - dx,
            24 - dy,
          );
        }
      }
    };
    const draw = () => {
      paint();
      frame = video.requestVideoFrameCallback(draw);
    };
    draw();
    window.addEventListener("resize", paint);
    return () => {
      video.cancelVideoFrameCallback(frame);
      window.removeEventListener("resize", paint);
    };
  }, [visible, media]);
  return edges;
}

export function FlowLab({ locale }: { locale: Locale }) {
  const copy = text[locale];
  const section = useRef<HTMLElement>(null);
  const media = useRef<Screen>(null);
  const stage = useRef<HTMLDivElement>(null);
  const intent = useRef<"auto" | "play" | "pause">("auto");
  const [playback, setPlayback] = useState<Playback>("paused");
  const playing = playback === "playing";
  const loading = playback === "loading" || playback === "slow";
  const canRetry = playback === "error" || playback === "slow";
  const [muted, setMuted] = useState(true);
  const [nativeFull, setNativeFull] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [idle, setIdle] = useState(false);
  const full = nativeFull || immersive;
  const edges = useEdgeColors(media, full);
  const previousFrame = useRef<DOMRect | undefined>(undefined);
  const viewed = useRef(false);
  const [portrait, setPortrait] = useState(
    () => window.matchMedia(portraitScreen).matches,
  );
  const lastTime = useRef(0);
  const attempt = useRef<Promise<void> | null>(null);
  const coverTap = useRef<number | null>(null);
  const pause = useCallback((v: HTMLVideoElement) => {
    coverTap.current = null;
    attempt.current = null;
    v.pause();
  }, []);
  const failed = useCallback((v: HTMLVideoElement, denied = false) => {
    const tap = coverTap.current;
    coverTap.current = null;
    attempt.current = null;
    intent.current = "pause";
    setPlayback(denied ? "native" : "error");
    // Chrome on iPhone can play the MP4 directly even when inline playback
    // fails. Only follow the visitor's recent, explicit cover tap.
    if (
      tap !== null &&
      performance.now() - tap < 5000 &&
      !document.hidden &&
      location.hash === "#laboratorio"
    ) {
      const bounds = v.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight)
        window.location.assign(v.src);
    }
  }, []);
  const start = useCallback(
    (
      v: HTMLVideoElement,
      reason: "auto" | "tap" | "retry" | "cover" = "tap",
    ) => {
      coverTap.current =
        chromeOnIPhone && reason === "cover" ? performance.now() : null;
      if (reason === "retry" && v.currentTime > 0)
        lastTime.current = v.currentTime;
      if (reason === "retry" || v.error) v.load();
      if (v.paused || reason === "retry") setPlayback("loading");
      // Keep play() in the tap handler. A pending request can outlive a retry.
      const play = () => {
        const request = v.play();
        attempt.current = request;
        void request.then(
          () => {
            if (request !== attempt.current) return;
            attempt.current = null;
            coverTap.current = null;
          },
          (e: DOMException) => {
            if (request !== attempt.current) return;
            attempt.current = null;
            if (e.name === "NotAllowedError" && !v.muted) {
              v.muted = true;
              setMuted(true);
              play();
              return;
            }
            if (
              e.name === "AbortError" ||
              (e.name === "NotAllowedError" && reason === "auto")
            ) {
              coverTap.current = null;
              if (v.paused && !v.error) setPlayback("paused");
              return;
            }
            failed(v, e.name === "NotAllowedError");
          },
        );
      };
      play();
    },
    [failed],
  );
  useEffect(() => {
    if (playback !== "loading") return;
    // Offer recovery without interrupting a slow but healthy download.
    const timer = window.setTimeout(() => setPlayback("slow"), 8000);
    return () => window.clearTimeout(timer);
  }, [playback]);
  const [subtitlePrefs, setSubtitlePrefs] = useState<
    Partial<Record<Locale, boolean>>
  >({});
  const captions = subtitlePrefs[locale] ?? locale !== "es";
  const sound = muted ? copy.sound : copy.mute;
  const toggle = () => {
    const v = media.current;
    if (!v) return;
    const play = (v.paused && !loading) || playback === "error";
    intent.current = play ? "play" : "pause";
    if (play) start(v, playback === "error" ? "retry" : "tap");
    else {
      pause(v);
      setPlayback("paused");
    }
  };
  const retry = () => {
    const v = media.current;
    if (!v) return;
    intent.current = "play";
    start(v, "retry");
  };
  const audio = () => {
    const v = media.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) {
      intent.current = "play";
      start(v);
    }
  };
  const fitViewport = useCallback((open: boolean) => {
    previousFrame.current = media.current?.getBoundingClientRect();
    setImmersive(open);
  }, []);
  useLayoutEffect(() => {
    const v = media.current;
    const from = previousFrame.current;
    previousFrame.current = undefined;
    if (!v || !from) return;
    const animation = movePicture(v, from, immersive);
    return () => animation?.cancel();
  }, [immersive]);
  const expand = async () => {
    const screen = stage.current;
    const v = media.current;
    if (!screen || !v) return;
    viewed.current = true;
    if (immersive) {
      fitViewport(false);
      return;
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    try {
      if (document.fullscreenEnabled) {
        await screen.requestFullscreen();
        return;
      }
      if (v.webkitEnterFullscreen) {
        v.webkitEnterFullscreen();
        return;
      }
    } catch {
      /* Embedded browsers can limit native fullscreen. */
    }
    fitViewport(true);
  };

  useEffect(() => {
    if (!full || !playing) {
      setIdle(false);
      return;
    }
    let timer: number;
    const reveal = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 1500);
    };
    reveal();
    window.addEventListener("pointermove", reveal);
    window.addEventListener("click", reveal);
    window.addEventListener("keydown", reveal);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", reveal);
      window.removeEventListener("click", reveal);
      window.removeEventListener("keydown", reveal);
    };
  }, [full, playing]);

  useEffect(() => {
    if (!immersive) return;
    // Keep the page scrollable. A swipe or wheel continues into the next section.
    const top = window.scrollY;
    const leave = () => fitViewport(false);
    const scroll = () => {
      if (Math.abs(window.scrollY - top) > 6) leave();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
      if (
        event.key === "Tab" &&
        !stage.current?.contains(document.activeElement)
      ) {
        event.preventDefault();
        stage.current?.querySelector("button")?.focus({ preventScroll: true });
      }
    };
    const focus = (event: FocusEvent) => {
      // A tap on the picture focuses the section in browsers that do not
      // expose a tab stop on videos without native controls.
      if (
        event.target !== section.current &&
        !stage.current?.contains(event.target as Node)
      )
        leave();
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("focusin", focus);
    window.addEventListener("popstate", leave);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
      window.removeEventListener("focusin", focus);
      window.removeEventListener("popstate", leave);
    };
  }, [immersive, fitViewport]);
  useEffect(() => {
    const v = media.current;
    if (v)
      for (const tr of Array.from(v.textTracks)) {
        tr.mode = captions && tr.language === locale ? "showing" : "disabled";
      }
  }, [locale, captions, portrait]);
  useEffect(() => {
    const screen = window.matchMedia(portraitScreen);
    const resize = () => {
      if (!media.current || document.fullscreenElement) return;
      lastTime.current = media.current.currentTime;
      setPortrait(screen.matches);
    };
    const fullscreen = () => {
      setNativeFull(document.fullscreenElement === stage.current);
      if (!document.fullscreenElement && screen.matches !== portrait) resize();
    };
    document.addEventListener("fullscreenchange", fullscreen);
    screen.addEventListener("change", resize);
    return () => {
      document.removeEventListener("fullscreenchange", fullscreen);
      screen.removeEventListener("change", resize);
    };
  }, [portrait]);

  useEffect(() => {
    const v = media.current;
    if (!v) return;
    const reduced = window.matchMedia(reducedMotion);
    let visible = false;
    let centered = false;
    let running = false;
    let timer: number | undefined;
    // Count contiguous playback, excluding buffering, seeking and background tabs.
    const watching = () =>
      centered &&
      running &&
      !v.paused &&
      !document.hidden &&
      !viewed.current &&
      !reduced.matches &&
      !document.fullscreenElement;
    const cancel = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };
    const watch = () => {
      if (!watching()) return cancel();
      if (timer !== undefined) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        if (!watching()) return;
        viewed.current = true;
        fitViewport(true);
      }, dwell);
    };
    const resume = () => {
      coverTap.current = null;
      setPlayback("playing");
      running = true;
      watch();
    };
    const suspend = () => {
      running = false;
      cancel();
    };
    const sync = () => {
      const shouldPlay =
        intent.current === "play" ||
        (intent.current === "auto" && !reduced.matches);
      if (!visible || document.hidden || !shouldPlay) {
        pause(v);
      } else if (v.paused && !attempt.current) start(v, "auto");
      watch();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.45) visible = true;
        if (entry.intersectionRatio < 0.14) {
          visible = false;
          viewed.current = false;
        }
        centered = entry.intersectionRatio >= watchThreshold;
        sync();
      },
      { threshold: [0.14, 0.45, watchThreshold] },
    );
    const cover = document.querySelector<HTMLAnchorElement>(
      "[data-open-showcase]",
    );
    const fromCover = (ev: MouseEvent) => {
      if (ev.button || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey)
        return;
      ev.preventDefault();
      intent.current = "play";
      viewed.current = false;
      suspend();
      lastTime.current = 0;
      if (v.readyState >= HTMLMediaElement.HAVE_METADATA && v.currentTime > 0)
        v.currentTime = 0;
      v.muted = false;
      // Request playback during the original tap, before changing focus or URL.
      start(v, "cover");
      setMuted(false);
      if (location.hash !== "#laboratorio")
        history.pushState(null, "", "#laboratorio");
      section.current?.scrollIntoView({ behavior: "instant" });
      section.current?.focus({ preventScroll: true });
    };
    observer.observe(v);
    v.addEventListener("playing", resume);
    v.addEventListener("waiting", suspend);
    v.addEventListener("seeking", suspend);
    v.addEventListener("pause", suspend);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    cover?.addEventListener("click", fromCover);
    return () => {
      cancel();
      observer.disconnect();
      v.removeEventListener("playing", resume);
      v.removeEventListener("waiting", suspend);
      v.removeEventListener("seeking", suspend);
      v.removeEventListener("pause", suspend);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      cover?.removeEventListener("click", fromCover);
      pause(v);
    };
  }, [portrait, fitViewport, start, pause]);
  const slug = portrait ? "orbit-vertical" : "orbit";
  const videoUrl = `/media/${slug}.mp4?v=${portrait ? "mobile2" : "titanium"}`;
  const playLabel = playing || loading ? copy.pause : copy.play;
  const directLink = (
    <a href={videoUrl} target="_blank" rel="noopener noreferrer">
      {copy.open} <FiArrowUpRight aria-hidden="true" />
    </a>
  );
  return (
    <section
      className="section-shell capabilities"
      id="laboratorio"
      ref={section}
      tabIndex={-1}
      aria-labelledby="section-heading-01"
      aria-describedby="capabilities-overview"
    >
      <p id="capabilities-overview" className="sr-only">
        {copy.overview}
      </p>
      <div
        ref={stage}
        className={
          "cinema" + (full ? " expanded" : "") + (portrait ? " vertical" : "")
        }
        data-idle={(full && idle && playing) || undefined}
      >
        <div className="cinema-head">
          <h2 id="section-heading-01">
            {copy.title} <span>{copy.highlight}</span>
          </h2>
          <div className="cinema-tools">
            <div className="cinema-actions">
              <button
                type="button"
                className="audio-control"
                title={sound}
                aria-label={sound}
                onClick={audio}
              >
                {muted ? <FiVolumeX /> : <FiVolume2 />}
                <span>{sound}</span>
              </button>
              <button
                type="button"
                onClick={toggle}
                aria-label={playLabel}
                title={playLabel}
              >
                {playing || loading ? <FiPause /> : <FiPlay />}
              </button>
              {full && (
                <button
                  type="button"
                  className="caption-toggle"
                  aria-label={captionLabels[locale]}
                  aria-pressed={captions}
                  onClick={() =>
                    setSubtitlePrefs({ ...subtitlePrefs, [locale]: !captions })
                  }
                >
                  CC
                </button>
              )}
              <button
                type="button"
                onClick={expand}
                aria-label={full ? copy.restore : copy.full}
                title={full ? copy.restore : copy.full}
              >
                {full ? <FiMinimize /> : <FiMaximize />}
              </button>
            </div>
          </div>
        </div>
        <div className="cinema-stage">
          <canvas
            className="cinema-edges"
            ref={edges}
            width="24"
            height="24"
            aria-hidden="true"
          />
          <video
            ref={media}
            loop
            muted={muted}
            playsInline
            preload={chromeOnIPhone ? "metadata" : "none"}
            controls={playback === "native"}
            disablePictureInPicture
            src={videoUrl}
            poster={`/media/${slug}.webp?v=titanium`}
            aria-label={copy.overview}
            onPlay={(e) => {
              if (e.currentTarget.controls) intent.current = "play";
            }}
            onClick={(event) => {
              // paused becomes false before the first frame is available.
              if (loading || playback === "native") return;
              const e = event.nativeEvent;
              // The first tap on touchscreens reveals the controls.
              if (
                full &&
                idle &&
                "pointerType" in e &&
                e.pointerType === "touch"
              )
                return;
              toggle();
            }}
            onWaiting={(e) => {
              if (!e.currentTarget.paused && !e.currentTarget.error)
                setPlayback((s) => (s === "slow" ? s : "loading"));
            }}
            onPause={(e) => {
              if (e.currentTarget.paused && !e.currentTarget.error)
                setPlayback((s) =>
                  s === "error" || s === "native" ? s : "paused",
                );
            }}
            onError={(e) => {
              if (e.target !== e.currentTarget) return;
              failed(e.currentTarget);
            }}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onLoadedMetadata={(e) => {
              if (lastTime.current > 0) {
                e.currentTarget.currentTime = lastTime.current;
                lastTime.current = 0;
              }
            }}
          >
            {Object.entries(languages).map(([lang, name]) => (
              <track
                key={lang}
                kind="subtitles"
                label={name}
                srcLang={lang}
                src={`/media/orbit-${lang}.vtt`}
              />
            ))}
          </video>
          {playback === "paused" && (
            <button
              type="button"
              onClick={toggle}
              aria-label={copy.play}
              className="resume-film"
            >
              <FiPlay />
            </button>
          )}
          {(loading || canRetry) && (
            <div className="film-status">
              <span role="status">{loading ? copy.loading : copy.failed}</span>
              {canRetry && (
                <div>
                  <button type="button" onClick={retry}>
                    {copy.retry}
                  </button>
                  {directLink}
                </div>
              )}
            </div>
          )}
        </div>
        {playback === "native" && (
          <div className="film-direct">{directLink}</div>
        )}
      </div>
      <div className="cinema-credit">
        <span>
          <strong>ORBIT Audio</strong>
          <span>{copy.note}</span>
        </span>
        <a href={project.url} target="_blank" rel="noreferrer">
          {copy.visit} <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
