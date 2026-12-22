import { useEffect, useRef, useState } from "react";
import {
  navigationSections,
  type NavigationState,
} from "@/components/portfolio/types";
import { useShowFilm } from "./useShowFilm";

const sectionsWithoutFilm = navigationSections.filter(
  (id) => id !== "laboratorio",
);

export const useNavigation = () => {
  const showFilm = useShowFilm();
  const sections = showFilm ? navigationSections : sectionsWithoutFilm;
  // State
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);

  // Effects
  useEffect(() => {
    // React mounts the sections after the browser's first fragment lookup.
    if (!showFilm && window.location.hash === "#laboratorio")
      history.replaceState(history.state, "", "#work");
    const hash = window.location.hash;
    if (!hash || window.scrollY > 0) return;
    let live = true;
    const target = document.getElementById(hash.slice(1));
    void document.fonts.ready.then(() => {
      if (live && window.location.hash === hash && window.scrollY === 0) {
        target?.scrollIntoView({ behavior: "instant" });
      }
    });
    return () => {
      live = false;
    };
  }, [showFilm]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    for (const id of ["home", ...sections, "contact"]) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 860) close();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return {
    sections,
    navigation: {
      open,
      active,
      toggleRef,
      panelRef,
      close,
      toggle: () => setOpen((value) => !value),
    } satisfies NavigationState,
  };
};
