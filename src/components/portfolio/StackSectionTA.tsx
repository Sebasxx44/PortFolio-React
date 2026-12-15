import { createElement, useState } from "react";
import { FiArrowDownRight } from "react-icons/fi";
import {
  SiReact,
  SiNuxtdotjs,
  SiVuedotjs,
  SiNextdotjs,
  SiTypescript,
  SiThreedotjs,
  SiLaravel,
  SiNodedotjs,
  SiNestjs,
  SiPostgresql,
  SiMysql,
  SiFirebase,
  SiOpenai,
  SiGit,
  SiGithub,
  SiDocker,
  SiVite,
  SiFigma,
} from "react-icons/si";
import { ActionHeaderTA } from "@/components/portfolio/ActionHeaderTA";
import { RevealTA } from "@/components/portfolio/RevealTA";
import { stackGroups } from "@/components/portfolio/content";
import type { Copy } from "@/components/portfolio/types";

const stackSymbols = [
  [SiReact, SiNuxtdotjs, SiVuedotjs, SiNextdotjs, SiTypescript, SiThreedotjs],
  [SiLaravel, SiNodedotjs, SiNestjs, SiPostgresql, SiMysql, SiFirebase],
  [SiOpenai, SiGit, SiGithub, SiDocker, SiVite, SiFigma],
];

export const StackSectionTA = ({ copy }: { copy: Copy }) => {
  const [group, setGroup] = useState(0);
  return (
    <section className="stack-section section-shell">
      <RevealTA>
        <ActionHeaderTA
          number="05"
          label={copy.stackLabel}
          title={copy.stackTitle}
        >
          <p>{copy.stackIntro}</p>
        </ActionHeaderTA>
        <div className="stack-layout">
          <div
            className="stack-navigation"
            role="group"
            aria-label={copy.stackLabel}
          >
            {copy.stackGroups.map((label, index) => (
              <button
                key={label}
                aria-pressed={group === index}
                onClick={() => setGroup(index)}
              >
                <span>0{index + 1}</span>
                {label}
                <FiArrowDownRight aria-hidden="true" />
              </button>
            ))}
          </div>
          <ul className="stack-list" aria-live="polite">
            {stackGroups[group].map((name, index) => (
              <li key={name}>
                <span className="stack-symbol" aria-hidden="true">
                  {createElement(stackSymbols[group][index])}
                </span>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </RevealTA>
    </section>
  );
};
