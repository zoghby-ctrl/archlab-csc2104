import { cacheTrace, renames } from "../src/more-labs";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync, readdirSync } from "node:fs";
import { bounds, cards, formats, questions, units, type Ref } from "../content";
import {
  cairoDay,
  daysLeft,
  streak,
  finish,
  initial,
  makeSession,
  submit,
  manual,
  correct,
  score,
  sample,
  rate,
  priorities,
  metrics,
  parseStore,
} from "../src/study";
import { hamming, syndrome, pipelineCycles } from "../src/labs";

test("Source coverage, ranges and rendered pages", () => {
  assert.deepEqual(
    units.map((u) => [u.id, u.pages]),
    [
      [1, 29],
      [2, 31],
      [3, 36],
      [4, 26],
      [5, 43],
      [7, 35],
      [8, 43],
      [10, 49],
      [11, 29],
    ],
  );
  const previews = existsSync("public/slides");
  if (process.env.GITHUB_ACTIONS) assert.equal(previews, false);
  if (previews) assert.equal(readdirSync("public/slides").length, 321);
  for (const u of units) {
    function verify(p: Ref) {
      const [a, b = a] = bounds(p);
      assert.ok(
        a >= 1 &&
          b >= a &&
          b <= u.pages &&
          Number.isInteger(a) &&
          Number.isInteger(b),
        u.title + " " + p,
      );
    }
    for (let n = 1; previews && n <= u.pages; n++)
      assert.ok(
        statSync("public/slides/" + u.id + "-" + n + ".webp").size > 1000,
      );
    for (const row of [
      ...u.topics,
      u.flow,
      u.table,
      u.trap,
      u.recap,
      u.example,
      ...u.rules,
    ])
      verify(row[0]);
    const qs = questions.filter((q) => q.unit === u.id);
    assert.ok(qs.length >= (u.id === 5 ? 30 : 15));
    for (const q of qs) {
      if (q.p === "extra") assert.match(q.id, /^review-(7|8|16|17|18|54|56)$/);
      else verify(q.p);
    }
  }
});
test("Every question is unique, cited and gradable", () => {
  assert.equal(questions.length, 333);
  assert.equal(new Set(questions.map((q) => q.text)).size, questions.length);
  assert.equal(new Set([...questions, ...cards].map((q) => q.id)).size, 393);
  assert.deepEqual(new Set(questions.map((q) => q.kind)), new Set(formats));
  for (const q of questions) {
    assert.ok(q.text && q.why && q.answer);
    if (q.options) {
      if (q.kind === "Completion")
        assert.ok([2, 3, 8].includes(q.options.length));
      else
        assert.equal(
          q.options.length,
          q.kind === "True or false" ? 2 : q.id === "review-1" ? 5 : 4,
          q.id,
        );
      assert.equal(new Set(q.options).size, q.options.length);
      assert.ok(q.options.includes(q.answer));
    }
    if (q.kind === "Diagram") assert.ok(q.diagram?.length);
    if (!manual(q)) {
      assert.ok(correct(q, q.answer), q.id);
      assert.ok(!correct(q, ""), q.id);
      for (const x of q.options ?? [])
        assert.equal(correct(q, x), x === q.answer, q.id);
    }
  }
});
test("All calculation answers recomputed from the inputs", () => {
  const expected: Record<number, number[]> = {
    3: [
      +(1 / 3.5).toFixed(3),
      (4 + 3) * 0.5,
      pipelineCycles(5, true),
      pipelineCycles(1000, true),
      1004 / 500,
      800 / 200,
      5 / 1.25,
    ],
    4: [4 / 2],
    5: [4 * 3 - (4 + 2 * 3), 9 + 7, 45, 2 - 1, 24 + 200, 400 + 6],
    7: [2 ** 12, 2 ** 10 * 4, 40 + 10, 1000 / 50],
    8: [
      "10010101".split("").filter((x, i) => x !== "10011001"[i]).length,
      ...[8, 32].map((m) => {
        let k = 0;
        while (2 ** k < m + k + 1) k++;
        return k;
      }),
      (5 / 16) * 100,
      2 * 200,
      "11001010".split("").filter((x, i) => x !== "10011101"[i]).length,
      Math.ceil(Math.log2(64 + 7 + 1)),
      2 ** 5 - 5 - 1,
      (6 / 32) * 100,
      16 + 6,
    ],
    10: [2 ** 7, 2 ** 10 - 64, (4 / 5) * 100],
    11: [1200 * 1.5, 5000 / 2500],
  };
  for (const u of units)
    assert.deepEqual(
      questions
        .filter((q) => q.unit === u.id && q.kind === "Calculation")
        .map((q) => Number(q.answer)),
      expected[u.id] ?? [],
    );
});
test("Hamming worked example and all single flips on all 8-bit words", () => {
  assert.equal(hamming("00111001").slice(1).reverse().join(""), "001101001111");
  for (let n = 0; n < 256; n++) {
    const word = hamming(n.toString(2).padStart(8, "0"));
    assert.equal(syndrome(word), 0);
    for (let i = 1; i <= 12; i++) {
      const damaged = word.slice();
      damaged[i] ^= 1;
      assert.equal(syndrome(damaged), i);
    }
  }
});
test("Mixed exams require manual credit before recording, blank = incorrect", () => {
  const qs = [questions[0], questions[1], questions.find(manual)!];
  const s = makeSession(qs, "mock", 1, 0);
  s.answers[qs[0].id] = qs[0].answer;
  s.answers[qs[2].id] = "my response";
  const stage = finish(s, 64000);
  assert.equal(stage.phase, "mark");
  assert.equal(stage.ended, 60000);
  assert.equal(stage.marks[qs[1].id], false);
  stage.marks[qs[2].id] = true;
  const p = submit(initial, stage, 90000);
  assert.equal(p.mock?.phase, "done");
  assert.equal(score(p.mock!), 2);
  assert.equal(p.attempts.length, 1);
  assert.equal(metrics(p).missed, 1);
  assert.deepEqual(parseStore(JSON.stringify(p)), p);
});
test("Exam coverage and no replacement", () => {
  for (let i = 0; i < 25; i++) {
    const qs = sample(questions, 20);
    assert.equal(new Set(qs).size, 20);
    assert.equal(new Set(qs.map((q) => q.unit)).size, units.length);
  }
});
test("Deadline uses Cairo calendar date and streak tolerates yesterday", () => {
  const t = Date.parse("2026-12-26T22:30:00Z");
  assert.equal(daysLeft(t), 1);
  assert.equal(daysLeft(t + 86400000), 0);
  assert.equal(streak([String(cairoDay(t) - 1)], t), 1);
  assert.equal(streak([String(cairoDay(t) - 2)], t), 0);
});
test("Spaced repetition, weak areas and data validation", () => {
  const hard = rate(undefined, "Again", 0);
  assert.equal(hard.due, 60000);
  assert.equal(rate(hard, "Hard", 0).due, 600000);
  assert.equal(rate(rate(hard, "Easy", 0), "Good", 0).days, 10);
  const s = { ...initial, reviews: { "t8-0": hard } };
  assert.equal(priorities(s, 100)[0].u.id, 8);
  assert.throws(() => parseStore('{"bad":true}'));
});

test("RAT keeps earlier source tags and follows the latest writer", () => {
  const { rows, map } = renames(4);
  assert.deepEqual(
    rows.map((r) => [r.next, r.left, r.right]),
    [
      [10, 1, 2],
      [11, 10, 5],
      [12, 6, 7],
      [13, 12, 9],
    ],
  );
  assert.equal(map[3], 12);
});
test("Cache reuse changes with the selected block width", () => {
  assert.equal(cacheTrace([8, 9, 8], 4).hits, 2);
  assert.equal(cacheTrace([8, 9, 8], 1).hits, 1);
  assert.deepEqual(
    cacheTrace([3, 4, 2], 4).reads.map((r) => r.hit),
    [false, false, true],
  );
});
test("Question samples only include the selected units", () => {
  const pool = questions.filter((q) => q.unit === 1 || q.unit === 8);
  const exams = sample(pool, 100);
  assert.equal(exams.length, pool.length);
  assert.ok(exams.every((q) => q.unit === 1 || q.unit === 8));
});
test("Machine checked traces have specific expected answers", () => {
  const byUnit: Record<number, string[]> = {
    1: ["Machine language"],
    2: ["Execute"],
    3: ["EX"],
    4: ["WAW", "WAR", "P10", "P12"],
    5: ["r0", "4", "0x110", "0x114", "10", "12", "34", "13"],
    7: ["Hit"],
    8: [
      "6",
      "0110",
      "8",
      "001101001111",
      "8",
      "0000",
      "010011100101",
      "1111",
      "01101110",
      "111100001000",
      "4",
      "0111",
      "110000100110",
      "0111",
      "10011010",
    ],
    10: ["Write"],
    11: ["MISD"],
  };
  for (const u of units)
    assert.deepEqual(
      questions
        .filter((q) => q.unit === u.id && q.kind === "Trace")
        .map((q) => q.answer),
      byUnit[u.id],
    );
});
