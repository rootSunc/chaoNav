import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Copy } from "../content";
import { MUSIC_LIBRARY, type MusicTrack } from "../data/musicLibrary";
import type { useMusicPlayer } from "../hooks/useMusicPlayer";

type Player = ReturnType<typeof useMusicPlayer>;

type MusicPlayerProps = {
  readonly t: Copy;
  readonly player: Player;
  readonly track: MusicTrack;
};

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function Bars({ playing }: { readonly playing: boolean }) {
  return (
    <span className="eq" data-playing={playing ? "true" : undefined} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

/** The full player at the end of the letter, with the playlist. */
export function MusicPlayer({ t, player, track }: MusicPlayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const seek = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    player.seekToRatio((event.clientX - box.left) / box.width);
  };

  return (
    <>
      <div className="player" ref={ref} data-music-control="true">
        <p className="player-title">{t.music.title}</p>
        <div className="player-now">
          <button
            type="button"
            className="player-play"
            onClick={player.togglePlaying}
            aria-label={player.isPlaying ? t.music.pause : t.music.play}
          >
            <span data-icon={player.isPlaying ? "pause" : "play"} aria-hidden="true" />
          </button>
          <div className="player-meta">
            <strong>{track.composer}</strong>
            <span>{track.title}</span>
          </div>
          <Bars playing={player.isPlaying} />
        </div>

        <div
          className="player-bar"
          role="slider"
          tabIndex={0}
          aria-label={t.music.seek}
          aria-valuemin={0}
          aria-valuemax={player.durationSeconds}
          aria-valuenow={player.elapsedSeconds}
          aria-valuetext={clock(player.elapsedSeconds)}
          onPointerDown={seek}
          onKeyDown={(event) => {
            const total = player.durationSeconds || 1;
            if (event.key === "ArrowRight")
              player.seekToRatio((player.elapsedSeconds + 5) / total);
            if (event.key === "ArrowLeft")
              player.seekToRatio((player.elapsedSeconds - 5) / total);
          }}
        >
          <span className="player-fill" ref={player.progressBarRef} />
        </div>
        <div className="player-times mono">
          <span>{clock(player.elapsedSeconds)}</span>
          <span>
            <button type="button" className="text-button" onClick={() => player.selectRelativeTrack(-1)}>
              {t.music.prev}
            </button>
            <button type="button" className="text-button" onClick={() => player.selectRelativeTrack(1)}>
              {t.music.next}
            </button>
          </span>
          <span>{player.durationSeconds ? clock(player.durationSeconds) : "—"}</span>
        </div>

        <ol className="player-list">
          {MUSIC_LIBRARY.map((item, index) => {
            const current = index === player.trackIndex;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={current ? "true" : undefined}
                  onClick={() => (current ? player.togglePlaying() : player.selectTrack(index))}
                >
                  <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{item.composer}</strong> {item.title}
                  </span>
                  {current && <Bars playing={player.isPlaying} />}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {player.isPlaying && !inView && (
        <div className="miniplayer" data-music-control="true">
          <Bars playing />
          <span className="miniplayer-track">
            <strong>{track.composer}</strong> {track.title}
          </span>
          <button type="button" className="text-button" onClick={player.togglePlaying}>
            {t.music.pause}
          </button>
        </div>
      )}
    </>
  );
}
