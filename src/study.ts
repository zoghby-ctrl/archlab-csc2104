import { z } from "zod";
import { blueprint, includesQuestion, isHamming } from "@/content/priorities";
import { cairoDay } from "./calendar";
import { journeySchema, migrated, newJourney, studyAnswers } from "./rewards";
import { idleTimer, timerSchema } from "./pomodoro";
export { cairoDay } from "./calendar";
import {
  questions,
  cards,
  unitById,
  questionById,
  units,
  type Question,
} from "@/content";

const result = z.object({
  right: z.boolean(),
  tries: z.number(),
  misses: z.number(),
});
const rating = z.enum(["Again", "Hard", "Good", "Easy"]);
export type Rating = z.infer<typeof rating>;
const review = z.object({
  due: z.number(),
  rating,
  days: z.number(),
  times: z.number(),
});
export type Review = z.infer<typeof review>;
const strings = z.array(z.string());
const setSchema = z
  .object({
    mode: z.enum(["practice", "mock"]),
    ids: strings,
    order: z.record(z.string(), strings),
    index: z.number().int().min(0),
    answers: z.record(z.string(), z.string()),
    marks: z.record(z.string(), z.boolean()),
    deadline: z.number(),
    started: z.number(),
    ended: z.number(),
    phase: z.enum(["answer", "mark", "done"]),
    revealed: z.boolean(),
  })
  .refine(
    (s) => s.ids.length > s.index && s.ids.every((id) => questionById(id)),
  );
export type Session = z.infer<typeof setSchema>;
const store = z.object({
  backdrop: z.enum(["Aurora", "Peach", "Lagoon", "Plain"]).default("Aurora"),
  motion: z.boolean().default(true),
  language: z.enum(["en", "ar"]).default("en"),
  skin: z.number().int().min(0).max(6).default(0),
  effects: z.boolean().default(false),
  volume: z.number().min(0).max(1).default(0.25),
  name: z.string().max(24).default(""),
  journey: journeySchema.default(newJourney),
  timer: timerSchema.default(idleTimer),
  theme: z.enum(["light", "dark"]),
  last: z.string(),
  days: strings,
  read: strings,
  saved: strings,
  checked: strings,
  results: z.record(z.string(), result),
  reviews: z.record(z.string(), review),
  mock: setSchema.nullable(),
  practice: setSchema.nullable(),
  attempts: z.array(
    z.object({ at: z.number(), score: z.number(), total: z.number() }),
  ),
});
export type Progress = z.infer<typeof store>;
export const initial: Progress = {
  language: "en",
  backdrop: "Aurora",
  motion: true,
  skin: 0,
  effects: false,
  volume: 0.25,
  name: "",
  journey: newJourney(),
  timer: idleTimer,
  theme: "light",
  last: "",
  days: [],
  read: [],
  saved: [],
  checked: [],
  results: {},
  reviews: {},
  mock: null,
  practice: null,
  attempts: [],
};
export const previousKey = "archlab.csc2104.v1";
export const storageKey = "archlab.csc2104.v2";
export function parseStore(raw: string | null) {
  if (!raw) return initial;
  const obj = JSON.parse(raw);
  const parsed = store.parse(obj);
  return obj.journey ? parsed : { ...parsed, journey: migrated(parsed) };
}
export function toggled<T>(arr: T[], id: T) {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
}
export function daysLeft(now: number) {
  return Date.UTC(2026, 11, 28) / 86400000 - cairoDay(now);
}
export function streak(days: string[], now: number) {
  let day = cairoDay(now),
    n = 0;
  if (!days.includes(String(day))) day--;
  while (days.includes(String(day--))) n++;
  return n;
}
export function rate(old: Review | undefined, r: Rating, now: number): Review {
  const prev = old?.days ?? 0;
  const days =
    r === "Again" || r === "Hard"
      ? 0
      : r === "Easy"
        ? Math.max(4, Math.round(prev * 3.5))
        : Math.max(1, Math.round(prev * 2.4));
  return {
    days,
    due: now + (days ? days * 86400000 : r === "Again" ? 60000 : 600000),
    times: (old?.times ?? 0) + 1,
    rating: r,
  };
}
export const weak = (v?: Review) =>
  v?.rating === "Again" || v?.rating === "Hard";
export function metrics(s: Progress, id?: number) {
  const topics = cards.filter((c) => !id || c.unit === id);
  const qs = questions.filter((q) => !id || q.unit === id);
  const missed = qs.filter((q) => s.results[q.id]?.right === false).length;
  const tried = qs.filter((q) => s.results[q.id]).length;
  const right = tried - missed;
  const read = topics.filter((t) => s.read.includes(t.id)).length;
  const hard = topics.filter((t) => weak(s.reviews[t.id])).length;
  return {
    total: topics.length,
    read,
    progress: Math.round((100 * read) / topics.length),
    hard,
    missed,
    tried,
    right,
    mastery: Math.round((right * 100) / qs.length),
  };
}
export function priorities(s: Progress, now: number) {
  return units
    .map((u) => {
      const m = metrics(s, u.id);
      const due = cards.filter(
        (c) => c.unit === u.id && s.reviews[c.id]?.due <= now,
      ).length;
      const score =
        m.missed * 8 +
        m.hard * 4 +
        due * 2 +
        (1 - m.progress / 100) +
        (m.tried ? 0 : 0.5);
      const reason = m.missed
        ? m.missed + " missed question" + (m.missed === 1 ? "" : "s")
        : m.hard
          ? m.hard + " difficult card" + (m.hard === 1 ? "" : "s")
          : due
            ? due + " cards due"
            : m.read < m.total
              ? m.total - m.read + " unread topics"
              : m.tried
                ? "Review key ideas"
                : "Try practice questions";
      return { u, ...m, due, score, reason };
    })
    .sort((a, b) => b.score - a.score);
}
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function sample(qs: Question[], limit: number) {
  const groups = shuffle([...new Set(qs.map((q) => q.unit))]).map((unit) =>
    shuffle(qs.filter((q) => q.unit === unit)),
  );
  const picked: Question[] = [];
  while (picked.length < Math.min(limit, qs.length)) {
    for (const group of groups)
      if (group.length && picked.length < limit) picked.push(group.pop()!);
  }
  return shuffle(picked);
}
// This distribution is a study preset. It does not describe the actual exam.
export function examSample(pool: Question[], limit: number) {
  const eligible = pool.filter((q) => includesQuestion(q, "exam"));
  const used = new Set<string>();
  const size = Math.min(eligible.length, limit);
  const slots = Array.from(
    { length: size },
    (_, i) => blueprint[i % blueprint.length],
  );
  const picks: Question[] = [];
  for (const key of ["hamming", "compare", "essay", "mcq"]) {
    const subset = eligible.filter((q) =>
      key === "hamming"
        ? isHamming(q) && ["Calculation", "Trace"].includes(q.kind)
        : includesQuestion(q, key) && !isHamming(q),
    );
    const selection = sample(subset, slots.filter((k) => k === key).length);
    for (const q of selection) {
      picks.push(q);
      used.add(q.id);
    }
  }
  return shuffle([
    ...picks,
    ...sample(
      eligible.filter((q) => !used.has(q.id)),
      size - picks.length,
    ),
  ]);
}
export function makeSession(
  qs: Question[],
  mode: Session["mode"],
  minutes: number,
  now: number,
): Session {
  const order = Object.fromEntries(
    qs.map((q) => [
      q.id,
      q.kind === "True or false" ||
      (mode === "practice" &&
        q.id.startsWith("review-") &&
        q.kind === "Multiple choice")
        ? q.options!
        : shuffle(q.options ?? []),
    ]),
  );
  return {
    ids: qs.map((q) => q.id),
    mode,
    order,
    started: now,
    deadline: minutes ? now + minutes * 60000 : 0,
    ended: 0,
    phase: "answer",
    index: 0,
    marks: {},
    answers: {},
    revealed: false,
  };
}
export const manual = (q: Question) =>
  q.kind === "Comparison" || q.kind === "Short answer" || q.kind === "Essay";
export function correct(q: Question, raw: string) {
  raw = normalizeDigits(raw);
  const norm = (t: string) =>
    t
      .trim()
      .toLowerCase()
      .replace(/[.?!]$/, "")
      .replace(/\s+/g, " ");
  if (q.kind === "Calculation") {
    const s = raw
      .trim()
      .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, "")
      .replace(
        /\s*(?:ns|μs|µs|us|cycles?|bytes?|bits?|hours?|%|x|×|mips)$/i,
        "",
      )
      .trim();
    return (
      /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s) && Number(s) === Number(q.answer)
    );
  }
  if (isHamming(q) && /^[01]{4,}$/.test(q.answer))
    return raw.replace(/\s/g, "") === q.answer;
  return [q.answer, ...(q.aliases ?? [])].some((a) => norm(a) === norm(raw));
}
export const normalizeDigits = (value: string) =>
  value
    .replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15))
    .replaceAll("٫", ".")
    .replaceAll("٪", "%");
export const score = (s: Session) => s.ids.filter((id) => s.marks[id]).length;
export function examGrade(right: number, total: number) {
  const mark = (40 * right) / total;
  return { mark, pass: mark >= 12, good: mark >= 28 };
}
export const unanswered = (s: Session) =>
  s.ids.filter((id) => !s.answers[id]?.trim());
export function finish(s: Session, now: number): Session {
  const marks = { ...s.marks };
  for (const id of s.ids) {
    const q = questionById(id),
      a = s.answers[id]?.trim();
    if (!a) marks[id] = false;
    else if (!manual(q)) marks[id] = correct(q, a);
  }
  const i = s.ids.findIndex((id) => marks[id] === undefined);
  return {
    ...s,
    index: i < 0 ? 0 : i,
    ended: s.ended || Math.min(s.deadline || now, now),
    marks,
    phase: i < 0 ? "done" : "mark",
    revealed: false,
  };
}
export function record(
  p: Progress,
  s: Session,
  ids: string[],
  now = Date.now(),
) {
  const results = { ...p.results };
  for (const id of ids) {
    const r = results[id],
      right = s.marks[id];
    results[id] = {
      right,
      tries: (r?.tries ?? 0) + 1,
      misses: (r?.misses ?? 0) + (right ? 0 : 1),
    };
  }
  return studyAnswers({ ...p, results }, s, ids, now);
}
export function submit(p: Progress, s: Session, now: number) {
  const test = finish(s, now);
  if (test.phase === "mark") return { ...p, mock: test };
  return {
    ...record(p, test, test.ids, now),
    mock: test,
    attempts: [
      { at: test.ended, total: test.ids.length, score: score(test) },
      ...p.attempts,
    ].slice(0, 25),
  };
}
export const locationFor = (s: Progress, id: number) =>
  "lectures/" +
  unitById(id).id +
  "/" +
  (cards.find((t) => t.unit === id && !s.read.includes(t.id))?.index ?? 0);
export function nextTopic(s: Progress) {
  const last = cards.find((c) => c.id === s.last);
  return last && !s.read.includes(last.id)
    ? last
    : (cards.find((c) => c.unit === last?.unit && !s.read.includes(c.id)) ??
        cards.find((c) => !s.read.includes(c.id)) ??
        last ??
        cards[0]);
}
export function nextRoute(s: Progress) {
  const next = nextTopic(s);
  return "lectures/" + next.unit + "/" + next.index;
}
