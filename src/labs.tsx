import { useText } from "@/src/locale";
import { hamming, syndrome } from "@/content/hamming";
export { hamming, syndrome } from "@/content/hamming";
import { Cache, Registers } from "./more-labs";
import { Worksheet } from "./worksheet";
import { useState } from "react";
import { ArrowRight, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { Source, Heading, Flow, More } from "./context";

export const stages = ["IF", "ID", "EX", "MEM", "WB"];
const descriptions = [
  "Fetch the instruction from memory.",
  "Decode and read source registers.",
  "Run the ALU or calculate a data address.",
  "Read or write data memory when required.",
  "Write the register result when required.",
];
export function pipelineCycles(n: number, overlap: boolean) {
  return overlap ? 5 + n - 1 : 5 * n;
}
function Step({
  n,
  max,
  set,
}: {
  n: number;
  max: number;
  set: (x: number) => void;
}) {
  const tr = useText();
  return (
    <div className="row wrap">
      <button
        aria-label={tr("Previous step")}
        className="secondary"
        disabled={n === 1}
        onClick={() => set(n - 1)}
      >
        <ChevronLeft size={17} />
      </button>
      <button
        className="primary"
        disabled={n === max}
        onClick={() => set(n + 1)}
      >
        {tr("Next step")} <ChevronRight size={17} />
      </button>
      <button className="secondary" onClick={() => set(1)}>
        <RotateCcw size={15} />
        {tr("Reset")}
      </button>
    </div>
  );
}
function Pipeline() {
  const tr = useText();
  const [n, set] = useState(3),
    [overlap, mode] = useState(true),
    [cycle, step] = useState(3);
  const total = pipelineCycles(n, overlap);
  const completed = overlap ? Math.max(0, cycle - 4) : Math.floor(cycle / 5);
  return (
    <>
      <Source id={3} p="24-28" />
      <h2>{tr("Follow the pipeline")}</h2>
      <p>
        {tr(
          "Each instruction needs five one-cycle stages. Compare the same stream with and without overlap. Assume no stalls.",
        )}
      </p>
      <div className="row spread wrap">
        <div className="tabs tight">
          <button
            aria-pressed={overlap}
            onClick={() => {
              mode(true);
              step(1);
            }}
          >
            {tr("Pipelined")}
          </button>
          <button
            aria-pressed={!overlap}
            onClick={() => {
              mode(false);
              step(1);
            }}
          >
            {tr("Sequential")}
          </button>
        </div>
        <label>
          {tr("Instructions")}{" "}
          <select
            value={n}
            onChange={(e) => {
              set(+e.target.value);
              step(1);
            }}
          >
            {[2, 3, 4, 5, 6, 7, 8].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
      </div>
      <div
        className="pipeline"
        aria-label={tr("Current pipeline stage by instruction")}
      >
        <b />{" "}
        {stages.map((x) => (
          <b key={x}>{tr(x)}</b>
        ))}
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="pipelineRow">
            <b>
              {tr("I")}
              {i + 1}
            </b>
            {stages.map((x, j) => {
              const at = i * (overlap ? 1 : 5) + j + 1;
              return (
                <span
                  key={x}
                  className={cycle === at ? "live" : cycle > at ? "past" : ""}
                  aria-label={"I" + (i + 1) + " " + x + " cycle " + at}
                >
                  {cycle === at ? x : cycle > at ? "✓" : "·"}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="row spread wrap">
        <b>
          {tr("Cycle")} {cycle} / {total}
        </b>
        <span aria-live="polite">
          {completed} {tr("complete ·")} {((5 * n) / total).toFixed(2)}
          {tr("× speedup")}
        </span>
      </div>
      <input
        type="range"
        aria-label={tr("Cycle")}
        min={1}
        max={total}
        value={cycle}
        onChange={(e) => step(+e.target.value)}
      />
      <Step n={cycle} set={step} max={total} />
      <div className="formula">
        {tr(overlap ? "5 + " + (n - 1) : n + " × 5")} = {total} {tr("cycles.")}{" "}
        {tr(
          overlap
            ? "The first instruction still needs five cycles."
            : "Each instruction waits until the previous one finishes.",
        )}
      </div>
      <div className="legend">
        {stages.map((x, i) => (
          <p key={x}>
            <b>{tr(x)}</b> {tr(descriptions[i])}
          </p>
        ))}
      </div>
    </>
  );
}
function Hamming() {
  const tr = useText();
  const [data, set] = useState("00111001"),
    [flip, toggle] = useState(0);
  const values = hamming(data),
    positions = Array.from({ length: 12 }, (_, i) => 12 - i);
  if (flip) values[flip] ^= 1;
  const s = syndrome(values);
  return (
    <>
      <Source id={8} p="25-33" />
      <h2>{tr("Find a single-bit error")}</h2>
      <p>
        {tr(
          "Build a 12-bit even-parity word from eight data bits. Change the data first, then flip one encoded bit to simulate a transmission error.",
        )}
      </p>
      <b>{tr("Data word · D1 is on the right")}</b>
      <div className="bits data">
        {data.split("").map((v, i) => (
          <button
            key={i}
            aria-label={"D" + (8 - i) + " value " + v}
            onClick={() => {
              set(data.slice(0, i) + (v === "1" ? 0 : 1) + data.slice(i + 1));
              toggle(0);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <b>{tr("Encoded word · positions 1, 2, 4 and 8 hold checks")}</b>
      <div className="bits">
        {positions.map((p) => (
          <button
            key={p}
            aria-label={
              "Flip position " + p + " " + values[p] + " (position, value)"
            }
            aria-pressed={flip === p}
            className={flip === p ? "bad" : (p & (p - 1)) === 0 ? "parity" : ""}
            onClick={() => toggle(flip === p ? 0 : p)}
          >
            <small>{p}</small> <span>{values[p]}</span>
          </button>
        ))}
      </div>
      <div className="callout" aria-live="polite">
        <h3>
          {tr("Syndrome")} {s.toString(2).padStart(4, "0")}
        </h3>
        <p>
          {tr(
            s
              ? "Position " +
                  s +
                  " is wrong. " +
                  ([1, 2, 4, 8].includes(s)
                    ? "This is a check bit. The data is unchanged."
                    : "This is D" +
                      ([3, 5, 6, 7, 9, 10, 11, 12].indexOf(s) + 1) +
                      ". Invert it to recover the data.")
              : "No error detected. Try flipping position 6 to reproduce the lecture example.",
          )}
        </p>
      </div>
      <div className="row wrap">
        <button className="primary" disabled={!flip} onClick={() => toggle(0)}>
          {tr("Correct bit")}
        </button>
        <button
          className="secondary"
          onClick={() => {
            set("00111001");
            toggle(0);
          }}
        >
          {tr("Reset example")}
        </button>
      </div>
      <p>
        {tr(
          "XOR the indices of all positions holding a 1. The check bits cancel the original data contribution. A single flip leaves just its position.",
        )}
      </p>
    </>
  );
}
const transfers = [
  {
    label: "Programmed",
    states: [
      ["CPU", "Issue read", "Request one item from the I/O module."],
      [
        "CPU",
        "Poll status",
        "Check again until the device is ready. Other CPU work must wait.",
      ],
      ["Module", "CPU", "The processor reads one item."],
      ["CPU", "Memory", "Store that item, then repeat for the next one."],
    ],
  },
  {
    label: "Interrupt",
    states: [
      ["CPU", "Issue read", "Request one item from the module."],
      [
        "CPU",
        "Other work",
        "Run other instructions while the device gets ready.",
      ],
      [
        "Module",
        "Interrupt",
        "Signal the CPU, which saves state and invokes a handler.",
      ],
      ["Module", "CPU", "The handler reads the data item."],
      ["CPU", "Memory", "Store the item, restore state and resume."],
    ],
  },
  {
    label: "DMA",
    states: [
      [
        "CPU",
        "DMA setup",
        "Set the direction, device, starting address and number of words.",
      ],
      [
        "Device",
        "DMA controller",
        "The controller manages the data while the CPU can work.",
      ],
      [
        "DMA controller",
        "Memory",
        "Write successive words directly to memory. Bus sharing can pause the CPU briefly.",
      ],
      [
        "DMA controller",
        "CPU interrupt",
        "Notify the CPU once the entire block has arrived.",
      ],
    ],
  },
];
function Transfer() {
  const tr = useText();
  const [mode, select] = useState(2),
    [n, step] = useState(1);
  const { states } = transfers[mode],
    x = states[n - 1];
  return (
    <>
      <Source id={10} p="14-31" />
      <h2>{tr("Read a block from a device")}</h2>
      <p>{tr("Switch methods and trace who waits and who moves the data.")}</p>
      <div className="tabs tight">
        {transfers.map((x, i) => (
          <button
            aria-pressed={mode === i}
            key={i}
            onClick={() => {
              select(i);
              step(1);
            }}
          >
            {tr(x.label)}
          </button>
        ))}
      </div>
      <div className="transfer" key={mode + "-" + n}>
        <b>{tr(x[0])}</b>
        <ArrowRight size={25} />
        <b>{tr(x[1])}</b>
      </div>
      <div aria-live="polite">
        <b>
          {tr("Step")} {n} / {states.length}
        </b>
        <p>{tr(x[2])}</p>
      </div>
      <Step n={n} max={states.length} set={step} />
      <div className="formula">
        {tr("For four words in this model, the CPU copies")}{" "}
        {tr(
          mode === 2
            ? "zero words. It sets up the block and handles completion."
            : "all four words.",
        )}
      </div>
    </>
  );
}
function Address() {
  const tr = useText();
  const [a, set] = useState(20),
    [r, reg] = useState(4),
    [mode, select] = useState(2);
  const memory = (x: number) => (x * 2 + 5) % 100;
  const ea = [null, a, memory(a), null, r, a + r][mode],
    value = ea === null ? (mode === 0 ? a : r) : memory(ea);
  const steps = [
    mode === 3 || mode === 4
      ? "R = " + r
      : mode === 5
        ? a + " + " + r
        : "A = " + a,
    ...(mode === 2 ? ["M[" + a + "] = " + memory(a)] : []),
    ...(ea === null ? [] : ["EA = " + ea, "M[" + ea + "]"]),
    "Value " + value,
  ];
  return (
    <>
      <Source id={5} p="35-41" />
      <h2>{tr("Find the operand")}</h2>
      <p>
        {tr(
          "Change the mode to see when a field supplies a value and when it points to another location. This example uses a small simulated memory.",
        )}
      </p>
      <label>
        {tr("Addressing mode")}
        <select value={mode} onChange={(e) => select(+e.target.value)}>
          {[
            "Immediate",
            "Direct",
            "Indirect",
            "Register",
            "Register indirect",
            "Displacement",
          ].map((x, i) => (
            <option key={x} value={i}>
              {x}
            </option>
          ))}
        </select>
      </label>
      <label>
        {tr("Field A ·")} {a}
        <input
          type="range"
          min={0}
          max={49}
          value={a}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <label>
        {tr("Register contents ·")} {r}
        <input
          type="range"
          min={0}
          max={49}
          value={r}
          onChange={(e) => reg(+e.target.value)}
        />
      </label>
      <Flow items={steps} />
      <div className="formula" aria-live="polite">
        {tr("Operand =")} {value}
        {tr("· Data-memory reads =")} {mode === 2 ? 2 : ea === null ? 0 : 1}
      </div>
      <p>
        {tr(
          "Memory values for this exercise follow M[x] = (2x + 5) mod 100. A program fetch is excluded from the read count.",
        )}
      </p>
    </>
  );
}
export function Labs({
  unit,
  solve = false,
}: {
  unit: number;
  solve?: boolean;
}) {
  const tr = useText();
  const codes = [3, 4, 5, 7, 8, 10];
  const [workbook, show] = useState(solve);
  const [tab, set] = useState(Math.max(0, codes.indexOf(unit)));
  const labs = [Pipeline, Registers, Address, Cache, Hamming, Transfer],
    Lab = labs[tab];
  return (
    <div className="runner">
      <Heading
        title={tr("Interactive diagrams")}
        sub={tr(
          "Supplementary simulations based on the lecture models. Change one variable and predict the result.",
        )}
      />
      <div className="tabs">
        {[
          "Pipeline",
          "Renaming",
          "Addressing",
          "Cache",
          "Hamming code",
          "I/O transfer",
        ].map((x, i) => (
          <button key={x} aria-pressed={tab === i} onClick={() => set(i)}>
            {tr(x)}
          </button>
        ))}
      </div>
      <article className="panel pad stack runner">
        {codes[tab] === 8 && (
          <div className="tabs tight">
            <button aria-pressed={!workbook} onClick={() => show(false)}>
              {tr("Simulator")}
            </button>
            <button aria-pressed={workbook} onClick={() => show(true)}>
              {tr("Worksheet")}
            </button>
          </div>
        )}
        {codes[tab] === 8 && workbook ? <Worksheet /> : <Lab />}
        <More to={"practice/unit/" + codes[tab]}>
          {tr("Practice this lecture")}
        </More>
      </article>
    </div>
  );
}
