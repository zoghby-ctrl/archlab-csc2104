import { bounds, type Question } from "./model";
export const prioritiesForExam = [
  {
    key: "compare",
    label: "Comparisons",
    title: "Comparison practice",
    tip: "Compare both sides under the same headings. State the consequence of the difference.",
  },
  {
    key: "hamming",
    label: "Hamming code",
    title: "Hamming practice",
    tip: "Lecture 8 · Use even parity. Read the data from D8 to D1 and the checks from C8 to C1.",
  },
  {
    key: "essay",
    label: "Essays",
    title: "Essay practice",
    tip: "Write from memory first. Use the model answer and checklist to find any missing steps.",
  },
  {
    key: "mcq",
    label: "MCQs",
    title: "Multiple-choice practice",
    tip: "Pick one answer. After marking, explain why the closest alternative fails.",
  },
] as const;
export function isHamming(q: Question) {
  const [a, b = a] = bounds(q.p);
  return q.unit === 8 && a >= 24 && b <= 33;
}
export function includesQuestion(q: Question, key: string) {
  switch (key) {
    case "compare":
      return q.kind === "Comparison";
    case "essay":
      return q.kind === "Essay";
    case "mcq":
      return q.kind === "Multiple choice";
    case "hamming":
      return isHamming(q);
    case "exam":
      return (
        isHamming(q) ||
        ["Comparison", "Essay", "Multiple choice"].includes(q.kind)
      );
    default:
      return true;
  }
}
export const blueprint = [
  "mcq",
  "hamming",
  "compare",
  "essay",
  "mcq",
  "hamming",
  "mcq",
  "compare",
  "mcq",
  "essay",
  "hamming",
  "mcq",
  "compare",
  "mcq",
  "hamming",
  "essay",
  "mcq",
  "compare",
  "hamming",
  "mcq",
];
