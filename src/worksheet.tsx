import { useText } from "@/src/locale";
import { useState, Fragment } from "react";
import { ArrowRight, Shuffle } from "lucide-react";
import { workedCode } from "@/content/hamming";
import { normalizeDigits } from "./study";
import { Action, Source } from "./context";

export function Worksheet() {
  const tr = useText();
  const [mode, setMode] = useState<"decode" | "encode">("decode");
  const [exercise, setExercise] = useState({ data: "00111001", flip: 6 });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [checked, mark] = useState(false);
  const decode = mode === "decode";
  const w = workedCode(exercise.data, decode ? exercise.flip : 0);
  const prompts = decode
    ? [
        ["Stored C8 C4 C2 C1", w.stored],
        ["Recomputed C8 C4 C2 C1", w.recomputed],
        ["Syndrome", w.syndrome],
        ["Error position (0 if none)", String(w.error)],
        ["Corrected word", w.clean],
        ["Recovered data", w.data],
      ]
    : [
        ["Check bits C8 C4 C2 C1", w.checks],
        ["Encoded word", w.clean],
      ];
  const input = (k: string) =>
    normalizeDigits(fields[k] ?? "").replace(/\s/g, "");
  const right = prompts.filter(([k, a]) => input(k) === a).length;
  function reset() {
    mark(false);
    setFields({});
  }
  function fresh() {
    const data =
      (parseInt(exercise.data, 2) + 1 + Math.floor(Math.random() * 255)) % 256;
    setExercise({
      data: data.toString(2).padStart(8, "0"),
      flip: Math.floor(Math.random() * 13),
    });
    reset();
  }
  return (
    <div className="stack hamming-work">
      <Source id={8} p="29-33" />
      <h2>{tr("Hamming worksheet")}</h2>
      <div className="row wrap">
        {(["decode", "encode"] as const).map((m, i) => (
          <button
            className={mode === m ? "primary" : "secondary"}
            key={m}
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              reset();
            }}
          >
            {tr(i ? "Encode" : "Detect & correct")}
          </button>
        ))}
      </div>
      <div className="step-code stack smallgap">
        <b>
          {tr(decode ? "Received word · positions 12 to 1" : "Data · D8 to D1")}
        </b>
        <div className="code-case">{decode ? w.word : w.data}</div>
        <p>
          {tr("Use even parity with D1 at the right of the data.")}{" "}
          {tr(
            decode
              ? "Assume at most one error. Enter the position in decimal."
              : "Write the stored word from position 12 to 1.",
          )}{" "}
          {tr("Keep leading zeros in binary fields.")}
        </p>
      </div>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          mark(true);
        }}
      >
        <div className="word-entry">
          {prompts.map(([label, answer]) => (
            <label key={label}>
              {tr(label)}
              <input
                type="text"
                autoComplete="off"
                inputMode="numeric"
                placeholder={tr(
                  label.startsWith("Error")
                    ? "0 to 12"
                    : answer.length + " bits",
                )}
                maxLength={25}
                value={fields[label] ?? ""}
                onChange={(e) => {
                  mark(false);
                  setFields({ ...fields, [label]: e.target.value });
                }}
              />
              {checked && (
                <span
                  style={{
                    color:
                      input(label) === answer ? "var(--good)" : "var(--bad)",
                  }}
                >
                  {tr(
                    input(label) === answer ? "Correct" : "Expected " + answer,
                  )}
                </span>
              )}
            </label>
          ))}
        </div>
        <div className="row wrap">
          <button className="primary" type="submit">
            {tr(
              prompts.some(([k]) => input(k))
                ? "Check my work"
                : "Show solution",
            )}
          </button>
          <button className="secondary" type="button" onClick={fresh}>
            <Shuffle size={17} />
            {tr("New word")}
          </button>
          <button
            className="textlink"
            type="button"
            onClick={() => {
              setExercise({ data: "00111001", flip: 6 });
              reset();
            }}
          >
            {tr("Lecture example")}
          </button>
        </div>
      </form>
      {checked && (
        <div className="stack">
          <h3 role="status">
            {right} {tr("of")} {prompts.length} {tr("steps correct")}
          </h3>
          <p>
            {tr(
              "Reserve positions 1, 2, 4 and 8. For each check, XOR the data at the listed positions. A data position belongs to a group when its binary index includes that check’s bit.",
            )}
          </p>
          <div className="parity-grid">
            <b>{tr("Check")}</b>
            <b>{tr("Positions")}</b>
            <b>{tr("Data XOR")}</b>
            <b>{tr("Result")}</b>
            {w.rows.map((row) => (
              <Fragment key={row.check}>
                <span>
                  {tr("C")}
                  {row.check}
                </span>
                <span>{row.places.join(", ")}</span>
                <span>{row.values.join(" ⊕ ")}</span>
                <span>{row.result}</span>
              </Fragment>
            ))}
          </div>
          {decode ? (
            <p>
              {tr("Received checks")} {w.stored}
              {tr("⊕ recomputed checks")} {w.recomputed} = <b>{w.syndrome}</b>.{" "}
              {tr(
                w.error
                  ? "Flip position " + w.error + " (" + w.label + ")."
                  : "No error detected. Leave the word unchanged.",
              )}{" "}
              {tr("The corrected block is")} <b>{w.clean}</b>
              {tr(". Removing the checks leaves")} <b>{w.data}</b>.
            </p>
          ) : (
            <p>
              {tr("Insert")} <b>{w.checks}</b>{" "}
              {tr(
                "at positions 8, 4, 2 and 1 respectively. Fill the remaining positions with data to get",
              )}{" "}
              <b>{w.clean}</b>.
            </p>
          )}
          <button className="secondary" onClick={reset}>
            {tr("Try this word again")}
          </button>
        </div>
      )}
      <small>
        {tr(
          "This worksheet is for extra practice. Use the question bank to earn XP and track mastery.",
        )}
      </small>
      <Action to="practice/hamming" className="textlink">
        {tr("Hamming questions")} <ArrowRight size={16} />
      </Action>
    </div>
  );
}
