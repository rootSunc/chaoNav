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
import { ExternalLink } from "./ExternalLink";
import { PenGreeting } from "./PenGreeting";
import { Seal } from "./Seal";
import { formatTempMark } from "./specimens/Signals";

type IntroProps = {
  readonly t: Copy;
  readonly lang: Lang;
  readonly live: LiveSources;
  readonly solar: HelsinkiSolarState;
};

const GROUPS: readonly GroupId[] = ["markets", "finland", "self"];
const DATASETS = LAKE_TIERS.reduce((sum, tier) => sum + tier.length, 0);

/** The greeting, one sentence, then the four works with a mark each. */
export function Intro({ t, lang, live, solar }: IntroProps) {
  const pieces = (text: string) =>
    lang === "en"
      ? text.split(/(\s+)/)
      : text.split(/(?<=[，。：；])/).filter(Boolean);

  const lead = pieces(t.introLead);
  const body = lead.slice(1).join("");
  // The pen writes the greeting; the name is on the page from the start.
  const PEN_DONE_MS = 1650;

  return (
    <section
      className="intro wrap"
      aria-labelledby="intro-text"
      style={{ "--typed-end": `${PEN_DONE_MS}ms` } as CSSProperties}
    >
      <div className="who">
        <h1 id="intro-text" className="intro-text" key={lang}>
          <PenGreeting text={lead[0]} />
          {/^\s/.test(body) ? " " : null}
          <span className="intro-name">{body.trimStart()}</span>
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
                .map((project, i) => (
                  <div className="index-row" key={project.id}>
                    <div>
                      <a className="index-name" href={`#${project.id}`}>
                        {project.name}
                      </a>
                      <span className="index-kind" style={{ "--i": i } as CSSProperties}>{project.kind[lang]}</span>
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
    return project.soon ? (
      <span className="index-soon">{t.soon}</span>
    ) : (
      <span className="index-quiet">{t.notPublic}</span>
    );
  }
  return (
    <ExternalLink className="index-go" href={open.href}>
      {open.label[lang]}
    </ExternalLink>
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
        <span className="mini-cells index-cells" aria-hidden="true">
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

  if (project.id === "portsky") {
    return (
      <span className="index-mark index-orbit" aria-hidden="true">
        <span className="index-orbit-ring">
          <i />
        </span>
        <b className="mono">:4242</b>
      </span>
    );
  }

  if (project.id === "lifeonecell") {
    return (
      <span className="index-mark mini-cells index-weeks" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => (
          <i
            key={index}
            data-seal={index === 6 ? "true" : undefined}
            data-future={index > 6 ? "true" : undefined}
          />
        ))}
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
      <span className="wx wx-temp">
        <i className="wx-icon" aria-hidden="true" />
        {temp}
      </span>
      <span className="wx wx-air">
        <i className="wx-icon" aria-hidden="true">
          <b />
          <b />
          <b />
        </i>
        {aqi}
      </span>
      <span className="wx wx-dusk">
        <i className="wx-icon" aria-hidden="true" />
        {dusk}
      </span>
    </span>
  );
}
