import { useEffect } from "react";
import { Chapter, type SpecRow } from "./components/Chapter";
import { Closing } from "./components/Closing";
import { Intro } from "./components/Intro";
import { Masthead } from "./components/Masthead";
import { MissingPage, NoteMissing, NotePage, NotesList } from "./components/Notes";
import { SourceRef, Sourced } from "./components/Sourced";
import { LakeGrid } from "./components/specimens/LakeGrid";
import { Morphology } from "./components/specimens/Morphology";
import { Signals } from "./components/specimens/Signals";
import { StarMap } from "./components/specimens/StarMap";
import { TierLine } from "./components/specimens/TierLine";
import { WeekGrid } from "./components/specimens/WeekGrid";
import { copy, projects, type ProjectId } from "./content";
import { notes } from "./notes";
import { noteNeighbors } from "./notes/order";
import { parseRoute } from "./notes/route";
import { MUSIC_LIBRARY } from "./data/musicLibrary";
import { useHelsinki } from "./hooks/useHelsinki";
import { useLang } from "./hooks/useLang";
import { useLiveSources } from "./hooks/useLiveSources";
import { useMusicPlayer } from "./hooks/useMusicPlayer";
import { useTheme } from "./hooks/useTheme";
import { duskGlow, nightGlow } from "./lib/theme";

export default function App() {
  const { lang, toggleLang } = useLang();
  const t = copy[lang];
  const solar = useHelsinki();
  const { mode, cycleMode } = useTheme(solar.altitudeDeg);
  const live = useLiveSources();
  const player = useMusicPlayer(MUSIC_LIBRARY.length);
  const track = MUSIC_LIBRARY[player.trackIndex];

  // Late afternoon in Helsinki warms the page; `?dusk` previews it any time.
  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).has("dusk");
    const glow = preview ? 1 : duskGlow(solar.altitudeDeg, solar.azimuthDeg);
    const night = preview ? 1 : nightGlow(solar.altitudeDeg, solar.azimuthDeg);
    const root = document.documentElement.style;
    root.setProperty("--dusk", glow.toFixed(3));
    root.setProperty("--night", night.toFixed(3));
  }, [solar.altitudeDeg, solar.azimuthDeg]);

  const route = parseRoute(window.location.pathname);
  const home = route.name === "home" || route.name === "projects";
  const openNote =
    route.name === "note" ? noteNeighbors(notes, route.id) : null;

  // /projects is an old address. /notes is the essays, so it stays.
  useEffect(() => {
    if (route.name !== "projects") return;
    window.history.replaceState({}, "", "/");
    document.getElementById(projects[0].id)?.scrollIntoView();
  }, [route.name]);

  useEffect(() => {
    const base = "Chao Sun";
    if (route.name === "notes") {
      document.title = `${t.notes} — ${base}`;
      return;
    }
    if (route.name === "note") {
      document.title = `${openNote ? openNote.note.title : t.notesMissing} — ${base}`;
      return;
    }
    if (route.name === "missing") {
      document.title = `${t.missingLead} — ${base}`;
      return;
    }
    document.title = "Chao Sun — tools that show their work";
  }, [openNote, route.name, t.missingLead, t.notes, t.notesMissing]);

  const number = (value: number | null) =>
    value === null ? "—" : value.toLocaleString("en-US");

  const countRow = (
    label: string,
    value: number | null,
    provenance: (typeof live)[keyof typeof live],
    source: number,
  ): SpecRow => ({
    label,
    value: (
      <>
        <Sourced provenance={provenance} t={t}>
          {number(value)}
        </Sourced>{" "}
        <SourceRef n={source} />
      </>
    ),
  });

  const extras: Partial<Record<ProjectId, readonly SpecRow[]>> = {
    cnequity: [
      countRow(t.stars, live.cneStars.value, live.cneStars, 1),
      countRow(t.forks, live.cneForks.value, live.cneForks, 1),
    ],
    arkiwatch: [countRow(t.stars, live.arkiStars.value, live.arkiStars, 5)],
  };

  const specimens: Record<ProjectId, React.ReactNode> = {
    cnequity: <LakeGrid t={t} />,
    usequity: <TierLine t={t} />,
    suomeksi: <Morphology t={t} lang={lang} />,
    arkiwatch: <Signals t={t} live={live} solar={solar} />,
    portsky: <StarMap t={t} />,
    lifeonecell: <WeekGrid t={t} />,
  };

  const masthead = (
    <Masthead
      t={t}
      helsinkiTime={solar.helsinkiTimeLabel}
      weather={live.weather}
      mode={mode}
      onCycleMode={cycleMode}
      onToggleLang={toggleLang}
    />
  );

  return (
    <>
      <a
        className="skip-link"
        href={
          home ? `#${projects[0].id}` : route.name === "missing" ? "#missing-title" : "#notes-title"
        }
      >
        {home ? t.skip : route.name === "missing" ? t.missingSkip : t.notesSkip}
      </a>

      <main>
        {home ? (
          <>
            <div className="opening">
              {masthead}
              <Intro t={t} lang={lang} live={live} solar={solar} />
            </div>

            {projects.map((project, index) => (
              <Chapter
                key={project.id}
                number={index + 1}
                project={project}
                lang={lang}
                t={t}
                extra={extras[project.id]}
                specimen={specimens[project.id]}
              />
            ))}

            <aside className="aside wrap">
              <p>
                <strong>{t.aside.lead}</strong> {t.aside.body}
              </p>
            </aside>

            <Closing t={t} live={live} solar={solar} player={player} track={track} />

            <audio
              aria-label={t.music.title}
              ref={player.audioRef}
              onEnded={() => player.selectRelativeTrack(1)}
              preload="auto"
              playsInline
            >
              {track.sources.map((source) => (
                <source key={source.src} {...source} />
              ))}
            </audio>
          </>
        ) : (
          <>
            {masthead}
            {route.name === "notes" && <NotesList notes={notes} t={t} />}
            {route.name === "note" &&
              (openNote ? (
                <NotePage
                  note={openNote.note}
                  newer={openNote.newer}
                  older={openNote.older}
                  t={t}
                />
              ) : (
                <NoteMissing t={t} />
              ))}
            {route.name === "missing" && <MissingPage t={t} />}
          </>
        )}
      </main>

      <footer className="footer wrap">
        <span>© {new Date().getFullYear()} Chao Sun</span>
        <span>
          {t.footer.set} {t.footer.sky}
        </span>
      </footer>
    </>
  );
}
