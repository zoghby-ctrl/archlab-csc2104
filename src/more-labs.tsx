import { useText } from "@/src/locale";
import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Source } from "./context";

const code = [
  { op: "ADD", dest: 3, left: 1, right: 2 },
  { op: "SUB", dest: 4, left: 3, right: 5 },
  { op: "MUL", dest: 3, left: 6, right: 7 },
  { op: "DIV", dest: 8, left: 3, right: 9 },
];
export function renames(n: number) {
  const map = Array.from({ length: 10 }, (_, i) => i);
  const rows = code.slice(0, n).map(({ op, dest, left, right }, i) => {
    const result = {
      op,
      dest,
      old: map[dest],
      next: 10 + i,
      left: map[left],
      right: map[right],
    };
    map[dest] = result.next;
    return result;
  });
  return { map, rows };
}
export function Registers() {
  const tr = useText();
  const [n, set] = useState(0);
  const { map, rows } = renames(n);
  const notes = [
    "Each architectural name initially maps to the matching physical number. Predict which tag will hold the first r3 result.",
    "ADD allocates P10. The next instruction must read P10 to consume the sum.",
    "SUB captures P10 as a source and P11 as its destination. This true dependency survives renaming.",
    "MUL gets P12 for the new r3. SUB still uses P10, which removes the WAR and WAW name conflicts.",
    "DIV uses the latest r3 tag, P12. The pairs ADD → SUB and MUL → DIV can overlap when resources permit.",
  ];
  return (
    <>
      <Source id={4} p="16-21" />
      <h2>{tr("Track a register alias table")}</h2>
      <p>
        {tr(
          "Read both source tags before assigning a new destination. Step through the lecture sequence and watch what happens when r3 is written twice.",
        )}
      </p>
      <table className="mono">
        <thead>
          <tr>
            <th>{tr("Program order")}</th>
            <th>{tr("Physical registers")}</th>
          </tr>
        </thead>
        <tbody>
          {code.map(({ op, dest, left, right }, i) => (
            <tr key={op} className={i === n - 1 ? "selected" : ""}>
              <td>
                {op} {tr("r")}
                {dest}
                {tr(", r")}
                {left}
                {tr(", r")}
                {right}
              </td>
              <td>
                {tr(
                  rows[i]
                    ? op +
                        " P" +
                        rows[i].next +
                        ", P" +
                        rows[i].left +
                        ", P" +
                        rows[i].right
                    : "—",
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="alias">
        {[3, 4, 8].map((r) => (
          <div key={r} className={rows[n - 1]?.dest === r ? "selected" : ""}>
            {tr("r")}
            {r}
            {tr("→ P")}
            {map[r]}
          </div>
        ))}
      </div>
      <div className="formula" aria-live="polite">
        {notes[n]}
      </div>
      <div className="row wrap">
        <button
          className="secondary"
          aria-label={tr("Previous instruction")}
          disabled={!n}
          onClick={() => set(n - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="primary"
          disabled={n === 4}
          onClick={() => set(n + 1)}
        >
          {tr("Rename next")} <ChevronRight size={16} />
        </button>
        <button className="secondary" onClick={() => set(0)}>
          <RotateCcw size={15} />
          {tr("Reset")}
        </button>
      </div>
    </>
  );
}
export function cacheTrace(sequence: number[], width: number) {
  const resident = new Set<number>();
  const reads = sequence.map((word) => {
    const start = Math.floor(word / width) * width;
    const hit = resident.has(start);
    resident.add(start);
    return { word, hit, start };
  });
  return { reads, resident, hits: reads.filter((r) => r.hit).length };
}
export function Cache() {
  const tr = useText();
  const [width, set] = useState(4),
    [seq, change] = useState<number[]>([]);
  const { resident, hits, reads } = cacheTrace(seq, width),
    last = reads[reads.length - 1];
  return (
    <>
      <Source id={7} p="25-28" />
      <h2>{tr("Predict a cache hit")}</h2>
      <p>
        {tr(
          "Start with an empty cache. Request words 8, 9 and 8, then try a different block size. This model has room for every block shown, so nothing is evicted.",
        )}
      </p>
      <label>
        {tr("Words per block")}
        <select
          value={width}
          onChange={(e) => {
            set(Number(e.target.value));
            change([]);
          }}
        >
          {[1, 2, 4, 8].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <b>{tr("Main memory · select a word to read")}</b>
      <div className="wordgrid">
        {Array.from({ length: 16 / width }, (_, i) => (
          <div key={i} className={resident.has(i * width) ? "incache" : ""}>
            {Array.from({ length: width }, (_, k) => i * width + k).map((w) => (
              <button
                key={w}
                aria-label={"Read word " + w}
                className={w === last?.word ? "chosen" : ""}
                onClick={() => change([...seq, w])}
              >
                {w}
              </button>
            ))}
          </div>
        ))}
      </div>
      <small>
        {tr("Blue groups are in cache. The selected word is solid blue.")}
      </small>
      <div className="formula" aria-live="polite">
        {tr(
          !last
            ? "Select an address to fetch its containing block."
            : last.hit
              ? "Hit. Word " +
                last.word +
                " is already in cache. No lower-level read is needed."
              : "Miss. Load " +
                (width === 1
                  ? "word " + last.start
                  : "words " + last.start + "–" + (last.start + width - 1)) +
                " and deliver word " +
                last.word +
                ".",
        )}
      </div>
      <div className="row spread wrap">
        <strong>
          {hits} {tr(hits === 1 ? "hit" : "hits")} · {seq.length - hits}{" "}
          {tr(seq.length - hits === 1 ? "miss" : "misses")}
        </strong>
        <button className="secondary" onClick={() => change([])}>
          <RotateCcw size={16} />
          {tr("Reset cache")}
        </button>
      </div>
      {seq.length > 0 && (
        <div className="row wrap">
          {reads.slice(-10).map((r, i) => (
            <span key={i}>
              {r.word} <small>{tr(r.hit ? "hit" : "miss")}</small>
            </span>
          ))}
        </div>
      )}
    </>
  );
}
