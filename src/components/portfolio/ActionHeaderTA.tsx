import type { SectionHeaderProps } from "@/components/portfolio/types";
import { useShowFilm } from "@/composables/portfolio/useShowFilm";

export function SectionNumber({ number }: { number: string }) {
  const showFilm = useShowFilm();
  return (
    <span className="section-number">
      {showFilm ? number : String(Number(number) - 1).padStart(2, "0")}
    </span>
  );
}

export const ActionHeaderTA = ({
  number,
  label,
  title,
  children,
  light = false,
}: SectionHeaderProps) => (
  <header className={`section-header ${light ? "section-header--light" : ""}`}>
    <p className="eyebrow">
      <SectionNumber number={number} />
      {label}
    </p>
    <div className="section-heading-row">
      <h2 id={`section-heading-${number}`}>{title}</h2>
      {children}
    </div>
  </header>
);
