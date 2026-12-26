import test from "node:test";
import assert from "node:assert/strict";
import { cards, questions } from "../content";
import {
  initial,
  parseStore,
  makeSession,
  record,
  submit,
  metrics,
  manual,
  cairoDay,
  streak,
} from "../src/study";
import {
  today,
  studyTopic,
  studyCard,
  completed,
  rank,
  trend,
  xp,
  badges,
  reward,
} from "../src/rewards";
import { greeting } from "../src/calendar";
import {
  idleTimer,
  startTimer,
  stopTimer,
  pauseOrResume,
  expire,
  remaining,
  clockText,
} from "../src/pomodoro";

const now = Date.parse("2026-12-25T21:59:30Z");
const next = now + 60000;
const q = questions[0];
function attempt(p: typeof initial, right: boolean, id = q.id, at = now) {
  const question = questions.find((x) => x.id === id)!;
  const session = makeSession([question], "practice", 0, at);
  session.answers[id] = right ? question.answer : "incorrect";
  session.marks[id] = right;
  return record(p, session, [id], at);
}
test("Version 1 backups retain sessions and credit only supportable history", () => {
  const old: Record<string, unknown> = {
    ...initial,
    last: "t1-0",
    read: ["t1-0"],
    saved: [q.id],
    results: {
      [q.id]: { right: false, tries: 3, misses: 2 },
      [questions[1].id]: { right: false, tries: 1, misses: 1 },
    },
    reviews: { "t1-0": { due: 1, rating: "Good", days: 1, times: 1 } },
    mock: makeSession([q], "mock", 25, now),
  };
  for (const key of ["name", "timer", "journey"]) delete old[key];
  const v = parseStore(JSON.stringify(old));
  assert.deepEqual(v.mock, old.mock);
  assert.deepEqual(v.saved, old.saved);
  assert.equal(xp(v.journey), 25);
  assert.equal(completed(today(v.journey, now)), 0);
  assert.deepEqual(parseStore(JSON.stringify(v)), v);
});
test("XP rewards distinct actions while readiness follows the latest mark", () => {
  let p = studyTopic(initial, cards[0].id, now);
  assert.equal(xp(p.journey), 20);
  assert.equal(reward(initial, p, now)?.big, true);
  p = studyTopic(p, cards[0].id, now);
  p = studyCard(p, cards[0].id, now);
  p = studyCard(p, cards[0].id, now);
  p = attempt(p, false);
  assert.equal(xp(p.journey), 27);
  p = attempt(p, true);
  assert.equal(xp(p.journey), 35);
  assert.equal(metrics(p).right, 1);
  p = attempt(p, false);
  assert.equal(metrics(p).right, 0);
  assert.equal(xp(p.journey), 35);
  assert.ok(badges(p).find((b) => b.title === "Comeback")?.done);
  assert.equal(p.journey.today.answered.length, 1);
  assert.equal(rank(p.journey).level, 1);
});
test("A perfect mission set pays each bonus once, then resets on Cairo midnight", () => {
  let p = studyTopic(initial, cards[0].id, now);
  for (const c of cards.slice(0, 5)) p = studyCard(p, c.id, now);
  for (const item of questions.slice(0, 10)) p = attempt(p, true, item.id);
  assert.equal(xp(p.journey), 185);
  assert.equal(p.journey.fullDays, 1);
  assert.equal(p.journey.bonuses, 50);
  assert.equal(completed(today(p.journey, now)), 3);
  assert.equal(rank(p.journey).level, 3);
  p = attempt(p, true);
  assert.equal(p.journey.bonuses, 50);
  assert.equal(p.journey.fullDays, 1);
  assert.equal(completed(today(p.journey, next)), 0);
  p = studyTopic(p, cards[0].id, next);
  assert.equal(xp(p.journey), 195);
  assert.equal(cairoDay(next), cairoDay(now) + 1);
  assert.equal(streak(p.days, next), 2);
});
test("Blank responses count toward grading only, including timed-out mocks", () => {
  const s = makeSession([q], "mock", 1, now);
  const p = submit(initial, s, now + 65000);
  assert.equal(p.attempts[0].score, 0);
  assert.equal(p.days.length, 0);
  assert.equal(xp(p.journey), 0);
  assert.equal(p.journey.today.answered.length, 0);
  const one = makeSession([q], "practice", 0, now);
  one.answers[q.id] = "   ";
  one.marks[q.id] = false;
  assert.equal(record(p, one, [q.id], now).journey, p.journey);
});
test("Mock credit waits for self-marking and excludes unanswered items", () => {
  const written = questions.find(manual)!;
  const s = makeSession(
    [written, questions.find((x) => !manual(x))!],
    "mock",
    0,
    now,
  );
  s.answers[written.id] = "Explanation";
  const marking = submit(initial, s, now);
  assert.equal(marking.journey, initial.journey);
  const done = submit(
    marking,
    { ...marking.mock!, marks: { ...marking.mock!.marks, [written.id]: true } },
    now,
  );
  assert.equal(done.journey.today.answered.length, 1);
  assert.equal(xp(done.journey), 10);
});
test("Adaptive feedback needs two windows of five actual responses per lecture", () => {
  let p = initial;
  for (let i = 0; i < 9; i++) p = attempt(p, i >= 5);
  assert.equal(trend(p), undefined);
  p = attempt(p, true);
  assert.match(trend(p)!, /from 0\/5 to 5\/5/);
  assert.equal(trend(p, 8), undefined);
  for (let i = 0; i < 7; i++) p = attempt(p, false);
  assert.equal(trend(p), undefined);
  assert.equal(p.journey.recent[1].length, 10);
});
test("Focus timer pauses exactly, restores from storage and counts completed work once", () => {
  const timer = startTimer(idleTimer, "work", now);
  const held = pauseOrResume(timer, now + 12500);
  assert.equal(clockText(remaining(held, now + 7200000)), "24:48");
  const restored = parseStore(
    JSON.stringify({ ...initial, timer: held }),
  ).timer;
  const running = pauseOrResume(restored, next);
  assert.equal(remaining(running, next + 1487000), 500);
  const done = expire(running, next + 1487500);
  assert.equal(done.minutes, 25);
  assert.equal(done.sessions, 1);
  assert.equal(expire(done, next + 9999999), done);
  const rest = expire(startTimer(done, "break", next), next + 300000);
  assert.equal(rest.sessions, 1);
  assert.equal(rest.minutes, 25);
  assert.equal(stopTimer(rest).minimal, false);
  assert.equal(stopTimer(running).minutes, 0);
  assert.equal(pauseOrResume(timer, timer.end).status, "finished");
});
test("Personalized greetings use Cairo time and trim whitespace", () => {
  assert.equal(
    greeting(Date.parse("2026-12-21T07:00:00Z"), " Aya "),
    "Good morning, Aya!",
  );
  assert.equal(
    greeting(Date.parse("2026-12-21T12:00:00Z"), ""),
    "Good afternoon!",
  );
  assert.equal(greeting(now, ""), "Good evening!");
});
