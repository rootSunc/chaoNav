import type { Copy } from "../../content";
import { useSeen } from "../../hooks/useInView";

type Port = { readonly port: number; readonly name: string };
type Star = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly ports: readonly Port[];
  /** Blinks out and comes back, like a dev server restarting. */
  readonly flicker?: boolean;
};

// A drawing of the idea, not a scan of this machine.
const STARS: readonly Star[] = [
  { id: "web", x: 150, y: 120, r: 9, ports: [{ port: 5173, name: "vite" }] },
  {
    id: "api",
    x: 330,
    y: 190,
    r: 12,
    ports: [
      { port: 8000, name: "fastapi" },
      { port: 5432, name: "postgres" },
    ],
  },
  { id: "worker", x: 470, y: 90, r: 7, ports: [{ port: 8080, name: "go" }], flicker: true },
  { id: "cache", x: 500, y: 250, r: 6, ports: [{ port: 6379, name: "redis" }] },
];

const ROUTES: readonly (readonly [string, string])[] = [
  ["web", "api"],
  ["api", "cache"],
  ["worker", "api"],
];

const at = (id: string) => STARS.find((star) => star.id === id)!;

export function StarMap({ t }: { readonly t: Copy }) {
  const [ref, seen] = useSeen<HTMLDivElement>();

  return (
    <div className="starmap" ref={ref} data-seen={seen ? "true" : undefined}>
      <svg viewBox="0 0 600 320" role="img" aria-label={t.starmap.label}>
        {Array.from({ length: 40 }, (_, i) => (
          <circle
            key={i}
            className="starmap-dust"
            cx={(i * 137.5) % 600}
            cy={(i * 71.3) % 320}
            r={i % 3 === 0 ? 1.2 : 0.7}
            style={{ animationDelay: `${(i % 7) * 400}ms` }}
          />
        ))}
        {ROUTES.map(([a, b]) => (
          <line
            key={a + b}
            className="starmap-route"
            x1={at(a).x}
            y1={at(a).y}
            x2={at(b).x}
            y2={at(b).y}
          />
        ))}
        {STARS.map((star, s) => (
          <g
            key={star.id}
            className="starmap-star"
            data-flicker={star.flicker ? "true" : undefined}
            style={{ animationDelay: `${300 + s * 250}ms` }}
          >
            <circle className="starmap-halo" cx={star.x} cy={star.y} r={star.r * 2.4} />
            <circle className="starmap-core" cx={star.x} cy={star.y} r={star.r} />
            {star.ports.map((port, p) => {
              const orbit = star.r + 16 + p * 12;
              return (
                <g key={port.port}>
                  <circle className="starmap-orbit" cx={star.x} cy={star.y} r={orbit} />
                  <g
                    className="starmap-spin"
                    style={{
                      transformOrigin: `${star.x}px ${star.y}px`,
                      animationDuration: `${8 + p * 5 + s * 2}s`,
                    }}
                  >
                    <circle className="starmap-port" cx={star.x + orbit} cy={star.y} r={3} />
                  </g>
                  <text
                    className="starmap-label mono"
                    x={star.x}
                    y={star.y + star.r + 30 + p * 14 + (star.ports.length - 1) * 12}
                  >
                    :{port.port} {port.name}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <p className="starmap-log mono">
        <span>{t.starmap.log}</span>
      </p>
    </div>
  );
}
