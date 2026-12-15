import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { copy, projects } from "../content";
import { ProjectFilmGridTA } from "./ProjectFilmGridTA";

afterEach(cleanup);
describe("Selected work", () => {
  it.each(["es", "en", "pt"] as const)(
    "links each of the seven tiles directly to a project in %s",
    (locale) => {
      const prefs = { locale, copy: copy[locale], setLocale: vi.fn() };
      const view = render(<ProjectFilmGridTA preferences={prefs} />);
      const tiles = view.getAllByRole("listitem");
      const links = view.getAllByRole("link");
      expect(tiles).toHaveLength(7);
      expect(new Set(links.map((item) => item.getAttribute("href"))).size).toBe(
        7,
      );
      for (const tile of tiles) {
        const target = tile.querySelector("a")?.getAttribute("href");
        const project = projects.find((project) => project.url === target);
        expect(project).toBeDefined();
        expect(tile.querySelector("img")?.getAttribute("src")).toBe(
          "/images/optimized/" + project?.image + ".webp",
        );
      }
    },
  );
});
