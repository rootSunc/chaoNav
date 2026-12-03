import type { ReactNode } from "react";
import type { Copy, Lang, Project } from "../content";

export type SpecRow = {
  readonly label: string;
  readonly value: ReactNode;
};

type ChapterProps = {
  readonly project: Project;
  readonly lang: Lang;
  readonly t: Copy;
  readonly specimen: ReactNode;
  /** Position in the almanac, 1-based. */
  readonly number: number;
  /** Live counts and other rows that belong on this work's receipt. */
  readonly extra?: readonly SpecRow[];
};

export function Chapter({ project, lang, t, specimen, number, extra = [] }: ChapterProps) {
  return (
    <article className="chapter wrap" id={project.id} aria-labelledby={`${project.id}-title`}>
      <header className="chapter-head">
        <span className="chapter-no mono" aria-hidden="true">
          {String(number).padStart(2, "0")}
        </span>
        <h2 id={`${project.id}-title`}>{project.name}</h2>
        <p className="chapter-sub">{project.kind[lang]}</p>
      </header>
      <figure className="specimen">{specimen}</figure>
      <div className="caption">
        <p className="caption-pitch">{project.pitch[lang]}</p>
        <dl className="spec">
          {project.license && (
            <div className="spec-pair">
              <dt>{t.spec.license}</dt>
              <dd>{project.license}</dd>
            </div>
          )}
          <div className="spec-pair">
            <dt>{t.spec.stack}</dt>
            <dd>{project.stack.join(", ")}</dd>
          </div>
          {extra.map((row) => (
            <div className="spec-pair" key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        {project.links.length > 0 && (
          <p className="caption-links">
            {project.links.map((link) => (
              <a
                key={link.href}
                className="out-link"
                href={link.href}
                target="_blank"
                rel="noreferrer"
              >
                {link.label[lang]}
                <span className="out-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </p>
        )}
        {project.note && <p className="caption-note">{project.note[lang]}</p>}
      </div>
    </article>
  );
}
