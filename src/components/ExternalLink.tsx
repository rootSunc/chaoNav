import type { ReactNode } from "react";

type ExternalLinkProps = {
  readonly href: string;
  readonly className?: string;
  readonly children: ReactNode;
};

/** A link that leaves the site: no underline until hovered, an arrow instead. */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <a
      className={className ? `out-link ${className}` : "out-link"}
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
      <span className="out-arrow" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}
