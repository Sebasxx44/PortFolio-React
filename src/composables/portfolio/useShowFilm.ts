import { useSyncExternalStore } from "react";

// Match the mobile navigation and keep the film off wide phones when rotated.
const mobile = window.matchMedia(
  "(max-width: 860px), (pointer: coarse) and (max-height: 600px)",
);

function subscribe(update: () => void) {
  mobile.addEventListener("change", update);
  return () => mobile.removeEventListener("change", update);
}

export function useShowFilm() {
  return useSyncExternalStore(subscribe, () => !mobile.matches);
}
