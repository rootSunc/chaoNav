import { useState } from "react";
import { profile, type Copy } from "../content";
import type { MusicTrack } from "../data/musicLibrary";
import type { useMusicPlayer } from "../hooks/useMusicPlayer";
import type { LiveSources } from "../hooks/useLiveSources";
import type { HelsinkiSolarState } from "../lib/helsinkiSolar";
import { describeProvenance, type Provenance } from "./Sourced";
import { formatAqi, formatDaylight, formatWeather } from "./specimens/Signals";

type ClosingProps = {
  readonly t: Copy;
  readonly live: LiveSources;
  readonly solar: HelsinkiSolarState;
  readonly player: ReturnType<typeof useMusicPlayer>;
  readonly track: MusicTrack;
};

export function Closing({ t, live, solar, player, track }: ClosingProps) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const count = (value: number | null) =>
    value === null ? "—" : value.toLocaleString("en-US");

  const ledger: readonly {
    readonly label: string;
    readonly value: string;
    readonly provenance: Provenance;
  }[] = [
    {
      label: t.ledger.rows.cneStars,
      value: `${count(live.cneStars.value)} · ${count(live.cneForks.value)}`,
      provenance: live.cneStars,
    },
    {
      label: t.ledger.rows.weather,
      value: live.weather.value ? formatWeather(live.weather.value, t) : "—",
      provenance: live.weather,
    },
    {
      label: t.ledger.rows.air,
      value: live.aqi.value !== null ? formatAqi(live.aqi.value, t) : "—",
      provenance: live.aqi,
    },
    {
      label: t.ledger.rows.daylight,
      value: formatDaylight(solar),
      provenance: { state: "computed", source: "", at: null },
    },
    {
      label: t.ledger.rows.arkiStars,
      value: count(live.arkiStars.value),
      provenance: live.arkiStars,
    },
  ];

  return (
    <>
      <section className="letter wrap" aria-labelledby="closing-title">
        <blockquote className="letter-verse" lang="en">
          {t.introVerse[0]}
          <span>{t.introCite}</span>
        </blockquote>
        <h2 id="closing-title" className="salute">
          {t.closing.title}
        </h2>
        <a className="mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <button type="button" className="text-button" onClick={copyEmail}>
          <span aria-live="polite">{copied ? t.copied : t.closing.copyEmail}</span>
        </button>
        <p className="letter-open">{t.closing.open}</p>
        <p className="caption-note">{t.closing.body}</p>
        <p className="letter-links">
          <a className="out-link" href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a className="out-link" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
        <div className="tune" data-music-control="true">
          <span>{t.music.title}</span>
          <span className="tune-track">
            <strong>{track.composer}</strong> {track.title}
          </span>
          <button type="button" className="text-button" onClick={player.togglePlaying}>
            {player.isPlaying ? t.music.pause : t.music.play}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => player.selectRelativeTrack(1)}
          >
            {t.music.next}
          </button>
        </div>
      </section>

      <section className="sources wrap" id="sources" aria-labelledby="sources-title">
        <h2 id="sources-title">{t.ledger.title}</h2>
        <table className="ledger">
          <tbody>
            {ledger.map((row, index) => (
              <tr key={row.label} data-state={row.provenance.state}>
                <th scope="row">
                  <sup>{index + 1}</sup> {row.label}
                </th>
                <td>{row.value}</td>
                <td className="mono">{describeProvenance(row.provenance, t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
