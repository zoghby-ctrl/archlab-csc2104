import { foundations, foundationQuestions } from "./foundations";
import { isa, isaQuestions } from "./isa";
import { memory, memoryQuestions } from "./memory";
import { systems, systemQuestions } from "./systems";
import { written } from "./written";
import { codingDrills } from "./coding-drills";
import { review } from "./review";
import { drawings } from "./drawings";
export { review };
import type { Prompt, Question } from "./model";
export * from "./model";
export const units = [...foundations, isa, ...memory, ...systems];
const bank: Record<number, Prompt[]> = {
  ...foundationQuestions,
  5: isaQuestions,
  ...memoryQuestions,
  ...systemQuestions,
};
export const questions: Question[] = units
  .flatMap(({ id: unit }) =>
    [...bank[unit], ...written[unit], ...(unit === 8 ? codingDrills : [])].map(
      (q, i) => ({ ...q, id: "q" + unit + "-" + i, unit }),
    ),
  )
  .concat(review, drawings);
export const cards = units.flatMap((u) =>
  u.topics.map(([p, title, front, back, detail], i) => ({
    p,
    title,
    front,
    back,
    detail,
    unit: u.id,
    id: "t" + u.id + "-" + i,
    index: i,
  })),
);
export const unitById = (id: number) => units.find((u) => u.id === id)!;
export const questionById = (id: string) => questions.find((q) => q.id === id)!;
export const cardById = (id: string) => cards.find((c) => c.id === id)!;
export type Card = (typeof cards)[number];
