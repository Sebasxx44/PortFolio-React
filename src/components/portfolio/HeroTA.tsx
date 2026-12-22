import { lazy, Suspense, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  FiArrowDownRight,
  FiArrowUpRight,
  FiCode,
  FiDownload,
  FiVolume2,
} from "react-icons/fi";
import { cv, github, linkedin } from "./content";
import type { PortfolioPreferences } from "./types";

const SculptureCanvasTA = lazy(() => import("./SculptureCanvasTA"));

const localClock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function TimeInPereira() {
  const [clock, setClock] = useState(() => localClock.format(Date.now()));
  useEffect(() => {
    const id = window.setInterval(
      () => setClock(localClock.format(Date.now())),
      10000,
    );
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="hero-location">
      <span className="clock-face" aria-hidden="true" />
      Pereira, Colombia <time>{clock}</time>
    </div>
  );
}

function Signature() {
  return (
    <svg
      className="signature"
      aria-hidden="true"
      viewBox="0 0 305 130"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        pathLength="1"
        d="M97 34C121 6 90 9 59 21C17 37 13 52 38 53C63 55 133 46 95 71C60 95 2 106 14 89C23 78 55 71 82 65L106 59C146 50 132 34 117 48C97 66 106 78 128 63Q152 47 173 16C188-6 165 1 151 32Q143 47 136 69C178 28 182 45 159 63Q143 74 142 68C148 73 176 57 195 47C210 38 211 39 192 42C171 47 158 79 194 54L207 44C197 61 192 71 219 51L230 39L259 39Q240 51 215 64L257 60Q207 70 176 78Q131 88 66 104Q170 85 282 87"
      />
      <path pathLength="1" d="M142 105Q200 88 292 81" />
    </svg>
  );
}

function Portrait({ description }: { description: string }) {
  const reducedMotion = Boolean(useReducedMotion());
  return (
    <div className="portrait-art" role="img" aria-label={description}>
      <svg className="print-halo" viewBox="0 0 560 560" aria-hidden="true">
        <defs>
          <linearGradient
            id="print-blue"
            gradientUnits="userSpaceOnUse"
            x1="100"
            y1="34"
            x2="452"
            y2="482"
          >
            <stop stopColor="#5997ff" />
            <stop offset=".43" stopColor="currentColor" />
            <stop offset="1" stopColor="#174ce0" />
          </linearGradient>
          <clipPath id="print-rays">
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${(i * 360) / 14 + 8} 280 280)`}
                d="M274 295L242 33L319 33L291 295Z"
              />
            ))}
            <circle cx="280" cy="280" r="165" />
          </clipPath>
        </defs>
        <rect
          width="560"
          height="560"
          fill="url(#print-blue)"
          clipPath="url(#print-rays)"
        />
      </svg>
      <div className="sculpture-stage">
        <div className="sculpture-fallback">
          <img
            src="/models/sebaz-avatar-texture.webp"
            alt=""
            width="1200"
            height="1185"
            fetchPriority="high"
          />
        </div>
        <Suspense fallback={null}>
          <SculptureCanvasTA
            finish="natural"
            paused={false}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      </div>
      <Signature />
    </div>
  );
}

export const HeroTA = ({
  preferences,
  showFilm,
}: {
  preferences: PortfolioPreferences;
  showFilm: boolean;
}) => {
  const { copy, locale } = preferences;
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-composition">
        <div className="hero-copy">
          <p className="hero-discipline">
            <FiCode aria-hidden="true" />
            {copy.discipline}
          </p>
          <h1 id="hero-title">
            Sebastián
            <br />
            <span className="name-finish">Sánchez</span>
            <span className="name-dot">.</span>
          </h1>
          <p className="hero-intro">{copy.intro}</p>
          <div className="hero-actions">
            <a href="#work" className="hero-primary">
              {copy.viewWork}
              <FiArrowDownRight aria-hidden="true" />
            </a>
            {showFilm && (
              <a
                href="#laboratorio"
                data-open-showcase
                className="showcase-intro"
                title={
                  {
                    es: "Ver con sonido",
                    en: "Play with sound",
                    pt: "Ver com som",
                  }[locale]
                }
              >
                <span>
                  <FiVolume2 aria-hidden="true" />
                </span>
                {copy.watch}
              </a>
            )}
          </div>
        </div>
        <Portrait description={copy.sculpture} />
      </div>
      <div className="hero-bottom">
        <TimeInPereira />
        <div className="hero-links">
          <a href={github} target="_blank" rel="noopener noreferrer">
            GitHub <FiArrowUpRight aria-hidden="true" />
          </a>
          <a href={linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <FiArrowUpRight aria-hidden="true" />
          </a>
          <a href={cv[locale]} download>
            {copy.cv}
            <FiDownload aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
