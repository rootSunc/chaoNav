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
  /** Live counts and other rows that belong on this work's receipt. */
  readonly extra?: readonly SpecRow[];
};

export function Chapter({ project, lang, t, specimen, extra = [] }: ChapterProps) {
  return (
    <article className="chapter wrap" id={project.id} aria-labelledby={`${project.id}-title`}>
      <figure className="specimen">{specimen}</figure>
      <div className="caption">
        <h2 id={`${project.id}-title`}>{project.name}</h2>
        <p className="caption-pitch">{project.pitch[lang]}</p>
        <dl className="spec">
          {project.license && (
            <>
              <dt>{t.spec.license}</dt>
              <dd>{project.license}</dd>
            </>
          )}
          <dt>{t.spec.stack}</dt>
          <dd>{project.stack.join(", ")}</dd>
          {project.links.map((link) => (
            <div className="spec-pair" key={link.href}>
              <dt>{link.label[lang]}</dt>
              <dd>
                <a className="out-link" href={link.href} target="_blank" rel="noreferrer">
                  {link.label[lang]}
                </a>
              </dd>
            </div>
          ))}
          {extra.map((row) => (
            <div className="spec-pair" key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        {project.note && <p className="caption-note">{project.note[lang]}</p>}
      </div>
    </article>
  );
}
