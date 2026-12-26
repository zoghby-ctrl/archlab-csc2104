import { z } from "zod";
import { cards, questions, questionById, units, unitName } from "@/content";
import { cairoDay } from "./calendar";
import type { Progress, Session } from "./study";

const idList = z.array(z.string());
const daily = z.object({ read: idList, rated: idList, answered: idList });
type Daily = z.infer<typeof daily>;
export const journeySchema = z.object({
  first: daily,
  solved: idList,
  day: z.number().int(),
  today: daily,
  bonuses: z.number().int().nonnegative(),
  fullDays: z.number().int().nonnegative(),
  recovered: z.boolean().default(false),
  highScore: z.boolean().default(false),
  recent: z.record(z.string(), z.array(z.boolean()).max(10)),
});
export type Journey = z.infer<typeof journeySchema>;
const emptyDay = (): Daily => ({ read: [], rated: [], answered: [] });
export const newJourney = (): Journey => ({
  first: emptyDay(),
  solved: [],
  day: -1,
  today: emptyDay(),
  bonuses: 0,
  fullDays: 0,
  recent: {},
  recovered: false,
  highScore: false,
});
export const missions = [
  { key: "read", title: "Study a topic", target: 1, bonus: 10 },
  { key: "rated", title: "Review 5 flashcards", target: 5, bonus: 15 },
  { key: "answered", title: "Answer 10 questions", target: 10, bonus: 25 },
] as const;
export const levels = [
  { title: "Beginner", min: 0 },
  { title: "Explorer", min: 50 },
  { title: "Problem Solver", min: 175 },
  { title: "Circuit Builder", min: 400 },
  { title: "System Designer", min: 800 },
  { title: "CPU Expert", min: 1400 },
  { title: "Architecture Master", min: 2400 },
];
export function xp(j: Journey) {
  return (
    j.first.read.length * 10 +
    j.first.rated.length * 5 +
    j.first.answered.length * 2 +
    j.solved.length * 8 +
    j.bonuses
  );
}
export function rank(j: Journey) {
  const total = xp(j),
    level = levels.filter((l) => l.min <= total).length,
    { title, min } = levels[level - 1],
    next = levels[level];
  return {
    total,
    level,
    title,
    next,
    pct: next ? Math.floor((100 * (total - min)) / (next.min - min)) : 100,
  };
}
export function today(j: Journey, now: number) {
  return j.day === cairoDay(now) ? j.today : emptyDay();
}
function bonus(d: Daily) {
  return missions.reduce(
    (n, m) => n + (d[m.key].length >= m.target ? m.bonus : 0),
    0,
  );
}
export function completed(d: Daily) {
  return missions.filter((m) => d[m.key].length >= m.target).length;
}
export function migrated(s: Progress): Journey {
  // Legacy records cannot distinguish an unanswered question from a wrong answer.
  const solved = questions
    .filter(({ id }) => s.results[id]?.tries > s.results[id]?.misses)
    .map((q) => q.id);
  const first = {
    answered: solved,
    read: cards.filter((c) => s.read.includes(c.id)).map((c) => c.id),
    rated: cards.filter((c) => s.reviews[c.id]).map((c) => c.id),
  };
  return {
    ...newJourney(),
    first,
    solved,
    recovered: solved.some(
      (id) => s.results[id].right && s.results[id].misses > 0,
    ),
    highScore: s.attempts.some(
      (a) => a.total >= 10 && a.score / a.total >= 0.8,
    ),
  };
}
const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];
function earn(
  s: Progress,
  key: keyof Daily,
  ids: string[],
  now: number,
): Progress {
  if (!ids.length) return s;
  const old = s.journey,
    day = cairoDay(now),
    start = today(old, now);
  const end = { ...start, [key]: union(start[key], ids) };
  const journey: Journey = {
    ...old,
    day,
    today: end,
    first: { ...old.first, [key]: union(old.first[key], ids) },
    bonuses: old.bonuses + bonus(end) - bonus(start),
    fullDays:
      old.fullDays + Number(completed(end) === 3 && completed(start) < 3),
  };
  return { ...s, journey, days: union(s.days, [String(day)]) };
}
export function studyTopic(s: Progress, id: string, now: number) {
  return earn(s, "read", [id], now);
}
export function studyCard(s: Progress, id: string, now: number) {
  return earn(s, "rated", [id], now);
}
export function studyAnswers(
  s: Progress,
  session: Session,
  ids: string[],
  now: number,
) {
  const answered = ids.filter(
    (id) =>
      session.answers[id]?.trim() && typeof session.marks[id] === "boolean",
  );
  if (!answered.length) return s;
  const v = earn(s, "answered", answered, now);
  const recent = { ...v.journey.recent };
  for (const id of answered) {
    const k = String(questionById(id).unit);
    recent[k] = [...(recent[k] ?? []), session.marks[id]].slice(-10);
  }
  const correct = answered.filter((id) => session.marks[id]);
  const highScore =
    session.mode === "mock" &&
    session.ids.length >= 10 &&
    correct.length / session.ids.length >= 0.8;
  const recovered = correct.some((id) => s.results[id]?.misses > 0);
  return {
    ...v,
    journey: {
      ...v.journey,
      recent,
      solved: union(s.journey.solved, correct),
      highScore: v.journey.highScore || highScore,
      recovered: v.journey.recovered || recovered,
    },
  };
}
export function trend(s: Progress, id?: number) {
  return units.flatMap((u) => {
    const window = s.journey.recent[u.id];
    if ((id && id !== u.id) || window?.length !== 10) return [];
    const latest = window.slice(5).filter(Boolean).length,
      previous = window.slice(0, 5).filter(Boolean).length;
    if (latest <= previous) return [];
    return [
      unitName(u.id) +
        " improved from " +
        previous +
        "/5 to " +
        latest +
        "/5 across your last ten answers.",
    ];
  })[0];
}
export function badges(s: Progress) {
  const j = s.journey;
  return [
    {
      title: "First steps",
      detail: "Study your first topic",
      done: j.first.read.length >= 1,
    },
    {
      title: "Total recall",
      detail: "Rate 10 different cards",
      done: j.first.rated.length >= 10,
    },
    {
      title: "Comeback",
      detail: "Correct a previous mistake",
      done: j.recovered,
    },
    {
      title: "Clean sweep",
      detail: "Finish all three daily missions",
      done: j.fullDays > 0,
    },
    {
      title: "High score",
      detail: "Score 80% on a mock with at least 10 questions",
      done: j.highScore,
    },
    {
      title: "Cover to cover",
      detail: "Study all 60 topics",
      done: j.first.read.length === cards.length,
    },
  ];
}
export type Reward = {
  amount: number;
  title: string;
  big: boolean;
  detail: string;
};
export function reward(
  before: Progress,
  after: Progress,
  now: number,
): Reward | null {
  const old = before.journey,
    j = after.journey;
  if (j === old) return null;
  const amount = xp(j) - xp(old),
    up = rank(old).level < rank(j).level;
  const earlier = badges(before);
  const earned = badges(after).find((item, i) => item.done && !earlier[i].done);
  const closed = missions.find(
    (m) =>
      today(old, now)[m.key].length < m.target &&
      today(j, now)[m.key].length >= m.target,
  );
  if (!amount && !earned) return null;
  const title = up
    ? "Level " + rank(j).level + " · " + rank(j).title
    : closed
      ? completed(j.today) === 3
        ? "All missions complete!"
        : "Mission complete!"
      : earned
        ? "Badge earned"
        : j.solved.length > old.solved.length
          ? "New correct answer"
          : j.first.rated.length > old.first.rated.length
            ? "Card reviewed"
            : "Progress saved";
  const detail = [
    closed ? closed.title + " · +" + closed.bonus + " bonus XP" : "",
    earned ? earned.title + " badge" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return { amount, title, detail, big: up || !!closed || !!earned };
}
