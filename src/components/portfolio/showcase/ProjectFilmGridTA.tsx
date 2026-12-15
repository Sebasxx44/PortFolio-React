import { FiArrowUpRight } from "react-icons/fi";
import { projects } from "../content";
import type { Locale, PortfolioPreferences } from "../types";
import "./project-film.css";

const selection: Record<string, Record<Locale, string>> = {
  salchiwarrior: {
    es: "Carta 3D y pedidos por sede",
    en: "3D menu and branch selection",
    pt: "Cardápio 3D e pedidos por unidade",
  },
  "everest-cocktails": {
    es: "Cócteles en 3D y mezcla de sabores",
    en: "3D cocktails and flavor combinations",
    pt: "Coquetéis 3D e mistura de sabores",
  },
  "milkshake-bogota": {
    es: "Malteadas personalizables",
    en: "Build your own milkshake",
    pt: "Milk-shakes personalizados",
  },
  "corintios-pizza-corales": {
    es: "Carta digital y pedidos por WhatsApp",
    en: "Digital menu and WhatsApp orders",
    pt: "Cardápio digital e pedidos por WhatsApp",
  },
  "purple-cocktail": {
    es: "Exploración de ingredientes",
    en: "Ingredient explorer",
    pt: "Exploração de ingredientes",
  },
  "cholados-faber-y-paty": {
    es: "Galería interactiva de cholados",
    en: "Interactive shaved ice gallery",
    pt: "Galeria interativa de cholados",
  },
  "lovely-moments": {
    es: "Vitrina de flores y regalos",
    en: "Flower and gift shop",
    pt: "Vitrine de flores e presentes",
  },
};

const featured = Object.keys(selection).flatMap((id) =>
  projects.filter((project) => project.id === id),
);
const archive = {
  es: "Explorar todos los proyectos",
  en: "Explore all projects",
  pt: "Explorar todos os projetos",
};
export const allProjectsLabel = (locale: Locale) => archive[locale];

export function ProjectFilmGridTA({
  preferences,
}: {
  preferences: PortfolioPreferences;
}) {
  const { locale, copy } = preferences;
  return (
    <ul className="project-film-grid" aria-label={copy.workLabel}>
      {featured.map(({ id, title, url, image }) => (
        <li key={id}>
          <a
            className="film-tile"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              copy.live + " · " + title + " · " + selection[id][locale]
            }
          >
            <div className="featured-art">
              <img
                src={`/images/optimized/${image}.webp`}
                alt=""
                width="1600"
                height="1000"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="featured-info">
              <h3>{title}</h3>
              <FiArrowUpRight aria-hidden="true" />
              <p>{selection[id][locale]}</p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
