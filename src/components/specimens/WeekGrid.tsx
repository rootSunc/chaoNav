import { useMemo } from "react";
import type { Copy } from "../../content";
import { useSeen } from "../../hooks/useInView";

const YEARS = 80;
const WEEKS = 52;
const CELL = 8;
const SIZE = 6;
// The example life from the project's own README, not the author's.
const BORN = Date.UTC(1995, 5, 15);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const FILL_MS = 2400;

/** Eighty columns, one per year; fifty-two weeks down each. */
export function WeekGrid({ t }: { readonly t: Copy }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const lived = useMemo(
    () => Math.min(YEARS * WEEKS - 1, Math.floor((Date.now() - BORN) / WEEK_MS)),
    [],
  );
  const step = FILL_MS / lived;

  return (
    <div className="weekgrid" ref={ref} data-seen={seen ? "true" : undefined}>
      <svg
        viewBox={`0 0 ${YEARS * CELL} ${WEEKS * CELL}`}
        role="img"
        aria-label={t.weeks.label(lived, YEARS * WEEKS)}
      >
        {Array.from({ length: YEARS * WEEKS }, (_, i) => {
          const year = Math.floor(i / WEEKS);
          const week = i % WEEKS;
          const state = i < lived ? "past" : i === lived ? "now" : "future";
          return (
            <rect
              key={i}
              className={`weekgrid-cell weekgrid-${state}`}
              x={year * CELL}
              y={week * CELL}
              width={SIZE}
              height={SIZE}
              style={
                state === "past"
                  ? { animationDelay: `${Math.round(i * step)}ms` }
                  : state === "now"
                    ? { animationDelay: `${FILL_MS}ms` }
                    : undefined
              }
            />
          );
        })}
      </svg>
      <p className="weekgrid-count mono">
        <b>{lived.toLocaleString("en")}</b> / {(YEARS * WEEKS).toLocaleString("en")}{" "}
        <span>{t.weeks.caption}</span>
      </p>
    </div>
  );
}
