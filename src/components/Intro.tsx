import type { CSSProperties } from "react";
import {
  FINNISH_WORDS,
  LAKE_TIERS,
  projects,
  type Copy,
  type GroupId,
  type Lang,
  type Project,
} from "../content";
import type { LiveSources } from "../hooks/useLiveSources";
import { formatMinutesAsClock, type HelsinkiSolarState } from "../lib/helsinkiSolar";
import { PenGreeting } from "./PenGreeting";
import { Seal } from "./Seal";
import { formatTempMark } from "./specimens/Signals";

type IntroProps = {
  readonly t: Copy;
  readonly lang: Lang;
  readonly live: LiveSources;
  readonly solar: HelsinkiSolarState;
};

const GROUPS: readonly GroupId[] = ["markets", "finland"];
const DATASETS = LAKE_TIERS.reduce((sum, tier) => sum + tier.length, 0);

/** The greeting, one sentence, then the four works with a mark each. */
export function Intro({ t, lang, live, solar }: IntroProps) {
  const pieces = (text: string) =>
    lang === "en"
      ? text.split(/(\s+)/)
      : text.split(/(?<=[，。：；])/).filter(Boolean);

  const lead = pieces(t.introLead);
  const TYPE_START_MS = 1650;
  const CARET_LINGER_MS = 1100;
  const typeOut = (text: string) => {
    const chars = [...text];
    const at: number[] = [];
    let ms = TYPE_START_MS;
    chars.forEach((char, i) => {
      at.push(ms);
      ms += char === " " ? 140 : 62 + ((i * 37) % 5) * 13;
    });
    const end = at[at.length - 1] ?? TYPE_START_MS;
    const nodes = chars.map((char, i) => {
      if (char === " ") return " ";
      const next = at.slice(i + 1).find((_, j) => chars[i + 1 + j] !== " ");
      const last = next === undefined;
      return (
        <span
          key={i}
          className={last ? "type-ch type-last" : "type-ch"}
          style={
            {
              "--d": `${at[i]}ms`,
              "--life": `${(last ? end + CARET_LINGER_MS : next) - at[i]}ms`,
            } as CSSProperties
          }
        >
          {char}
        </span>
      );
    });
    return { nodes, end };
  };
  const body = lead.slice(1).join("");
  const typed = typeOut(body.trimStart());

  return (
    <section
      className="intro wrap"
      aria-labelledby="intro-text"
      style={{ "--typed-end": `${typed.end}ms` } as CSSProperties}
    >
      <div className="who">
        <h1 id="intro-text" className="intro-text" key={lang}>
          <PenGreeting text={lead[0]} />
          {/^\s/.test(body) ? " " : null}
          <span className="typed">{typed.nodes}</span>
        </h1>
        <p className="sentence">{t.introSentence}</p>
      </div>

      <div className="index">
        <nav className="index-nav" aria-label={t.projectsNav}>
          {GROUPS.map((group) => (
            <div className="index-group" key={group}>
              <p>{t.groups[group]}</p>
              {projects
                .filter((project) => project.group === group)
                .map((project) => (
                  <div className="index-row" key={project.id}>
                    <div>
                      <a className="index-name" href={`#${project.id}`}>
                        {project.name}
                      </a>
                      <span className="index-kind">{project.kind[lang]}</span>
                    </div>
                    <IndexMark project={project} t={t} live={live} solar={solar} />
                    <IndexAction project={project} lang={lang} t={t} />
                  </div>
                ))}
            </div>
          ))}
        </nav>
        <div className="index-seal">
          <Seal className="intro-seal" />
        </div>
      </div>
    </section>
  );
}

function IndexAction({
  project,
  lang,
  t,
}: {
  readonly project: Project;
  readonly lang: Lang;
  readonly t: Copy;
}) {
  const open = project.links[0];
  if (!open) {
    return <span className="index-quiet">{t.notPublic}</span>;
  }
  return (
    <a className="out-link index-go" href={open.href} target="_blank" rel="noreferrer">
      {open.label[lang]}
    </a>
  );
}

function IndexMark({
  project,
  t,
  live,
  solar,
}: {
  readonly project: Project;
  readonly t: Copy;
  readonly live: LiveSources;
  readonly solar: HelsinkiSolarState;
}) {
  if (project.id === "cnequity") {
    return (
      <span className="index-mark">
        <span className="mini-cells" aria-hidden="true">
          {Array.from({ length: 10 }, (_, index) => (
            <i key={index} data-seal={index === 9 ? "true" : undefined} />
          ))}
        </span>
        <b>{DATASETS}</b>
      </span>
    );
  }

  if (project.id === "usequity") {
    return (
      <span className="index-mark index-trust" aria-hidden="true">
        <i />
        <i />
        <em>NULL</em>
        <i className="dot" />
      </span>
    );
  }

  if (project.id === "suomeksi") {
    const [stem, ending] = FINNISH_WORDS[0].parts;
    return (
      <span className="index-mark index-split" lang="fi">
        <span>{stem.text}</span>
        <span>{ending.text}</span>
      </span>
    );
  }

  const temp = live.weather.value
    ? formatTempMark(live.weather.value.tempC)
    : "—";
  const aqi =
    live.aqi.value === null
      ? "—"
      : t.signals.aqi[Math.max(0, Math.min(5, Math.floor(live.aqi.value / 20)))];
  const dusk =
    solar.sunsetMinutes === null ? "—" : formatMinutesAsClock(solar.sunsetMinutes);

  return (
    <span className="index-mark index-wx">
      <span>{temp}</span>
      <span>{aqi}</span>
      <span>{dusk}</span>
    </span>
  );
}
