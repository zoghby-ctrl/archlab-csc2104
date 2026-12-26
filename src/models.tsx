import { useText } from "@/src/locale";
import { citation, type Question } from "@/content";
import { workedCode, bitLayout } from "@/content/hamming";

export function ContrastTable({
  model,
}: {
  model: NonNullable<Question["contrast"]>;
}) {
  const tr = useText();
  return (
    <div className="tablewrap model-table">
      <table>
        <thead>
          <tr>
            <th scope="col">{tr("Point")}</th>
            {model.pair.map((x) => (
              <th scope="col" key={x}>
                {tr(x)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.map(([axis, a, b]) => (
            <tr key={axis}>
              <th scope="row">{tr(axis)}</th>
              <td>{tr(a)}</td>
              <td>{tr(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function HammingSheet() {
  const tr = useText();
  const w = workedCode("00111001", 6);
  return (
    <section className="code-sheet">
      <h3>{tr("Choose the number of checks")}</h3>
      <p>
        <b>{tr("Hamming distance")}</b>{" "}
        {tr(
          "counts the positions where two words differ. For example, 10010101 ⊕ 10011001 gives 00001100. Two ones mean a distance of 2.",
        )}{" "}
        <small>{citation(8, 24)}</small>
      </p>
      <p>
        {tr("For M data bits, choose the smallest K satisfying")}{" "}
        <b>{tr("2ᴷ ≥ M + K + 1")}</b>
        {tr(
          ". Each data bit and each check bit could be wrong. One more outcome is needed for no detected error. The stored length is M + K, and overhead is K ÷ M × 100%.",
        )}{" "}
        <small>{citation(8, "25-28")}</small>
      </p>
      <p>
        {tr(
          "For 8 data bits, K = 3 fails because 8 &lt; 12. K = 4 works because 16 ≥ 13. That gives 12 stored bits and 50% overhead for single-error correction.",
        )}{" "}
        <small>{citation(8, "26-28")}</small>
      </p>
      <h3>
        {tr("Encode")} {w.data} {tr("using even parity")}
      </h3>
      <p>
        {tr(
          "Count from the right, starting at 1. Reserve powers of two for checks, then fill the remaining places with D1 to D8. A check covers a data position when the corresponding bit of the position number is 1.",
        )}{" "}
        <small>{citation(8, "29-31")}</small>
      </p>
      <div className="tablewrap">
        <table className="position-table">
          <thead>
            <tr>
              <th scope="col">{tr("Position")}</th>
              {bitLayout.map(([i]) => (
                <th scope="col" key={i}>
                  {i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{tr("Role")}</th>
              {bitLayout.map(([i, label]) => (
                <td key={i}>{label}</td>
              ))}
            </tr>
            {[
              ["Encoded", w.clean],
              ["Received", w.word],
            ].map(([name, bits]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {bits.split("").map((bit, i) => (
                  <td
                    key={i}
                    className={12 - i === w.error ? "changed-bit" : ""}
                  >
                    {bit}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {tr("Data bits set to 1 occupy positions")} {w.ones.join(", ")}
        {tr(". XOR these position numbers to get 7, or")} <b>{w.checks}</b>{" "}
        {tr("in C8 C4 C2 C1 order. Insert those checks to form")}{" "}
        <b>{w.clean}</b>. <small>{citation(8, "29-31")}</small>
      </p>
      <h3>
        {tr("Locate the error in")} {w.word}
      </h3>
      <p>
        {tr(
          "Read the received checks from positions 8, 4, 2 and 1. Recompute each check using only the received data bits in its group.",
        )}{" "}
        <small>{citation(8, "31-33")}</small>
      </p>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              {[
                "Check",
                "Data positions",
                "Received data XOR",
                "Recomputed",
                "Stored",
              ].map((x) => (
                <th key={x} scope="col">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {w.rows.map((r) => (
              <tr key={r.check}>
                <th scope="row">
                  {tr("C")}
                  {r.check}
                </th>
                <td>{r.places.join(", ")}</td>
                <td>{r.values.join(" ⊕ ")}</td>
                <td>{r.result}</td>
                <td>{r.stored}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <b>
          {tr("Syndrome =")} {w.stored} ⊕ {w.recomputed} = {w.syndrome}.
        </b>{" "}
        {tr("This is position")} {w.error}
        {tr(", which holds")} {w.label}
        {tr(". Flip that bit to get")} {w.clean}
        {tr(". Remove positions 8, 4, 2 and 1 to recover")} <b>{w.data}</b>.{" "}
        <small>{citation(8, "31-33")}</small>
      </p>
      <p>
        <b>{tr("Check your assumptions.")}</b>{" "}
        {tr(
          "This correction method assumes at most one error. Under that assumption, 0000 means no error was detected. Keep leading zeros, and distinguish a position number from a data-bit label.",
        )}{" "}
        <small>{citation(8, "25-33")}</small>
      </p>
    </section>
  );
}
export function EccFlow() {
  return (
    <figure className="ecc" dir="ltr" lang="en">
      <div>
        <b>Write</b>
        <span>M data bits</span>→<span>f → K checks</span>→
        <strong>Memory · M + K</strong>
      </div>
      <div>
        <b>Read</b>
        <span>M data bits → f</span>→<span>New checks ⊕ stored checks</span>
      </div>
      <div>
        <b>Compare</b>
        <span>Syndrome + data</span>→<span>Corrector</span>→
        <strong>Data out</strong>
      </div>
      <div>
        <b>Alert</b>
        <span>Detected but uncorrectable</span>→<strong>Error signal</strong>
      </div>
    </figure>
  );
}
export function Drawing({ figure }: { figure: string }) {
  const rows = figure.split(";");
  return (
    <figure className="drawing" dir="ltr" lang="en">
      {figure === "@venn" ? (
        <svg
          viewBox="0 0 315 246"
          role="img"
          aria-label="Three parity circles. C1, C2 and C4 sit alone. D1 is in A and B, D2 in A and C, D3 in B and C, D4 in all three."
        >
          {[
            [112, 88],
            [202, 88],
            [157, 164],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="74"
              stroke="var(--blue)"
              strokeWidth={2}
              fill="var(--blue)"
              fillOpacity=".065"
            />
          ))}
          {[
            [48, 30, "A"],
            [267, 30, "B"],
            [241, 218, "C"],
            [84, 80, "C1"],
            [230, 80, "C2"],
            [157, 191, "C4"],
            [157, 73, "D1"],
            [109, 138, "D2"],
            [205, 138, "D3"],
            [157, 118, "D4"],
          ].map(([x, y, text]) => (
            <text
              key={text}
              x={x}
              y={y}
              textAnchor="middle"
              fill="currentColor"
              fontWeight={700}
            >
              {text}
            </text>
          ))}
        </svg>
      ) : figure.startsWith("#") ? (
        <pre>{figure.slice(1).replaceAll(";", "\n")}</pre>
      ) : (
        rows.map((r, i) => (
          <div className="draw-row" key={i}>
            {r
              .split(/ ([→←↔]) /)
              .map((node, j) =>
                j % 2 ? <b key={j}>{node}</b> : <span key={j}>{node}</span>,
              )}
          </div>
        ))
      )}
    </figure>
  );
}
