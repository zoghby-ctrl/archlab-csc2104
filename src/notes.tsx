import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CircleCheck,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  NotebookPen,
  Printer,
  SquareStack,
} from "lucide-react";
import {
  cards,
  unitName,
  units,
  citation,
  questions,
  questionById,
  cardById,
  type Unit,
  type Question,
} from "@/content";
import {
  useStudy,
  Action,
  Heading,
  Save,
  Source,
  Flow,
  ProgressBar,
  CheckBox,
  More,
} from "./context";
import { toggled, metrics, priorities, locationFor } from "./study";
import { studyTopic } from "./rewards";
import { isHamming } from "@/content/priorities";
import { ContrastTable, HammingSheet } from "./models";

export function Comparison({ u }: { u: Unit }) {
  const [, head, ...rows] = u.table;
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {head.map((x, i) => (
              <th key={i}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => (
                <td key={j}>{x}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {u.tableNote && <small>{u.tableNote}</small>}
    </div>
  );
}
function Summary({ u }: { u: Unit }) {
  return (
    <div className="stack">
      <p>{u.recap[1]}</p>
      <Source id={u.id} p={u.recap[0]} />
      <h3>Reference sheet</h3>
      {u.rules.map(([p, r]) => (
        <div key={r} className="formula">
          {r}
          <Source id={u.id} p={p} />
        </div>
      ))}
      <div className="callout">
        <strong>
          <Lightbulb size={18} />
          Watch for this
        </strong>
        <p>{u.trap[1]}</p>
        <Source id={u.id} p={u.trap[0]} />
      </div>
    </div>
  );
}
export function Lesson({ u, index }: { u: Unit; index: number }) {
  const { s, update, go } = useStudy();
  const [tab, setTab] = useState("Topics");
  const list = cards.filter((c) => c.unit === u.id),
    m = metrics(s, u.id);
  const t = list[index] ?? list[0],
    read = s.read.includes(t.id);
  const position = units.indexOf(u);
  useEffect(() => {
    update((v) => (v.last === t.id ? v : { ...v, last: t.id }));
  }, [update, t.id]);
  function change(i: number) {
    go("lectures/" + u.id + "/" + i);
  }
  function mark(next = false) {
    update((v) => {
      const read =
        next && v.read.includes(t.id) ? v.read : toggled(v.read, t.id);
      const changed = { ...v, read };
      return read.includes(t.id)
        ? studyTopic(changed, t.id, Date.now())
        : changed;
    }, true);
    if (next) {
      if (index < list.length - 1) change(index + 1);
      else {
        setTab("Summary");
        window.scrollTo(0, 0);
      }
    }
  }
  return (
    <>
      <Action className="textlink back" to="lectures">
        <ArrowLeft size={15} />
        All lectures
      </Action>
      <Heading
        title={u.title}
        sub={
          unitName(u.id) +
          "  ·  " +
          u.pages +
          " PDF pages  ·  " +
          m.read +
          " of " +
          m.total +
          " topics read"
        }
      >
        <div className="row wrap">
          <Action to={"flashcards/" + u.id} className="secondary">
            <SquareStack size={16} />
            Cards
          </Action>
          <Action to={"practice/unit/" + u.id}>
            <NotebookPen size={16} />
            Practice
          </Action>
        </div>
      </Heading>
      <div className="tabs">
        {["Topics", "Comparison", "Worked example", "Summary"].map((label) => (
          <button
            key={label}
            aria-pressed={label === tab}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="lesson">
        <div className="panel outline">
          <b>Lecture outline</b>
          <ProgressBar value={m.progress} label="Topics read" />
          {list.map((c, i) => (
            <button
              key={c.id}
              className={tab === "Topics" && t === c ? "selected" : ""}
              onClick={() => {
                setTab("Topics");
                change(i);
              }}
            >
              {s.read.includes(c.id) ? (
                <CircleCheck size={17} className="tick" />
              ) : (
                <span>{i + 1}</span>
              )}
              {c.title}
            </button>
          ))}
        </div>
        <select
          className="mobileoutline"
          aria-label="Lecture topic"
          value={tab === "Topics" ? t.index : ""}
          onChange={(e) => {
            setTab("Topics");
            change(+e.target.value);
          }}
        >
          <option disabled value="">
            Choose topic
          </option>
          {list.map((c, i) => (
            <option value={i} key={i}>
              {i + 1}. {c.title}
              {s.read.includes(c.id) ? " ✓" : ""}
            </option>
          ))}
        </select>
        <article className="panel article stack" key={tab}>
          {tab === "Topics" ? (
            <>
              <div className="row spread">
                <Source id={u.id} p={t.p} />
                <Save id={t.id} />
              </div>
              <h2>{t.front}</h2>
              <p className="lead">{t.back}</p>
              <p>{t.detail}</p>
              <div className="flowbox">
                <div className="row spread">
                  <b>Lecture diagram</b>
                  <Source id={u.id} p={u.flow[0]} />
                </div>
                <Flow items={u.flow.slice(1) as string[]} />
              </div>
              <div className="row spread wrap">
                <More to={"flashcards/" + u.id}>Review with flashcards</More>
                {[3, 4, 5, 7, 8, 10].includes(u.id) && (
                  <More to={"lab/" + u.id}>Try the simulation</More>
                )}
              </div>
              <div className="row spread wrap">
                <button
                  className="textlink"
                  onClick={() => mark()}
                  aria-pressed={read}
                >
                  <CheckBox active={read} />
                  {read ? "Marked as read" : "Mark as read"}
                </button>
                <div className="row">
                  <button
                    className="secondary"
                    aria-label="Previous topic"
                    disabled={!index}
                    onClick={() => change(index - 1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button className="primary" onClick={() => mark(true)}>
                    {index === list.length - 1
                      ? "Finish & review"
                      : read
                        ? "Next topic"
                        : "Read & next"}
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : tab === "Comparison" ? (
            <>
              <Source id={u.id} p={u.table[0]} />
              <h2>{u.title}</h2>
              <Comparison u={u} />
              <button
                className="textlink"
                onClick={() => setTab("Worked example")}
              >
                Worked example <ArrowRight size={16} />
              </button>
            </>
          ) : tab === "Worked example" ? (
            <>
              <Source id={u.id} p={u.example[0]} />
              <small>Supplementary walkthrough</small>
              <h2>{u.example[1]}</h2>
              <ol>
                {u.example.slice(2).map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ol>
              <button className="textlink" onClick={() => setTab("Summary")}>
                Exam summary <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <h2>Exam summary</h2>
              <Summary u={u} />
              {units[position + 1] && (
                <More to={locationFor(s, units[position + 1].id)}>
                  Next lecture
                </More>
              )}
            </>
          )}
        </article>
      </div>
      <p className="fine">
        Notes paraphrase the lectures. Diagrams, walkthroughs and study tips are
        teaching aids. Select a citation to find the matching page in the
        lecture PDF. Page numbers include covers and notes.
      </p>
    </>
  );
}
export function FinalNight() {
  const { s, now, update } = useStudy(),
    order = priorities(s, now);
  const [tab, setTab] = useState("Checklist");
  const count = units.filter((u) => s.checked.includes(String(u.id))).length;
  return (
    <>
      <Heading
        title="Final-night review"
        sub="Start with missed questions and difficult cards, then fill gaps in your reading."
      >
        <Action className="secondary" to="pack">
          <Printer size={18} />
          Revision pack
        </Action>
      </Heading>
      <div className="tabs">
        {["Checklist", "Reference sheet", "Common traps"].map((x) => (
          <button key={x} aria-pressed={tab === x} onClick={() => setTab(x)}>
            {x}
          </button>
        ))}
      </div>
      {tab === "Checklist" ? (
        <>
          <div className="row reviewprogress">
            <ProgressBar
              value={(100 * count) / units.length}
              label="Checklist"
            />
            <b>
              {count} of {units.length} reviewed
            </b>
          </div>
          <div className="stack">
            {order
              .sort(
                (a, b) =>
                  Number(s.checked.includes(String(a.u.id))) -
                  Number(s.checked.includes(String(b.u.id))),
              )
              .map(({ u, reason, missed, hard, due }) => {
                const id = String(u.id),
                  active = s.checked.includes(id);
                return (
                  <article key={id} className="panel pad checklist">
                    <button
                      aria-label={"Review " + u.title}
                      aria-pressed={active}
                      className="checkbutton"
                      onClick={() =>
                        update((v) => ({
                          ...v,
                          checked: toggled(v.checked, id),
                        }))
                      }
                    >
                      <CheckBox active={active} />
                    </button>
                    <div className="stack smallgap grow">
                      <small>
                        {unitName(u.id)} · {active ? "Reviewed" : reason}
                      </small>
                      <h3>{u.title}</h3>
                      <p>{u.recap[1]}</p>
                      <div className="row spread wrap">
                        <Source id={u.id} p={u.recap[0]} />
                        <More
                          to={
                            missed
                              ? "practice/missed/" + id
                              : hard || due
                                ? "flashcards/" +
                                  id +
                                  (hard ? "/difficult" : "")
                                : locationFor(s, u.id)
                          }
                        >
                          {missed
                            ? "Retry mistakes"
                            : hard || due
                              ? "Study cards"
                              : "Read notes"}
                        </More>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        </>
      ) : (
        <div className="stack">
          {units.map((u) => (
            <div key={u.id} className="panel pad stack smallgap">
              <h3>{u.title}</h3>
              {(tab === "Common traps" ? [u.trap] : u.rules).map(
                ([p, text]) => (
                  <div key={text} className="formula">
                    {text}
                    <Source id={u.id} p={p} />
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
export function Results({ ids }: { ids: string[] }) {
  return (
    <div className="results">
      {ids.map((id) => {
        const c = cardById(id),
          q = questionById(id);
        if (!c && !q) return null;
        return (
          <div className="panel row result" key={id}>
            <Action
              className="grow"
              to={
                c
                  ? "lectures/" + c.unit + "/" + c.index
                  : "practice/question/" + q.id
              }
            >
              <small>
                {citation((c || q).unit, (c || q).p)} · {c ? "Topic" : q.kind}
              </small>
              <strong>{c ? c.title : q.text}</strong>
            </Action>
            <Save id={id} />
          </div>
        );
      })}
    </div>
  );
}
export function Bookmarks() {
  const { s } = useStudy();
  return (
    <>
      <Heading
        title="Saved for later"
        sub="Return to a topic or try a saved question again."
      />
      {s.saved.length ? (
        <>
          {s.saved.some((id) => !!questionById(id)) && (
            <div className="row wrap bottom">
              <Action to="practice/saved" className="secondary">
                <NotebookPen size={17} />
                Practice saved questions
              </Action>
            </div>
          )}
          <Results ids={s.saved.slice().reverse()} />
        </>
      ) : (
        <div className="panel empty">
          <Bookmark size={34} />
          <h3>No bookmarks yet</h3>
          <p>
            Use the bookmark on a topic, flashcard or question to save it here.
          </p>
          <Action to="lectures">
            <BookOpen size={18} />
            Browse lectures
          </Action>
        </div>
      )}
    </>
  );
}
function printOptions(q: Question) {
  const options = [...(q.options ?? [])];
  return q.kind === "True or false" ? options : options.sort();
}
function PrintQuestion({ q }: { q: Question }) {
  return (
    <div className="printq">
      <b>{q.text}</b> <small>{citation(q.unit, q.p)}</small>
      {q.diagram && <p>{q.diagram.join(" → ")}</p>}
      {q.options && (
        <p>
          {printOptions(q)
            .map((x, i) => String.fromCharCode(65 + i) + ".\u00a0" + x)
            .join("     ")}
        </p>
      )}
    </div>
  );
}
export function Pack({ start = "" }: { start?: string }) {
  const [set, select] = useState(
    ["full", "written", "hamming", "mcq"].includes(start) ? start : "core",
  );
  const full = set !== "core";
  const written = questions.filter(
    (q) => q.kind === "Comparison" || q.kind === "Essay",
  );
  const coding = questions.filter(isHamming);
  const choices = questions.filter((q) => q.kind === "Multiple choice");
  const qs =
    set === "mcq"
      ? choices
      : set === "written"
        ? written
        : set === "hamming"
          ? coding
          : full
            ? questions
            : units.flatMap((u) => {
                const pool = questions.filter((q) => q.unit === u.id);
                return [
                  pool.find((q) => q.kind === "Diagram")!,
                  pool.find(
                    (q) => q.kind === "Calculation" || q.kind === "Trace",
                  )!,
                  pool.find((q) => q.kind === "Comparison")!,
                ];
              });
  return (
    <>
      <div className="noprint">
        <Heading
          title="Printable revision pack"
          sub="Choose a question set, then print or save as PDF. The answer key starts on a separate page."
        >
          <button className="primary" onClick={() => window.print()}>
            <Printer size={17} />
            Print / Save PDF
          </button>
        </Heading>
        <div className="tabs">
          <button aria-pressed={!full} onClick={() => select("core")}>
            Core · 27 questions
          </button>
          <button
            aria-pressed={set === "written"}
            onClick={() => select("written")}
          >
            Comparisons & essays · {written.length}
          </button>
          <button
            aria-pressed={set === "hamming"}
            onClick={() => select("hamming")}
          >
            Hamming · {coding.length}
          </button>
          <button aria-pressed={set === "mcq"} onClick={() => select("mcq")}>
            MCQs · {choices.length}
          </button>
          <button aria-pressed={set === "full"} onClick={() => select("full")}>
            Full · {questions.length} questions
          </button>
        </div>
      </div>
      <div className="paper panel">
        <h2>
          {set === "mcq"
            ? "Multiple-choice practice"
            : set === "written"
              ? "Comparisons and essays"
              : set === "hamming"
                ? "Hamming code"
                : "Computer Architecture"}
        </h2>
        <p>
          ECU · CSC2104 ·{" "}
          {set === "mcq"
            ? "Choose one answer for each question. Check the key after finishing."
            : "Revision notes and original practice exercises"}
        </p>
        {set === "mcq" ? null : set === "hamming" ? (
          <HammingSheet />
        ) : (
          units.map((u) => (
            <section key={u.id}>
              <h3>
                {unitName(u.id)} · {u.title}
              </h3>
              {u.topics.map(([p, t, , a]) => (
                <p key={t}>
                  <b>{t}. </b>
                  {a} <small>{citation(u.id, p)}</small>
                </p>
              ))}
              <Comparison u={u} />
              <small>{citation(u.id, u.table[0])}</small>
              {u.rules.map(([p, text]) => (
                <p key={text}>
                  <b>{text}</b> <small>{citation(u.id, p)}</small>
                </p>
              ))}
              <p>
                Study tip · {u.trap[1]}{" "}
                <small>{citation(u.id, u.trap[0])}</small>
              </p>
              <div className="pack-example">
                <p>
                  <b>Worked application · {u.example[1]}</b>{" "}
                  <small>{citation(u.id, u.example[0])}</small>
                </p>
                <p>{u.example.slice(2).join(" ")}</p>
              </div>
            </section>
          ))
        )}
        <h2 className={set === "mcq" ? "" : "pagebreak"}>Practice questions</h2>
        <ol className={full ? "fullquestions" : "corequestions"}>
          {qs.map((q) => (
            <li key={q.id}>
              <PrintQuestion q={q} />
            </li>
          ))}
        </ol>
        <h2 className="pagebreak">Answer key</h2>
        <ol
          className={
            set === "mcq" ? "fullkey mcq-key" : full ? "fullkey" : "corekey"
          }
        >
          {qs.map((q) => (
            <li key={q.id}>
              {q.contrast && (set === "written" || set === "hamming") ? (
                <>
                  <b>{q.contrast.pair.join(" and ")}</b>
                  <ContrastTable model={q.contrast} />
                </>
              ) : q.kind === "Essay" ? (
                <>
                  <span>{q.answer} </span>
                  {set === "written" && (
                    <p>
                      <b>Check your response</b> · {q.criteria?.join(" · ")}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <b>
                    {q.options && (
                      <span className="option-key">
                        {String.fromCharCode(
                          65 + printOptions(q).indexOf(q.answer),
                        )}
                        .{" "}
                      </span>
                    )}
                    {q.answer}
                  </b>
                  {q.answer.endsWith(".") ? " " : " · "}
                </>
              )}
              {q.why} <small>{citation(q.unit, q.p)}</small>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
