import { citation, type Question } from "@/content";
import { workedCode, bitLayout } from "@/content/hamming";

export function ContrastTable({
  model,
}: {
  model: NonNullable<Question["contrast"]>;
}) {
  return (
    <div className="tablewrap model-table">
      <table>
        <thead>
          <tr>
            <th scope="col">Point</th>
            {model.pair.map((x) => (
              <th scope="col" key={x}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.map(([axis, a, b]) => (
            <tr key={axis}>
              <th scope="row">{axis}</th>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function HammingSheet() {
  const w = workedCode("00111001", 6);
  return (
    <section className="code-sheet">
      <h3>Choose the number of checks</h3>
      <p>
        <b>Hamming distance</b> counts the positions where two words differ. For
        example, 10010101 ⊕ 10011001 gives 00001100. Two ones mean a distance of
        2. <small>{citation(8, 24)}</small>
      </p>
      <p>
        For M data bits, choose the smallest K satisfying <b>2ᴷ ≥ M + K + 1</b>.
        Each data bit and each check bit could be wrong. One more outcome is
        needed for no detected error. The stored length is M + K, and overhead
        is K ÷ M × 100%. <small>{citation(8, "25-28")}</small>
      </p>
      <p>
        For 8 data bits, K = 3 fails because 8 &lt; 12. K = 4 works because 16 ≥
        13. That gives 12 stored bits and 50% overhead for single-error
        correction. <small>{citation(8, "26-28")}</small>
      </p>
      <h3>Encode {w.data} using even parity</h3>
      <p>
        Count from the right, starting at 1. Reserve powers of two for checks,
        then fill the remaining places with D1 to D8. A check covers a data
        position when the corresponding bit of the position number is 1.{" "}
        <small>{citation(8, "29-31")}</small>
      </p>
      <div className="tablewrap">
        <table className="position-table">
          <thead>
            <tr>
              <th scope="col">Position</th>
              {bitLayout.map(([i]) => (
                <th scope="col" key={i}>
                  {i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Role</th>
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
        Data bits set to 1 occupy positions {w.ones.join(", ")}. XOR these
        position numbers to get 7, or <b>{w.checks}</b> in C8 C4 C2 C1 order.
        Insert those checks to form <b>{w.clean}</b>.{" "}
        <small>{citation(8, "29-31")}</small>
      </p>
      <h3>Locate the error in {w.word}</h3>
      <p>
        Read the received checks from positions 8, 4, 2 and 1. Recompute each
        check using only the received data bits in its group.{" "}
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
                <th scope="row">C{r.check}</th>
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
          Syndrome = {w.stored} ⊕ {w.recomputed} = {w.syndrome}.
        </b>{" "}
        This is position {w.error}, which holds {w.label}. Flip that bit to get{" "}
        {w.clean}. Remove positions 8, 4, 2 and 1 to recover <b>{w.data}</b>.{" "}
        <small>{citation(8, "31-33")}</small>
      </p>
      <p>
        <b>Check your assumptions.</b> This correction method assumes at most
        one error. Under that assumption, 0000 means no error was detected. Keep
        leading zeros, and distinguish a position number from a data-bit label.{" "}
        <small>{citation(8, "25-33")}</small>
      </p>
    </section>
  );
}
