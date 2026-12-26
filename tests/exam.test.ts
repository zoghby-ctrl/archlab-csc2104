import assert from "node:assert/strict";
import test from "node:test";
import { questions, units, questionById } from "../content";
import { cases, bitDrills } from "../content/coding-drills";
import { workedCode } from "../content/hamming";
import { isHamming, includesQuestion } from "../content/priorities";
import {
  examGrade,
  correct,
  manual,
  examSample,
  makeSession,
  finish,
} from "../src/study";

test("All 3,328 received words match independent parity groups and data extraction", () => {
  const groups = [
    [9, 10, 11, 12],
    [5, 6, 7, 12],
    [3, 6, 7, 10, 11],
    [3, 5, 7, 9, 11],
  ];
  for (let value = 0; value < 256; value++) {
    const data = value.toString(2).padStart(8, "0");
    for (let flip = 0; flip <= 12; flip++) {
      const w = workedCode(data, flip);
      const received = w.word.split("").reverse().map(Number);
      const recomputed = groups
        .map((g) => g.reduce((total, p) => total + received[p - 1], 0) % 2)
        .join("");
      const stored = [8, 4, 2, 1].map((p) => received[p - 1]).join("");
      assert.equal(w.recomputed, recomputed);
      assert.equal(w.stored, stored);
      assert.equal(w.error, flip);
      assert.equal(w.syndrome, flip.toString(2).padStart(4, "0"));
      assert.equal(parseInt(stored, 2) ^ parseInt(recomputed, 2), flip);
      if (flip) received[flip - 1] = 1 - received[flip - 1];
      assert.equal(
        [12, 11, 10, 9, 7, 6, 5, 3].map((p) => received[p - 1]).join(""),
        data,
      );
      assert.equal(received.reverse().join(""), w.clean);
    }
  }
});
test("Lecture 8 worked example and all fixed Hamming trace keys", () => {
  const example = workedCode("00111001", 6);
  assert.deepEqual(
    [
      example.clean,
      example.word,
      example.stored,
      example.recomputed,
      example.syndrome,
      example.label,
    ],
    ["001101001111", "001101101111", "0111", "0001", "0110", "D3"],
  );
  cases.forEach(([word, flip], i) => {
    const w = workedCode(word, flip);
    assert.equal(
      bitDrills[i].answer,
      [w.clean, String(flip), w.syndrome, w.clean, w.checks, word][i % 6],
    );
  });
  const encoded = questions.find((x) => x.answer === "001101001111")!;
  assert.ok(correct(encoded, "0011 0100 1111"));
  assert.equal(correct(encoded, "1101001111"), false);
});
test("Essay criteria, comparison tables and overlapping topic totals", () => {
  for (const unit of units) {
    const essays = questions.filter(
      (q) => q.unit === unit.id && q.kind === "Essay",
    );
    assert.equal(essays.filter((q) => q.id.startsWith("q")).length, 2);
    assert.ok(essays.some((q) => q.figure));
    for (const q of essays) {
      assert.ok(manual(q));
      assert.ok(q.criteria!.length >= 3);
      assert.ok(q.answer.length > (q.figure ? 85 : 150));
    }
  }
  for (const q of questions.filter((q) => q.kind === "Comparison"))
    assert.equal(q.contrast!.rows.length, q.criteria!.length);
  assert.equal(questions.filter(isHamming).length, 37);
  assert.equal(questions.filter((q) => q.kind === "Comparison").length, 35);
  assert.equal(
    questions.filter((q) => q.kind === "Multiple choice").length,
    93,
  );
  assert.equal(questionById("q8-14").answer, "0110");
});
test("Mixed mock pool honors the selected lectures and has no duplicates", () => {
  for (let i = 0; i < 16; i++) {
    const pool = examSample(questions, 20);
    assert.equal(new Set(pool).size, 20);
    assert.equal(pool.filter(isHamming).length, 5);
    for (const [key, n] of [
      ["compare", 4],
      ["essay", 3],
      ["mcq", 8],
    ] as const)
      assert.equal(pool.filter((q) => includesQuestion(q, key)).length, n);
    const session = makeSession(pool, "mock", 50, 3);
    for (const q of pool) session.answers[q.id] = q.answer;
    const marked = finish(session, 5000);
    assert.equal(marked.phase, "mark");
    assert.equal(Object.keys(marked.marks).length, 13);
  }
  for (const u of units) {
    const selected = questions.filter((q) => q.unit === u.id),
      pool = examSample(selected, 20);
    assert.ok(pool.every((q) => q.unit === u.id));
    assert.equal(
      new Set(pool).size,
      Math.min(20, selected.filter((q) => includesQuestion(q, "exam")).length),
    );
  }
});
test("Mocks scale evenly to 40, with pass and Good thresholds", () => {
  assert.equal(examGrade(5, 20).pass, false);
  assert.equal(examGrade(6, 20).pass, true);
  assert.equal(examGrade(13, 20).good, false);
  assert.deepEqual(examGrade(14, 20), { mark: 28, pass: true, good: true });
});
