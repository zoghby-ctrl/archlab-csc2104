import { z } from "zod";

export const timerSchema = z.object({
  work: z.number().int().min(1).max(120),
  rest: z.number().int().min(1).max(30),
  phase: z.enum(["work", "break"]),
  status: z.enum(["idle", "running", "paused", "finished"]),
  end: z.number().nonnegative(),
  remaining: z.number().nonnegative(),
  minimal: z.boolean(),
  quiet: z.boolean(),
  sessions: z.number().int().nonnegative(),
  minutes: z.number().int().nonnegative(),
});
export type TimerState = z.infer<typeof timerSchema>;
export const idleTimer: TimerState = {
  work: 25,
  rest: 5,
  phase: "work",
  status: "idle",
  end: 0,
  remaining: 0,
  minimal: false,
  quiet: false,
  sessions: 0,
  minutes: 0,
};
export const lengthOf = (t: TimerState) =>
  (t.phase === "work" ? t.work : t.rest) * 60000;
export const remaining = (t: TimerState, at: number) =>
  t.status === "running"
    ? Math.min(lengthOf(t), Math.max(t.end - at, 0))
    : t.remaining;
export function clockText(ms: number) {
  const sec = Math.ceil(ms / 1000);
  return [Math.floor(sec / 60), sec % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
export function startTimer(
  t: TimerState,
  phase: TimerState["phase"],
  now: number,
): TimerState {
  const end = now + lengthOf({ ...t, phase });
  return { ...t, phase, remaining: 0, end, status: "running", minimal: true };
}
export function expire(t: TimerState, now: number): TimerState {
  if (t.status !== "running" || t.end > now) return t;
  const work = t.phase === "work";
  return {
    ...t,
    status: "finished",
    end: 0,
    remaining: 0,
    sessions: t.sessions + Number(work),
    minutes: t.minutes + (work ? t.work : 0),
  };
}
export function pauseOrResume(t: TimerState, now: number): TimerState {
  if (t.status === "paused")
    return { ...t, status: "running", end: now + t.remaining, remaining: 0 };
  if (t.status !== "running" || now >= t.end) return expire(t, now);
  return { ...t, status: "paused", remaining: remaining(t, now), end: 0 };
}
export function stopTimer(t: TimerState): TimerState {
  return {
    ...idleTimer,
    work: t.work,
    rest: t.rest,
    sessions: t.sessions,
    minutes: t.minutes,
  };
}
