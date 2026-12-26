import { useState, useEffect } from "react";
import {
  Coffee,
  Headphones,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Square,
  Timer,
} from "lucide-react";
import { useStudy, Dialog } from "./context";
import { nextRoute } from "./study";
import {
  startTimer,
  pauseOrResume,
  stopTimer,
  remaining,
  clockText,
  lengthOf,
  type TimerState,
} from "./pomodoro";
import { Byte } from "./byte";

function useTimer() {
  const { s, update } = useStudy();
  const t = s.timer;
  const apply = (fn: (timer: TimerState) => TimerState) =>
    update((p) => ({ ...p, timer: fn(p.timer) }));
  const pause = () => apply((v) => pauseOrResume(v, Date.now()));
  const restore = () => apply((v) => ({ ...v, minimal: !v.minimal }));
  const restart = (phase: TimerState["phase"]) =>
    apply((v) => startTimer(v, phase, Date.now()));
  return {
    t,
    pause,
    apply,
    restore,
    restart,
    rest: t.phase === "break",
    done: t.status === "finished",
    running: t.status === "running",
  };
}

function ClockFace({ t, large = false }: { t: TimerState; large?: boolean }) {
  const [time, tick] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(interval);
  }, []);
  const ms = t.status === "idle" ? lengthOf(t) : remaining(t, time);
  const text = clockText(ms);
  return large ? (
    <div className="timeface">
      <svg viewBox="0 0 200 200" role="presentation">
        <circle cx="100" cy="100" r="93" />
        <circle
          cx="100"
          cy="100"
          r="93"
          pathLength="100"
          strokeDasharray={(ms / lengthOf(t)) * 100 + " 100"}
        />
      </svg>
      <strong role="timer">{text}</strong>
      <small>
        {t.status === "paused"
          ? "Paused"
          : t.status === "finished"
            ? "Complete"
            : t.phase === "break"
              ? "Break"
              : "Focus"}
      </small>
    </div>
  ) : (
    <span className="clock-text">{text}</span>
  );
}

export function FocusShortcut() {
  const { s, focus } = useStudy();
  const active = s.timer.status !== "idle";
  return (
    <button
      className={"iconbtn focus-shortcut" + (active ? " has-time" : "")}
      onClick={focus}
      title="Focus timer"
    >
      <span className="sr-only">Focus timer</span>
      <Headphones size={19} />
      {active && <ClockFace key={s.timer.status} t={s.timer} />}
    </button>
  );
}

export function FocusBar() {
  const { focus } = useStudy();
  const { t, running, done, pause, restore, rest, restart, apply } = useTimer();
  if (t.status === "idle" || (!t.minimal && !done)) return null;
  return (
    <div className="focusbar">
      <div className="row">
        <button className="row ftimer" onClick={focus} title="Timer controls">
          <span className="sr-only">Timer controls</span>
          {rest ? <Coffee size={19} /> : <Headphones size={19} />}
          <span className="flabel">{rest ? "Break" : "Focus"}</span>
          {!done && <ClockFace t={t} key={t.status} />}
        </button>
        {done ? (
          <>
            <b role="status">{rest ? "Break over" : "Session complete"}</b>
            <button
              className="primary"
              onClick={() => restart(rest ? "work" : "break")}
            >
              {rest ? "Focus again" : "Take a break"}
            </button>
            <button className="textlink" onClick={() => apply(stopTimer)}>
              Done
            </button>
          </>
        ) : (
          <>
            <button
              className="iconbtn"
              aria-label={running ? "Pause focus timer" : "Resume focus timer"}
              onClick={pause}
            >
              {running ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button className="textlink" onClick={restore}>
              <Minimize2 size={17} />
              Exit focus
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Quiet() {
  const { t, rest, done } = useTimer();
  const { focus } = useStudy();
  return (
    <section className="quiet">
      <Byte mood={done ? "joy" : rest ? "rest" : "focus"} />
      <h2>
        {done
          ? rest
            ? "Ready to get back to it?"
            : "One session down!"
          : rest
            ? "Time for a breather"
            : "One thing at a time"}
      </h2>
      <ClockFace t={t} key={t.status} large />
      <button className="secondary" onClick={focus}>
        Timer controls
      </button>
    </section>
  );
}

export function FocusDialog({
  close,
  home,
}: {
  close: () => void;
  home: boolean;
}) {
  const { s, go } = useStudy();
  const { t, apply, done, rest, running, pause, restart, restore } = useTimer();
  const [work, setWork] = useState(t.work),
    [duration, setDuration] = useState(t.rest);
  const [task, select] = useState(home ? "next" : "current"),
    [confirm, ask] = useState(false);
  const idle = t.status === "idle";
  const valid =
    Number.isInteger(work) &&
    work >= 1 &&
    work <= 120 &&
    Number.isInteger(duration) &&
    duration >= 1 &&
    duration <= 30;
  const preview = { ...t, work: valid ? work : t.work };
  function begin() {
    if (!valid) return;
    apply((v) =>
      startTimer(
        { ...v, work, rest: duration, quiet: task === "quiet" },
        "work",
        Date.now(),
      ),
    );
    close();
    if (task === "next") go(nextRoute(s));
    if (task === "practice" || task === "flashcards") go(task);
  }
  return (
    <Dialog name="Focus mode" close={close} style="focus-dialog">
      <div className="timer-bg">
        <ClockFace large t={idle ? preview : t} key={t.status} />
        <Byte mood={done ? "joy" : rest ? "rest" : "focus"} />
      </div>
      {idle ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            begin();
          }}
        >
          <div className="time-inputs">
            <label>
              Focus minutes
              <input
                type="number"
                min={1}
                max={120}
                required
                value={work || ""}
                onChange={(e) => setWork(+e.target.value)}
              />
            </label>
            <label>
              Break minutes
              <input
                type="number"
                min={1}
                max={30}
                required
                value={duration || ""}
                onChange={(e) => setDuration(+e.target.value)}
              />
            </label>
          </div>
          <label>
            Study activity
            <select value={task} onChange={(e) => select(e.target.value)}>
              {!home && <option value="current">Keep studying here</option>}
              <option value="next">Continue with the next topic</option>
              <option value="flashcards">Flashcards</option>
              <option value="practice">Practice bank</option>
              <option value="quiet">Timer only</option>
            </select>
          </label>
          <button disabled={!valid} className="primary wide">
            <Play fill="currentColor" size={16} />
            Start focus
          </button>
        </form>
      ) : done ? (
        <div className="stack smallgap">
          <p>
            {rest
              ? "Break complete. Start another focus session when you’re ready."
              : "You finished " +
                t.work +
                " minutes of focus. Take " +
                t.rest +
                " minutes to stretch and rest your eyes."}
          </p>
          <button
            className="primary wide"
            onClick={() => {
              restart(rest ? "work" : "break");
              close();
            }}
          >
            {rest ? "Start another session" : "Start break"}
          </button>
          <button
            className="secondary wide"
            onClick={() => {
              apply(stopTimer);
              close();
            }}
          >
            Finish
          </button>
        </div>
      ) : confirm ? (
        <div className="stack smallgap">
          <p>
            Stop this timer? Only completed focus sessions count toward your
            minutes.
          </p>
          <div className="row">
            <button className="secondary" onClick={() => ask(false)}>
              Keep timer
            </button>
            <button
              className="primary"
              onClick={() => {
                apply(stopTimer);
                close();
              }}
            >
              End timer
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="row">
            <button className="primary wide" onClick={pause}>
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? "Pause" : "Resume"}
            </button>
            <button className="secondary wide" onClick={() => ask(true)}>
              <Square size={16} />
              Stop
            </button>
          </div>
          <button
            className="textlink"
            onClick={() => {
              restore();
              close();
            }}
          >
            {t.minimal ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            {t.minimal ? "Show navigation" : "Return to focus"}
          </button>
        </>
      )}
      <small className="row">
        <Timer size={15} />
        {t.minutes} focused minutes · {t.sessions} completed{" "}
        {t.sessions === 1 ? "session" : "sessions"}
      </small>
    </Dialog>
  );
}
