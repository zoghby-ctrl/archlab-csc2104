export const formats = [
  "Multiple choice",
  "True or false",
  "Short answer",
  "Comparison",
  "Essay",
  "Diagram",
  "Calculation",
  "Trace",
  "Completion",
] as const;
export type Kind = (typeof formats)[number];
export type Ref = number | string;
export type Prompt = {
  kind: Kind;
  p: Ref;
  text: string;
  answer: string;
  why: string;
  options?: string[];
  diagram?: string[];
  figure?: string;
  aliases?: string[];
  criteria?: string[];
  contrast?: { pair: [string, string]; rows: [string, string, string][] };
};
export type Question = Prompt & { id: string; unit: number };
export type Topic = [
  pages: Ref,
  title: string,
  front: string,
  back: string,
  detail: string,
];
export type Unit = {
  id: number;
  title: string;
  pages: number;
  topics: Topic[];
  table: [pages: Ref, ...rows: [string, string, string][]];
  tableNote?: string;
  flow: [pages: Ref, ...labels: string[]];
  example: [pages: Ref, title: string, ...steps: string[]];
  rules: [pages: Ref, rule: string][];
  trap: [pages: Ref, text: string];
  recap: [pages: Ref, summary: string];
};
export const mc = (
  p: Ref,
  text: string,
  answer: string,
  why: string,
  ...others: string[]
): Prompt => ({
  p,
  text,
  answer,
  why,
  kind: "Multiple choice",
  options: [answer, ...others],
});
export const tf = (
  p: Ref,
  text: string,
  truth: boolean,
  why: string,
): Prompt => ({
  p,
  text,
  answer: truth ? "True" : "False",
  why,
  kind: "True or false",
  options: ["True", "False"],
});
export const short = (
  p: Ref,
  text: string,
  answer: string,
  why: string,
): Prompt => ({ p, text, answer, why, kind: "Short answer" });
export const compare = (
  p: Ref,
  text: string,
  answer: string,
  why: string,
  contrast: NonNullable<Prompt["contrast"]>,
): Prompt => ({
  p,
  text,
  answer,
  why,
  kind: "Comparison",
  contrast,
  criteria: contrast.rows.map(
    ([axis]) => "I compared both sides on " + axis.toLowerCase() + ".",
  ),
});
export const calc = (
  p: Ref,
  text: string,
  answer: string,
  why: string,
  ...aliases: string[]
): Prompt => ({ p, text, answer, why, aliases, kind: "Calculation" });
export const trace = (
  p: Ref,
  text: string,
  answer: string,
  why: string,
  ...aliases: string[]
): Prompt => ({ p, text, answer, why, aliases, kind: "Trace" });
export const diagram = (
  p: Ref,
  diagram: string[],
  text: string,
  answer: string,
  why: string,
  ...others: string[]
): Prompt => ({
  ...mc(p, text, answer, why, ...others),
  kind: "Diagram",
  diagram,
});
export const unitName = (id: number) =>
  id === 5 ? "Lectures 5–6" : "Lecture " + id;
export const citation = (id: number, p: Ref) =>
  p === "extra"
    ? "Supplementary"
    : unitName(id) +
      " · " +
      (typeof p === "number" ? "p. " : "pp. ") +
      String(p).replace("-", "–");
export const bounds = (p: Ref) => String(p).split("-").map(Number);
