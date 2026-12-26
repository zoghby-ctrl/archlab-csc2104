import { writeFileSync } from "node:fs";
import {
  units,
  cards,
  questions,
  unitName,
  formats,
  citation,
} from "../content";
const report = [
  "# CSC2104 · Computer Architecture",
  "",
  "The syllabus follows the nine supplied ECU files. Page numbers start at 1 for the first page of each PDF. The combined Lectures 5–6 PDF has no marked boundary between the two lectures. There is no Lecture 9 attachment.",
  "",
  "Each lecture group includes practice on related topics. Seven supplementary questions have no matching page in the supplied decks and are labeled accordingly. The 40 drawing prompts use simplified diagrams to practice the concepts. These are study aids and do not predict exam content.",
  "",
  "## Course map",
  "",
  "| File | Focus | Pages | Topics and cards | Questions |",
  "| --- | --- | ---: | ---: | ---: |",
  ...units.map(
    (u) =>
      "| " +
      [
        unitName(u.id),
        u.title,
        u.pages,
        u.topics.length,
        questions.filter((q) => q.unit === u.id).length,
      ].join(" | ") +
      " |",
  ),
  "| Total | | " +
    units.reduce((n, u) => n + u.pages, 0) +
    " | " +
    cards.length +
    " | " +
    questions.length +
    " |",
  "",
  "## Practice formats",
  "",
  ...formats.map(
    (f) => "- " + f + " · " + questions.filter((q) => q.kind === f).length,
  ),
  "",
  ...units.flatMap((u) => [
    "## " + unitName(u.id) + " · " + u.title,
    "",
    ...u.topics.map(
      ([p, title, , answer]) =>
        "- **" + title + "** · " + answer + " (" + citation(u.id, p) + ")",
    ),
    "",
    "**Worked application** · " +
      u.example[1] +
      " (" +
      citation(u.id, u.example[0]) +
      ")",
    "",
    ...u.rules.map(([p, text]) => "- " + text + " (" + citation(u.id, p) + ")"),
    "",
    "**Common trap** · " + u.trap[1] + " (" + citation(u.id, u.trap[0]) + ")",
    "",
  ]),
  "## Source handling",
  "",
  "The nine lecture files have 321 PDF pages. Every page was rendered, text-extracted and processed with Windows OCR. Later decks contain placed slides above typeset speaker notes. A printed slide number can repeat on pages that continue the notes. The app uses physical PDF pages. All 321 previews were verified locally. Public citations work with a student’s own copy of the PDF.",
  "",
  "OCR can confuse subscripts, superscripts, table columns and arrows. Use the cited slide for exact notation. Numerical review included the clock examples in Lecture 3 pp. 26–28, the mapping sequence in Lecture 4 pp. 16–20, the branch and subtraction conventions in Lectures 5–6 pp. 12 and 21–25, the addressing relation in Lecture 7 p. 12, the Hamming example in Lecture 8 pp. 25–33 and the frequency units in Lecture 11 p. 18.",
  "",
  "The three reference PDFs were processed separately for context. Basic Computer Architecture has 788 pages, Computer Organization and Design (3rd) Edition has 689, and The Architecture of Computer Hardware, Systems Software, Networking An Information Technology Approach has 699. Text and previews were extracted across all 2,176 pages. Secondary review was selective. No question depends on material unique to these books. No textbook pages are bundled.",
  "",
];
writeFileSync("SYLLABUS.md", report.join("\n"));
