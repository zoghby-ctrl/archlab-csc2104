import { useText } from "@/src/locale";
import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play, Sparkles, Volume2 } from "lucide-react";
import { basePath } from "./config";
import { useStudy, Dialog, Action } from "./context";

export const skins = [
  { name: "Original", filter: "none" },
  { name: "Lagoon", filter: "hue-rotate(-62deg)" },
  { name: "Blossom", filter: "hue-rotate(72deg)" },
  { name: "Mint", filter: "hue-rotate(-112deg)" },
  { name: "Sunset", filter: "hue-rotate(130deg)" },
  { name: "Solar", filter: "hue-rotate(156deg) saturate(1.5)" },
  { name: "Moonlight", filter: "grayscale(1) contrast(1.15)" },
];
const portable: Record<string, string> = JSON.parse(
  process.env.NEXT_PUBLIC_SOUND_DATA || "{}",
);
const sound = (key: string) => portable[key] || basePath + "/" + key + ".mp3";
export function playCue(key: "success" | "chime", volume: number) {
  if (!volume) return;
  const clip = new Audio(sound(key));
  clip.volume = volume;
  void clip.play().catch(() => {
    /* A browser can block sound until the next tap. */
  });
}
const tracks = [
  ["orbit", "Orbit", "Soft ambient synths"],
  ["cafe", "Café", "A gentle lo-fi beat"],
];
export function Music() {
  const tr = useText();
  const { s, update } = useStudy();
  const [open, toggle] = useState(false),
    [playing, setPlaying] = useState(""),
    [failed, fail] = useState(false);
  const player = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    player.current!.volume = s.volume;
  }, [s.volume]);
  function choose(key: string) {
    const el = player.current!;
    if (playing === key) {
      el.pause();
      setPlaying("");
      return;
    }
    fail(false);
    if (el.dataset.track !== key) {
      el.src = sound(key);
      el.dataset.track = key;
    }
    setPlaying(key);
    void el.play().catch((error) => {
      if (el.dataset.track === key && error.name !== "AbortError") {
        fail(true);
        setPlaying("");
      }
    });
  }
  return (
    <>
      <audio ref={player} loop preload="none" />
      <button
        className={"iconbtn music-btn" + (playing ? " playing" : "")}
        title={tr("Music and effects")}
        aria-label={tr("Music and effects")}
        aria-haspopup="dialog"
        onClick={() => toggle(true)}
      >
        <Music2 size={18} />
      </button>
      {open && (
        <Dialog name={tr("Music and effects")} close={() => toggle(false)}>
          <div className="stack sound-board">
            {tracks.map(([key, name, info]) => (
              <button
                key={key}
                className="sound-track"
                aria-pressed={playing === key}
                onClick={() => choose(key)}
              >
                <span className={"record " + key} />
                <span>
                  <b>{name}</b>
                  <small>{tr(info)}</small>
                </span>
                {playing === key ? <Pause size={19} /> : <Play size={19} />}
              </button>
            ))}
            {failed && (
              <small role="alert">
                {tr("Audio unavailable. Try again when connected.")}
              </small>
            )}
            <label className="volume">
              <span className="row">
                <Volume2 size={16} /> {tr("Volume")}
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(s.volume * 100)}
                onChange={(e) => {
                  const volume = Number(e.target.value) / 100;
                  update((v) => ({ ...v, volume }));
                }}
              />
              <b>{Math.round(s.volume * 100)}%</b>
            </label>
            <button
              role="switch"
              aria-checked={s.effects}
              className="sound-track"
              onClick={() => {
                if (!s.effects) playCue("chime", s.volume);
                update((v) => ({ ...v, effects: !v.effects }));
              }}
            >
              <Sparkles size={21} />
              <span>
                <b>{tr("Celebration sounds")}</b>
                <small>
                  {tr("Achievements and mock scores of 28/40 or higher")}
                </small>
              </span>
              <strong>{tr(s.effects ? "On" : "Off")}</strong>
            </button>
            <Action
              to="path"
              className="textlink"
              onClick={() => toggle(false)}
            >
              {tr("Achievements and Byte colors")}
            </Action>
          </div>
        </Dialog>
      )}
    </>
  );
}
