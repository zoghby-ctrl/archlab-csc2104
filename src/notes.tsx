import { useText } from "@/src/locale";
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
  review,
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
  ProgressBar,
  CheckBox,
  More,
} from "./context";
import { toggled, metrics, priorities, locationFor } from "./study";
import { studyTopic } from "./rewards";
import { isHamming } from "@/content/priorities";
import { ContrastTable, HammingSheet, EccFlow, Drawing } from "./models";
import { drawings } from "@/content/drawings";
import { topicAids } from "@/content/topics";

export function Comparison({ u }: { u: Unit }) {
  const tr = useText();
  const [, head, ...rows] = u.table;
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {head.map((x, i) => (
              <th key={i}>{tr(x)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => (
                <td key={j}>{tr(x)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {u.tableNote && <small>{tr(u.tableNote)}</small>}
    </div>
  );
}
function Summary({ u }: { u: Unit }) {
  const tr = useText();
  return (
    <div className="stack">
      <p>{tr(u.recap[1])}</p>
      <Source id={u.id} p={u.recap[0]} />
      <h3>{tr("Reference sheet")}</h3>
      {u.rules.map(([p, r]) => (
        <div key={r} className="formula">
          {tr(r)}
          <Source id={u.id} p={p} />
        </div>
      ))}
      <div className="callout">
        <strong>
          <Lightbulb size={18} />
          {tr("Watch for this")}
        </strong>
        <p>{tr(u.trap[1])}</p>
        <Source id={u.id} p={u.trap[0]} />
      </div>
    </div>
  );
}
export function Lesson({ u, index }: { u: Unit; index: number }) {
  const tr = useText();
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
        {tr("All lectures")}
      </Action>
      <Heading
        title={tr(u.title)}
        sub={tr(
          unitName(u.id) +
            "  ·  " +
            u.pages +
            " PDF pages  ·  " +
            m.read +
            " of " +
            m.total +
            " topics read",
        )}
      >
        <div className="row wrap">
          <Action to={"flashcards/" + u.id} className="secondary">
            <SquareStack size={16} />
            {tr("Cards")}
          </Action>
          <Action to={"practice/unit/" + u.id}>
            <NotebookPen size={16} />
            {tr("Practice")}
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
            {tr(label)}
          </button>
        ))}
      </div>
      <div className="lesson">
        <div className="panel outline">
          <b>{tr("Lecture outline")}</b>
          <ProgressBar value={m.progress} label={tr("Topics read")} />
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
              {tr(c.title)}
            </button>
          ))}
        </div>
        <select
          className="mobileoutline"
          aria-label={tr("Lecture topic")}
          value={tab === "Topics" ? t.index : ""}
          onChange={(e) => {
            setTab("Topics");
            change(+e.target.value);
          }}
        >
          <option disabled value="">
            {tr("Choose topic")}
          </option>
          {list.map((c, i) => (
            <option value={i} key={i}>
              {i + 1}. {tr(c.title)}
              {tr(s.read.includes(c.id) ? " ✓" : "")}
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
              <h2>{tr(t.front)}</h2>
              <p className="lead">{tr(t.back)}</p>
              <p>{tr(t.detail)}</p>
              <TopicVisual id={t.id} />
              <div className="row spread wrap">
                <More to={"flashcards/" + u.id}>
                  {tr("Review with flashcards")}
                </More>
                {[3, 4, 5, 7, 8, 10].includes(u.id) && (
                  <More to={"lab/" + u.id}>{tr("Try the simulation")}</More>
                )}
              </div>
              <div className="row spread wrap">
                <button
                  className="textlink"
                  onClick={() => mark()}
                  aria-pressed={read}
                >
                  <CheckBox active={read} />
                  {tr(read ? "Marked as read" : "Mark as read")}
                </button>
                <div className="row">
                  <button
                    className="secondary"
                    aria-label={tr("Previous topic")}
                    disabled={!index}
                    onClick={() => change(index - 1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button className="primary" onClick={() => mark(true)}>
                    {tr(
                      index === list.length - 1
                        ? "Finish & review"
                        : read
                          ? "Next topic"
                          : "Read & next",
                    )}
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : tab === "Comparison" ? (
            <>
              <Source id={u.id} p={u.table[0]} />
              <h2>{tr(u.title)}</h2>
              <Comparison u={u} />
              <button
                className="textlink"
                onClick={() => setTab("Worked example")}
              >
                {tr("Worked example")} <ArrowRight size={16} />
              </button>
            </>
          ) : tab === "Worked example" ? (
            <>
              <Source id={u.id} p={u.example[0]} />
              <small>{tr("Supplementary walkthrough")}</small>
              <h2>{tr(u.example[1])}</h2>
              <ol>
                {u.example.slice(2).map((x, i) => (
                  <li key={i}>{tr(String(x))}</li>
                ))}
              </ol>
              <button className="textlink" onClick={() => setTab("Summary")}>
                {tr("Exam summary")} <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <>
              <h2>{tr("Exam summary")}</h2>
              <Summary u={u} />
              <div className="stack smallgap">
                <h3>{tr("Revisit a topic")}</h3>
                {list.map((c) => (
                  <button
                    className="review-topic"
                    key={c.id}
                    onClick={() => {
                      setTab("Topics");
                      change(c.index);
                    }}
                  >
                    <CheckBox active={s.read.includes(c.id)} />
                    {tr(c.title)}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
              {units[position + 1] ? (
                <More to={locationFor(s, units[position + 1].id)}>
                  {tr("Next lecture")}
                </More>
              ) : (
                <More to="final">{tr("Final-night review")}</More>
              )}
            </>
          )}
        </article>
      </div>
      <p className="fine">
        {tr(
          "Notes paraphrase the lectures. Diagrams, walkthroughs and study tips are teaching aids. Select a citation to find the matching page in the lecture PDF. Page numbers include covers and notes.",
        )}
      </p>
    </>
  );
}
function TopicVisual({ id }: { id: string }) {
  const tr = useText();
  const { s } = useStudy();
  const v = topicAids[id];
  const sketch = drawings.find((q) => q.id === "draw-" + id);
  return (
    <figure className="topic-visual" data-topic={id}>
      <figcaption>{s.language === "ar" ? v.title : v.name}</figcaption>
      {sketch?.figure ? (
        <Drawing figure={sketch.figure} />
      ) : v.steps ? (
        <ol dir="ltr" className="topic-steps">
          {v.steps.map((label, i) => (
            <li key={i}>
              <small>{i + 1}</small>
              {tr(label)}
            </li>
          ))}
        </ol>
      ) : (
        <dl dir="ltr" className="topic-pairs">
          {v.pairs.map(([k, val]) => (
            <div key={k}>
              <dt>{tr(k)}</dt>
              <dd>{val}</dd>
            </div>
          ))}
        </dl>
      )}
      {sketch && (
        <Action to={"practice/question/" + sketch.id} className="textlink">
          {tr("Practice this drawing")} <ArrowRight size={15} />
        </Action>
      )}
    </figure>
  );
}
export function FinalNight() {
  const tr = useText();
  const { s, now, update } = useStudy(),
    order = priorities(s, now);
  const [tab, setTab] = useState("Checklist");
  const count = units.filter((u) => s.checked.includes(String(u.id))).length;
  return (
    <>
      <Heading
        title={tr("Final-night review")}
        sub={tr(
          "Start with missed questions and difficult cards, then fill gaps in your reading.",
        )}
      >
        <Action className="secondary" to="pack">
          <Printer size={18} />
          {tr("Revision pack")}
        </Action>
      </Heading>
      <div className="tabs">
        {["Checklist", "Reference sheet", "Common traps"].map((x) => (
          <button key={x} aria-pressed={tab === x} onClick={() => setTab(x)}>
            {tr(x)}
          </button>
        ))}
      </div>
      {tab === "Checklist" ? (
        <>
          <div className="row reviewprogress">
            <ProgressBar
              value={(100 * count) / units.length}
              label={tr("Checklist")}
            />
            <b>
              {count} {tr("of")} {units.length} {tr("reviewed")}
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
                        {tr(unitName(u.id))} ·{" "}
                        {tr(active ? "Reviewed" : reason)}
                      </small>
                      <h3>{tr(u.title)}</h3>
                      <p>{tr(u.recap[1])}</p>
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
                          {tr(
                            missed
                              ? "Retry mistakes"
                              : hard || due
                                ? "Study cards"
                                : "Read notes",
                          )}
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
              <h3>{tr(u.title)}</h3>
              {(tab === "Common traps" ? [u.trap] : u.rules).map(
                ([p, text]) => (
                  <div key={text} className="formula">
                    {tr(text)}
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
  const tr = useText();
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
                {tr(citation((c || q).unit, (c || q).p))} ·{" "}
                {tr(c ? "Topic" : q.kind)}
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
  const tr = useText();
  const { s } = useStudy();
  return (
    <>
      <Heading
        title={tr("Saved for later")}
        sub={tr("Return to a topic or try a saved question again.")}
      />
      {s.saved.length ? (
        <>
          {s.saved.some((id) => !!questionById(id)) && (
            <div className="row wrap bottom">
              <Action to="practice/saved" className="secondary">
                <NotebookPen size={17} />
                {tr("Practice saved questions")}
              </Action>
            </div>
          )}
          <Results ids={s.saved.slice().reverse()} />
        </>
      ) : (
        <div className="panel empty">
          <Bookmark size={34} />
          <h3>{tr("No bookmarks yet")}</h3>
          <p>
            {tr(
              "Use the bookmark on a topic, flashcard or question to save it here.",
            )}
          </p>
          <Action to="lectures">
            <BookOpen size={18} />
            {tr("Browse lectures")}
          </Action>
        </div>
      )}
    </>
  );
}
function printOptions(q: Question) {
  const options = [...(q.options ?? [])];
  return q.kind === "True or false" ||
    (q.id.startsWith("review-") && q.kind === "Multiple choice")
    ? options
    : options.sort();
}
function PrintQuestion({ q }: { q: Question }) {
  const tr = useText();
  return (
    <div className="printq">
      <b>{tr(q.text)}</b> <small>{tr(citation(q.unit, q.p))}</small>
      {q.id === "review-51" && <EccFlow />}
      {q.diagram && <p>{q.diagram.join(" → ")}</p>}
      {q.options && (
        <p>
          {printOptions(q)
            .map((x, i) => String.fromCharCode(65 + i) + ".\u00a0" + tr(x))
            .join("     ")}
        </p>
      )}
    </div>
  );
}
export function Pack({ start = "" }: { start?: string }) {
  const tr = useText();
  const [set, select] = useState(
    ["full", "written", "hamming", "mcq", "review"].includes(start)
      ? start
      : "core",
  );
  const full = set !== "core";
  const written = questions.filter(
    (q) => q.kind === "Comparison" || q.kind === "Essay",
  );
  const coding = questions.filter(isHamming);
  const choices = questions.filter((q) => q.kind === "Multiple choice");
  const qs =
    set === "review"
      ? review
      : set === "mcq"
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
          title={tr("Printable revision pack")}
          sub={tr(
            "Choose a question set, then print or save as PDF. The answer key starts on a separate page.",
          )}
        >
          <button className="primary" onClick={() => window.print()}>
            <Printer size={17} />
            {tr("Print / Save PDF")}
          </button>
        </Heading>
        <div className="tabs">
          <button aria-pressed={!full} onClick={() => select("core")}>
            {tr("Core · 27 questions")}
          </button>
          <button
            aria-pressed={set === "review"}
            onClick={() => select("review")}
          >
            {tr("Full review · 57")}
          </button>
          <button
            aria-pressed={set === "written"}
            onClick={() => select("written")}
          >
            {tr("Comparisons & essays ·")} {written.length}
          </button>
          <button
            aria-pressed={set === "hamming"}
            onClick={() => select("hamming")}
          >
            {tr("Hamming ·")} {coding.length}
          </button>
          <button aria-pressed={set === "mcq"} onClick={() => select("mcq")}>
            {tr("MCQs ·")} {choices.length}
          </button>
          <button aria-pressed={set === "full"} onClick={() => select("full")}>
            {tr("Full ·")} {questions.length} {tr("questions")}
          </button>
        </div>
      </div>
      <div className="paper panel">
        <h2>
          {tr(
            set === "review"
              ? "Full review"
              : set === "mcq"
                ? "Multiple-choice practice"
                : set === "written"
                  ? "Comparisons and essays"
                  : set === "hamming"
                    ? "Hamming code"
                    : "Computer Architecture",
          )}
        </h2>
        <p>
          {tr("ECU · CSC2104 ·")}{" "}
          {tr(
            set === "mcq"
              ? "Choose one answer for each question. Check the key after finishing."
              : "Revision and practice exercises",
          )}
        </p>
        {set === "review" || set === "mcq" ? null : set === "hamming" ? (
          <HammingSheet />
        ) : (
          units.map((u) => (
            <section key={u.id}>
              <h3>
                {tr(unitName(u.id))} · {tr(u.title)}
              </h3>
              {u.topics.map(([p, t, , a]) => (
                <p key={t}>
                  <b>{tr(t)}. </b>
                  {tr(a)} <small>{tr(citation(u.id, p))}</small>
                </p>
              ))}
              <Comparison u={u} />
              <small>{tr(citation(u.id, u.table[0]))}</small>
              {u.rules.map(([p, text]) => (
                <p key={text}>
                  <b>{tr(text)}</b> <small>{tr(citation(u.id, p))}</small>
                </p>
              ))}
              <p>
                {tr("Study tip ·")} {tr(u.trap[1])}{" "}
                <small>{tr(citation(u.id, u.trap[0]))}</small>
              </p>
              <div className="pack-example">
                <p>
                  <b>
                    {tr("Worked application ·")} {tr(u.example[1])}
                  </b>{" "}
                  <small>{tr(citation(u.id, u.example[0]))}</small>
                </p>
                <p>
                  {u.example
                    .slice(2)
                    .map((x) => tr(String(x)))
                    .join(" ")}
                </p>
              </div>
            </section>
          ))
        )}
        <h2 className={set === "review" || set === "mcq" ? "" : "pagebreak"}>
          {tr("Practice questions")}
        </h2>
        <ol className={full ? "fullquestions" : "corequestions"}>
          {qs.map((q) => (
            <li key={q.id}>
              <PrintQuestion q={q} />
            </li>
          ))}
        </ol>
        <h2 className="pagebreak">{tr("Answer key")}</h2>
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
                  {q.figure && <Drawing figure={q.figure} />}
                  <span>{tr(q.answer)} </span>
                  {set === "written" && (
                    <p>
                      <b>{tr("Check your response")}</b> ·{" "}
                      {q.criteria?.map(tr).join(" · ")}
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
                    {tr(q.answer)}
                  </b>
                  {q.answer.endsWith(".") ? " " : " · "}
                </>
              )}
              {tr(q.why)} <small>{tr(citation(q.unit, q.p))}</small>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
