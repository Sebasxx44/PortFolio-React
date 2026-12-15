import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FlowLab } from "./FlowLab";

let visibility: (ratio: number) => void;
let reduce = false;
let portrait = false;

beforeEach(() => {
  reduce = false;
  portrait = false;
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") ? reduce : portrait,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        visibility = (intersectionRatio) =>
          callback(
            [{ intersectionRatio } as IntersectionObserverEntry],
            {} as IntersectionObserver,
          );
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
function playback(ratio = 1) {
  vi.useFakeTimers();
  const { container } = render(<FlowLab locale="es" />);
  const video = container.querySelector("video")!;
  const cinema = container.querySelector(".cinema")!;
  act(() => visibility(ratio));
  Object.defineProperty(video, "paused", { value: false, writable: true });
  fireEvent.play(video);
  fireEvent.playing(video);
  const expanded = () => cinema.classList.contains("expanded");
  return { cinema, video, expanded };
}

describe("Capabilities", () => {
  it("plays the film in a loop in view without chapters, seek bar or timer", () => {
    const { container } = render(<FlowLab locale="es" />);
    const video = container.querySelector("video")!;
    expect(video.loop).toBe(true);
    expect(video.controls).toBe(false);
    expect(video.muted).toBe(true);
    expect(video.preload).toBe("none");
    expect(video.play).not.toHaveBeenCalled();
    act(() => visibility(0.8));
    expect(video.play).toHaveBeenCalledOnce();
    expect(container.querySelector("ol,input[type=range],time")).toBeNull();
    expect(container.textContent).not.toMatch(/\d+:\d+|reel/i);
    act(() => visibility(0));
    expect(video.pause).toHaveBeenCalled();
  });
  it("respects manual pause across scroll changes", () => {
    const { container } = render(<FlowLab locale="es" />);
    const video = container.querySelector("video")!;
    act(() => visibility(0.8));
    Object.defineProperty(video, "paused", { value: false });
    fireEvent.play(video);
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    act(() => {
      visibility(0);
      visibility(1);
    });
    expect(video.play).toHaveBeenCalledTimes(1);
    expect(video.pause).toHaveBeenCalled();
  });
  it("uses the portrait edit on a phone and requires an action for reduced motion", () => {
    reduce = true;
    portrait = true;
    const { container } = render(<FlowLab locale="es" />);
    const video = container.querySelector("video")!;
    act(() => visibility(1));
    expect(video.play).not.toHaveBeenCalled();
    expect(video.src).toContain("orbit-vertical.mp4");
    expect(video.querySelectorAll("track")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Activar sonido" }));
    expect(video.muted).toBe(false);
    expect(video.play).toHaveBeenCalledOnce();
  });
  it("fills the viewport after three uninterrupted seconds and hides idle controls", () => {
    const { cinema, video, expanded } = playback();
    video.currentTime = 12;
    video.muted = false;
    tick(2999);
    expect(expanded()).toBe(false);
    tick(1);
    expect(expanded()).toBe(true);
    expect(cinema.querySelector("video")).toBe(video);
    expect(video.currentTime).toBe(12);
    expect(video.muted).toBe(false);
    expect(video.pause).not.toHaveBeenCalled();
    tick(1499);
    expect(cinema.hasAttribute("data-idle")).toBe(false);
    tick(1);
    expect(cinema.hasAttribute("data-idle")).toBe(true);
    fireEvent.pointerMove(window);
    expect(cinema.hasAttribute("data-idle")).toBe(false);
    fireEvent.click(
      screen.getByRole("button", { name: "Salir de pantalla completa" }),
    );
    tick(3500);
    expect(expanded()).toBe(false);
  });
  it("excludes partial visibility, stalls, pauses, seeks and hidden tabs", () => {
    const { video, expanded } = playback(0.6);
    tick(3500);
    expect(expanded()).toBe(false);
    act(() => visibility(0.9));
    for (const interrupt of [
      fireEvent.waiting,
      fireEvent.pause,
      fireEvent.seeking,
    ]) {
      tick(2100);
      interrupt(video);
      tick(1200);
      expect(expanded()).toBe(false);
      fireEvent.play(video);
      fireEvent.playing(video);
    }
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    tick(4000);
    expect(expanded()).toBe(false);
    hidden.mockReturnValue(false);
    fireEvent(document, new Event("visibilitychange"));
    tick(2999);
    expect(expanded()).toBe(false);
    tick(1);
    expect(expanded()).toBe(true);
  });
  it("allows Escape and scrolling to exit until the viewer returns", () => {
    const { expanded } = playback();
    tick(3000);
    fireEvent.keyDown(window, { key: "Escape" });
    act(() => {
      visibility(0.5);
      visibility(1);
    });
    tick(4000);
    expect(expanded()).toBe(false);
    act(() => {
      visibility(0);
      visibility(1);
    });
    tick(3000);
    expect(expanded()).toBe(true);
    vi.stubGlobal("scrollY", 80);
    fireEvent.scroll(window);
    tick(5000);
    expect(expanded()).toBe(false);
  });
  it("does not auto-expand for reduced motion, even during playback", () => {
    reduce = true;
    const { expanded } = playback();
    tick(4000);
    expect(expanded()).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Pantalla completa" }));
    expect(expanded()).toBe(true);
  });
});
