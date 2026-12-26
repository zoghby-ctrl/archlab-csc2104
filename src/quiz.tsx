import { useText } from "@/src/locale";
import { useState, useEffect, useRef } from "react";
import { today, trend } from "./rewards";
import { ContrastTable, EccFlow, Drawing } from "./models";
import { Byte } from "./byte";
import {
  includesQuestion,
  prioritiesForExam,
  isHamming,
} from "@/content/priorities";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Play,
  RotateCcw,
  Shuffle,
  Timer,
  X,
} from "lucide-react";
import {
  questions,
  questionById,
  review,
  units,
  unitName,
  formats,
  type Question,
} from "@/content";
import {
  useStudy,
  Heading,
  Action,
  CheckBox,
  Dialog,
  Flow,
  Source,
  Save,
  ProgressBar,
} from "./context";
import {
  type Session,
  type Progress,
  score,
  examGrade,
  toggled,
  sample,
  examSample,
  makeSession,
  record,
  correct,
  manual,
  submit,
  unanswered,
} from "./study";

type Mode = Session["mode"];
function Setup({
  mode,
  filter,
  uid,
  start,
}: {
  mode: Mode;
  filter: string;
  uid: number;
  start: (s: Session) => void;
}) {
  const tr = useText();
  const { s, now, go } = useStudy(),
    mock = mode === "mock";
  const daily = filter === "daily" && !mock,
    quick = filter === "quick" && mock;
  const mixed = mock && filter === "exam";
  const drawing = filter === "draw" && !mock;
  const focused = filter === "review" && !mock;
  const [section, selectSection] = useState("All sections");
  const sections: Record<string, Question[]> = {
    "All sections": review,
    MCQs: review.slice(0, 30),
    "External devices": review.slice(30, 36),
    "Register purposes": review.slice(36, 44),
    "SMP and clusters": review.slice(44, 50),
    "Written questions": review.slice(50),
  };
  const focus = !mock
    ? prioritiesForExam.find((f) => f.key === filter)
    : undefined;
  const preset = mixed ? "exam" : (focus?.key ?? "all");
  const candidates = drawing
    ? questions.filter((q) => q.figure || q.id === "review-51")
    : focused
      ? review
      : questions.filter(
          (q) => includesQuestion(q, preset) && (!quick || !!q.options),
        );
  const available = units.filter((u) =>
    candidates.some((q) => q.unit === u.id),
  );
  const types = formats.filter((k) => candidates.some((q) => q.kind === k));
  const seen = today(s.journey, now).answered;
  const [chosen, choose] = useState(
    available.some((u) => u.id === uid) ? [uid] : available.map((u) => u.id),
  );
  const [kind, setKind] = useState("All formats");
  const [status, setStatus] = useState(
    filter === "missed"
      ? "Mistakes"
      : filter === "saved"
        ? "Bookmarks"
        : "All questions",
  );
  const [timed, setTimed] = useState(true),
    [duration, time] = useState(quick ? 5 : mixed ? 50 : 30);
  const [count, setCount] = useState(
      focused
        ? review.length
        : quick
          ? 5
          : daily
            ? Math.max(1, 10 - seen.length)
            : mock
              ? 20
              : filter === "essay"
                ? 3
                : filter === "compare"
                  ? 5
                  : 10,
    ),
    [random, mix] = useState(!focused);
  const [query, search] = useState("");
  const pool = candidates.filter(
    (q) =>
      (!focused || sections[section].includes(q)) &&
      chosen.includes(q.unit) &&
      (!daily || !seen.includes(q.id)) &&
      (kind === "All formats" || q.kind === kind) &&
      (status === "All questions" ||
        (status === "Mistakes" && s.results[q.id]?.right === false) ||
        (status === "Bookmarks" && s.saved.includes(q.id)) ||
        (status === "Unanswered" && !s.results[q.id])) &&
      (!query.trim() ||
        (q.text + " " + tr(q.text))
          .toLowerCase()
          .includes(query.trim().toLowerCase())),
  );
  const size = Math.min(count, pool.length);
  function begin(at: number) {
    let chosenQuestions = mixed
      ? examSample(pool, size)
      : random
        ? sample(pool, size)
        : pool.slice(0, size);
    if (filter === "essay" && random) {
      const figures = pool.filter((q) => q.figure);
      if (figures.length) {
        const first = sample(figures, 1)[0];
        chosenQuestions = [
          first,
          ...chosenQuestions.filter((q) => q.id !== first.id),
        ].slice(0, size);
      }
    }
    start(makeSession(chosenQuestions, mode, mock && timed ? duration : 0, at));
  }
  return (
    <>
      <Heading
        title={tr(
          drawing
            ? "Draw & explain"
            : focused
              ? "Full review"
              : focus
                ? focus.title
                : mixed
                  ? "Mixed mock exam"
                  : quick
                    ? "Five-minute challenge"
                    : daily
                      ? "Today’s practice mission"
                      : mock
                        ? "Build a mock exam"
                        : "Practice by topic",
        )}
        sub={tr(
          drawing
            ? "Sketch on paper, then check the labels and explain the arrows. The model appears after you answer."
            : focused
              ? "30 MCQs, three completion tables with 20 entries, and 7 written questions. Choose a section or work through all 57 in order."
              : focus
                ? focus.tip
                : mixed
                  ? "The default mix has 5 Hamming problems, 4 comparisons, 3 essays and 8 MCQs. This is a practice plan. Changing the length or coverage adjusts the mix."
                  : quick
                    ? "A short mock exam with automatically graded choices. Adjust the timer or question count if you like."
                    : daily
                      ? "Only questions you haven’t answered today are included. Skipping won’t advance the mission."
                      : mock
                        ? "Choose the lectures and pace. Answers are saved as you go."
                        : "Check each answer as you go, with page references and explanations.",
        )}
      />
      {!daily && (
        <div
          className="mode-row"
          role="group"
          aria-label={tr("Practice presets")}
        >
          <button
            aria-pressed={!focus && !mixed && !quick && !focused && !drawing}
            onClick={() => go(mode + "/all")}
          >
            {tr("All formats")}
          </button>
          {!mock && (
            <button aria-pressed={drawing} onClick={() => go("practice/draw")}>
              {tr("Draw & explain")}
            </button>
          )}
          {!mock && (
            <button
              aria-pressed={focused}
              onClick={() => go("practice/review")}
            >
              {tr("Full review · 57")}
            </button>
          )}
          {mock ? (
            <>
              <button aria-pressed={mixed} onClick={() => go("mock/exam")}>
                {tr("Mixed mock")}
              </button>
              <button aria-pressed={quick} onClick={() => go("mock/quick")}>
                {tr("Quick challenge")}
              </button>
            </>
          ) : (
            prioritiesForExam.map((item) => (
              <button
                key={item.key}
                aria-pressed={focus === item}
                onClick={() => go("practice/" + item.key)}
              >
                {tr(item.label)}
              </button>
            ))
          )}
        </div>
      )}
      {mock && (
        <aside className="study-hint targets">
          <b>{tr("Mock score / 40")}</b>
          <span>{tr("Pass · 12/40")}</span>
          <span>{tr("Good target · 28/40 (70%)")}</span>
          <small>{tr("Each question has equal weight.")}</small>
        </aside>
      )}
      {filter === "hamming" && (
        <div className="study-hint">
          <small>
            {tr(
              "Single-bit correction · 2ᴷ ≥ M + K + 1. Check positions are powers of two. Keep leading zeros.",
            )}
          </small>
          <Source id={8} p="24-33" />
          <Action to="pack/hamming" className="textlink">
            {tr("Hamming review pack")}
          </Action>
          <Action to="lab/8/solve" className="secondary">
            {tr("Hamming worksheet")} <ArrowRight size={15} />
          </Action>
        </div>
      )}
      {focus && (filter === "essay" || filter === "compare") && (
        <div className="study-hint">
          <small>
            {tr(
              filter === "essay"
                ? "Each essay includes a self-marking checklist. These are practice criteria, separate from any instructor marking scheme."
                : "Practice both sides of a comparison before checking the model answer. Review the comparison tables in the revision pack.",
            )}
          </small>
          {filter === "essay" && (
            <Action to="practice/draw">
              {tr("Draw & explain")} <ArrowRight size={15} />
            </Action>
          )}
          <Action to="pack/written" className="secondary">
            {tr("Written review pack")} <ArrowRight size={15} />
          </Action>
        </div>
      )}
      {filter === "mcq" && (
        <div className="study-hint">
          <small>
            {tr("Practice here for instant feedback or try all")}{" "}
            {candidates.length}{" "}
            {tr("MCQs on paper. The key explains each correct answer.")}
          </small>
          <Action to="pack/mcq" className="secondary">
            {tr("MCQ review pack")} <ArrowRight size={15} />
          </Action>
        </div>
      )}
      <div className="setup">
        <div className="panel pad stack">
          {focused ? (
            <>
              <h3>{tr("Review sections")}</h3>
              {Object.entries(sections).map(([label, group]) => (
                <button
                  key={label}
                  className="selectunit"
                  aria-pressed={section === label}
                  onClick={() => {
                    selectSection(label);
                    search("");
                    setStatus("All questions");
                    setCount(group.length);
                  }}
                >
                  <CheckBox active={section === label} />
                  <span>{tr(label)}</span>
                  <b>{group.length}</b>
                </button>
              ))}
              <Action to="pack/review" className="secondary">
                {tr("Print this review")}
              </Action>
            </>
          ) : (
            <>
              <div className="row spread">
                <h3>{tr("Lecture coverage")}</h3>
                <button
                  className="textlink"
                  onClick={() =>
                    choose(
                      chosen.length === available.length
                        ? []
                        : available.map((u) => u.id),
                    )
                  }
                >
                  {tr(
                    chosen.length === available.length
                      ? "Clear all"
                      : "Select all",
                  )}
                </button>
              </div>
              <div className="choices">
                {available.map((u) => (
                  <button
                    className="selectunit"
                    key={u.id}
                    aria-pressed={chosen.includes(u.id)}
                    onClick={() => choose(toggled(chosen, u.id))}
                  >
                    <CheckBox active={chosen.includes(u.id)} />
                    <span>
                      <small>{tr(unitName(u.id))}</small>
                      {tr(u.title)}
                    </span>
                    <b>{candidates.filter((q) => q.unit === u.id).length}</b>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="stack">
          <div className="panel pad stack">
            <h3>{tr("Session settings")}</h3>
            {!mock && (
              <>
                <label>
                  {tr("Choose from")}
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {[
                      "All questions",
                      "Unanswered",
                      "Mistakes",
                      "Bookmarks",
                    ].map((x) => (
                      <option key={x} value={x}>
                        {tr(x)}
                      </option>
                    ))}
                  </select>
                </label>
                {!focused && types.length > 1 && (
                  <label>
                    {tr("Question format")}
                    <select
                      value={kind}
                      onChange={(e) => setKind(e.target.value)}
                    >
                      {["All formats", ...types].map((x) => (
                        <option key={x} value={x}>
                          {tr(x)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
            {mock && (
              <div className="tabs tight">
                <button aria-pressed={timed} onClick={() => setTimed(true)}>
                  <Timer size={16} />
                  {tr("Timed")}
                </button>
                <button aria-pressed={!timed} onClick={() => setTimed(false)}>
                  {tr("Untimed")}
                </button>
              </div>
            )}
            <label>
              {tr("Questions")}{" "}
              <small>
                · {pool.length} {tr("available")}
              </small>
              <input
                type="number"
                min="1"
                max={pool.length || 1}
                value={pool.length ? size || "" : ""}
                disabled={!pool.length}
                onChange={(e) => setCount(+e.target.value)}
                onBlur={() =>
                  setCount(
                    !count ? 1 : Math.round(Math.min(count, pool.length || 1)),
                  )
                }
              />
            </label>
            {mock && timed && (
              <label>
                {tr("Minutes")}
                <input
                  type="number"
                  min="1"
                  max="240"
                  value={duration || ""}
                  onChange={(e) => time(+e.target.value)}
                />
              </label>
            )}
            {!mock ? (
              <button
                className="row textlink"
                onClick={() => mix(!random)}
                aria-pressed={random}
              >
                <CheckBox active={random} />
                <Shuffle size={16} />
                {tr("Shuffle questions")}
              </button>
            ) : (
              <small>
                {tr("Questions are randomized across your selection.")}{" "}
                {tr(
                  timed
                    ? "The timer keeps running if you leave or refresh the page."
                    : "",
                )}
              </small>
            )}
            {pool.length === 0 ? (
              <p role="status">
                {tr(
                  "No matching questions. Select a lecture or broaden your filters.",
                )}
              </p>
            ) : null}
            <button
              className="primary wide"
              disabled={
                !Number.isInteger(size) ||
                size < 1 ||
                (mock &&
                  timed &&
                  (!Number.isInteger(duration) ||
                    duration < 1 ||
                    duration > 240))
              }
              onClick={() => begin(Date.now())}
            >
              <Play size={15} fill="currentColor" />
              {tr(mock ? "Start exam" : "Start practice")}
            </button>
            <small>
              {tr(
                "Questions include supplementary practice. Written responses are self-marked against a model answer.",
              )}
            </small>
          </div>
          {mock && s.attempts.length > 0 && (
            <div className="panel pad stack">
              <h3>{tr("Recent exams")}</h3>
              {s.attempts.slice(0, 5).map((a) => (
                <div className="row spread" key={a.at}>
                  <small>{new Date(a.at).toLocaleString("en-GB")}</small>
                  <b>
                    <bdi dir="ltr">{markOutOf40(a.score, a.total)} / 40</bdi>
                  </b>
                </div>
              ))}
            </div>
          )}
          {!mock && (
            <div className="panel pad stack">
              <label>
                {tr("Find a specific question")}
                <input
                  type="search"
                  placeholder={tr("Search question text")}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <details open={query.length > 0 || undefined}>
                <summary>
                  {tr("Browse")} {pool.length} {tr("questions")}
                </summary>
                <div className="banklist">
                  {pool.map((q) => (
                    <button
                      key={q.id}
                      onClick={() =>
                        start(makeSession([q], mode, 0, Date.now()))
                      }
                    >
                      {tr(q.text)}
                    </button>
                  ))}
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
function Explanation({
  q,
  right,
  answer,
}: {
  q: Question;
  right?: boolean;
  answer?: string;
}) {
  const tr = useText();
  return (
    <div
      role="status"
      className={
        "explanation stack smallgap " +
        (right === undefined ? "" : right ? "right" : "wrong")
      }
    >
      {right !== undefined && (
        <strong className="row marked-title">
          <Byte mood={right ? "joy" : "kind"} />
          {right ? <Check size={18} /> : <X size={18} />}
          {tr(
            right ? "Correct" : !answer?.trim() ? "Unanswered" : "Needs review",
          )}
        </strong>
      )}
      {answer !== undefined && (
        <p className="student-response">
          <b>{tr("Your answer")}</b>
          {"\n"}
          {q.options || answer === "Sketched on paper"
            ? tr(answer.trim() || "Skipped")
            : answer.trim() || tr("Skipped")}
        </p>
      )}
      {manual(q) ? (
        <>
          <b>{tr("Model answer")}</b>
          {q.figure && <Drawing figure={q.figure} />}
          {q.id === "review-51" && <EccFlow />}
          {q.contrast ? (
            <ContrastTable model={q.contrast} />
          ) : (
            <p className="model-text">{tr(q.answer)}</p>
          )}
          {right === undefined && q.criteria && (
            <fieldset className="mark-list" key={q.id}>
              <legend>{tr("Check your answer")}</legend>
              {q.criteria.map((point) => (
                <label key={point}>
                  <input type="checkbox" />
                  {tr(point)}
                </label>
              ))}
            </fieldset>
          )}
        </>
      ) : (
        <b>
          {tr("Answer ·")} {tr(q.answer)}
        </b>
      )}
      <p>{tr(q.why)}</p>
      <Source id={q.unit} p={q.p} />
    </div>
  );
}
function markOutOf40(right: number, total: number) {
  return Number(examGrade(right, total).mark.toFixed(2));
}
function Grade({ right, total }: { right: number; total: number }) {
  const tr = useText();
  const { good, pass } = examGrade(right, total);
  return (
    <section className={"grade" + (good ? " good" : "")} role="status">
      {good && (
        <div className="ribbons" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 41) % 100) + "%",
                animationDelay: (i % 7) * 0.09 + "s",
              }}
            />
          ))}
        </div>
      )}
      <strong dir="ltr">
        {markOutOf40(right, total)}
        <small> / 40</small>
      </strong>
      <div>
        <h3>
          {tr(
            right === total
              ? "Perfect score!"
              : good
                ? "Congratulations! You reached Good."
                : pass
                  ? "You passed. Aim for 28 next."
                  : "Keep practicing. Start with the missed questions.",
          )}
        </h3>
        <small>{tr("Pass · 12/40")}</small> ·{" "}
        <small>{tr("Good target · 28/40 (70%)")}</small>
      </div>
    </section>
  );
}
function MarkButtons({ mark }: { mark: (r: boolean) => void }) {
  const tr = useText();
  return (
    <div className="row wrap">
      <button className="secondary" onClick={() => mark(false)}>
        {tr("Needs review")}
      </button>
      <button className="primary" onClick={() => mark(true)}>
        <Check size={17} />
        {tr("I got it right")}
      </button>
    </div>
  );
}
function Results({
  test,
  reset,
  start,
}: {
  test: Session;
  reset: () => void;
  start: (s: Session) => void;
}) {
  const tr = useText();
  const { s, update, go } = useStudy();
  const [all, showAll] = useState(false);
  const missed = test.ids.filter((id) => !test.marks[id]);
  const count = score(test);
  const [confirm, setConfirm] = useState(false);
  const comment = trend(s, questionById(test.ids[0]).unit);
  const set = test.ids.map(questionById);
  const next =
    test.mode !== "practice"
      ? null
      : set.every(isHamming)
        ? ["practice/essay", "Try an essay"]
        : set.every((q) => q.kind === "Comparison")
          ? ["practice/hamming", "Try Hamming code"]
          : set.every((q) => q.kind === "Essay")
            ? ["practice/mcq", "Practice MCQs"]
            : set.every((q) => q.kind === "Multiple choice")
              ? [
                  "mock/exam",
                  s.mock && s.mock.phase !== "done"
                    ? "Resume mock"
                    : "Try a mixed mock",
                ]
              : null;
  function retry() {
    const session = makeSession(
      missed.map(questionById),
      "practice",
      0,
      Date.now(),
    );
    if (test.mode === "practice") start(session);
    else {
      update((v) => ({ ...v, practice: session }));
      go("practice");
    }
  }
  return (
    <>
      <div className="panel pad stack bottom">
        <small>
          {tr(test.mode === "mock" ? "Mock exam" : "Practice")} {tr("complete")}{" "}
          {tr(
            test.deadline && test.deadline === test.ended
              ? "· Time elapsed"
              : "",
          )}
        </small>
        {test.mode === "mock" && (
          <Grade right={count} total={test.ids.length} />
        )}
        <div className="resultline">
          <Byte mood={count / test.ids.length >= 0.7 ? "joy" : "kind"} />
          <div>
            <h2>
              {Math.round((count * 100) / test.ids.length)}% · {count}{" "}
              {tr("of")} {test.ids.length} {tr("correct")}
            </h2>
            <p>
              {tr(
                comment ??
                  (missed.length
                    ? "Try a missed question again before looking at the solution."
                    : "Perfect set. Try a different lecture to keep it fresh."),
              )}
            </p>
          </div>
        </div>
        <ProgressBar
          value={(100 * count) / test.ids.length}
          label={tr("Score")}
        />
        <div className="row wrap">
          <button className="primary" onClick={reset}>
            <RotateCcw size={16} />
            {tr("New")} {tr(test.mode === "mock" ? "exam" : "session")}
          </button>
          {!!missed.length && (
            <button
              className="secondary"
              onClick={() =>
                test.mode === "mock" && s.practice?.phase === "answer"
                  ? setConfirm(true)
                  : retry()
              }
            >
              {tr("Retry mistakes")}
            </button>
          )}
          {next && (
            <Action className="textlink" to={next[0]}>
              {tr(next[1])} <ArrowRight size={15} />
            </Action>
          )}
        </div>
      </div>
      {confirm && (
        <Dialog
          name={tr("Replace practice session?")}
          close={() => setConfirm(false)}
        >
          <p>
            {tr(
              "This will replace the active practice set. Marked work stays in your progress.",
            )}
          </p>
          <button className="primary" onClick={retry}>
            {tr("Start retry")}
          </button>
        </Dialog>
      )}
      <div className="tabs">
        <button aria-pressed={!all} onClick={() => showAll(false)}>
          {tr("Mistakes ·")} {missed.length}
        </button>
        <button aria-pressed={all} onClick={() => showAll(true)}>
          {tr("All answers")}
        </button>
      </div>
      {!all && !missed.length && (
        <div className="panel empty">
          <Check />
          <h3>{tr("All answers correct")}</h3>
          <p>{tr("Open All answers to revisit any explanation.")}</p>
        </div>
      )}
      <div className="stack">
        {(all ? test.ids : missed).map((id) => {
          const q = questionById(id);
          return (
            <article className="panel pad stack" key={id}>
              <div className="row spread">
                <small>
                  {tr("Question")} {test.ids.indexOf(id) + 1} · {tr(q.kind)}
                </small>
                <Save id={id} />
              </div>
              {q.diagram && <Flow items={q.diagram} />}
              <h3>{tr(q.text)}</h3>
              <Explanation
                q={q}
                answer={test.answers[id] ?? ""}
                right={test.marks[id]}
              />
              <Action className="textlink" to={"lectures/" + q.unit}>
                {tr("Open")} {tr(unitName(q.unit))} <ArrowRight size={15} />
              </Action>
            </article>
          );
        })}
      </div>
    </>
  );
}
function Clock({ deadline }: { deadline: number }) {
  const [now, set] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const sec = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <b className={"timer row " + (sec < 60 ? "soon" : "")} role="timer">
      <Clock3 size={16} />
      {String(Math.floor(sec / 60)).padStart(2, "0")}:
      {String(sec % 60).padStart(2, "0")}
    </b>
  );
}
function Runner({
  test,
  reset,
  commit,
}: {
  test: Session;
  reset: () => void;
  commit: (t: Session, action?: "grade" | "submit") => void;
}) {
  const tr = useText();
  const { index, ids, marks, answers, mode, phase, revealed } = test,
    id = ids[index],
    q = questionById(id),
    answer = answers[id] ?? "";
  const mock = mode === "mock",
    last = index === ids.length - 1,
    locked = id in marks || revealed || phase === "mark";
  const [dialog, setDialog] = useState<"submit" | "reset" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [id, phase]);
  const move = (index: number) => commit({ ...test, index, revealed: false });
  function respond(value: string) {
    if (!locked) commit({ ...test, answers: { ...answers, [id]: value } });
  }
  function mark(right: boolean, skip = false) {
    const graded = {
      ...test,
      answers: skip ? { ...answers, [id]: "" } : answers,
      marks: { ...marks, [id]: right },
      revealed: false,
    };
    commit(graded, mock ? "submit" : "grade");
  }
  function check() {
    if (!answer.trim()) return;
    if (manual(q)) commit({ ...test, revealed: true });
    else mark(correct(q, answer));
  }
  const missing = unanswered(test).length;
  return (
    <div className="runner stack">
      <div className="row spread">
        <button className="textlink" onClick={() => setDialog("reset")}>
          <ArrowLeft size={15} />
          {tr(mock ? "End exam" : "Change set")}
        </button>
        {phase === "mark" ? (
          <b>{tr("Self-mark written answers")}</b>
        ) : test.deadline ? (
          <Clock deadline={test.deadline} />
        ) : (
          <small>{tr(mock ? "Untimed exam" : "Practice")}</small>
        )}
      </div>
      <div className="panel pad stack">
        <div className="row spread">
          <small>
            {tr("Question")} {index + 1} {tr("of")} {ids.length} · {tr(q.kind)}
          </small>
          <Save id={q.id} />
        </div>
        <ProgressBar
          label={tr("Session progress")}
          value={
            (100 *
              (mock && phase === "answer"
                ? ids.length - missing
                : Object.keys(marks).length)) /
            ids.length
          }
        />
        <Source id={q.unit} p={q.p} disabled={mock && phase === "answer"} />
        {q.diagram && <Flow items={q.diagram} />}
        <h2 className="prompt" tabIndex={-1} ref={heading}>
          {tr(q.text)}
        </h2>
        {(q.figure || q.id === "review-51") && !locked && (
          <div className="row spread wrap sketch-action">
            <small>{tr("Sketch on paper and label each arrow.")}</small>
            <button
              className="secondary"
              onClick={() =>
                commit({
                  ...test,
                  answers: {
                    ...answers,
                    [id]: answer.trim() ? answer : "Sketched on paper",
                  },
                  revealed: !mock,
                })
              }
            >
              {tr(mock ? "Mark as sketched" : "Show model drawing")}
            </button>
          </div>
        )}
        {q.options ? (
          <div className="stack smallgap">
            {test.order[id].map((x, i) => (
              <button
                key={x}
                disabled={locked}
                aria-pressed={answer === x}
                className={
                  "option " +
                  (locked && q.answer === x
                    ? "right"
                    : locked && answer === x
                      ? "wrong"
                      : answer === x
                        ? "selected"
                        : "")
                }
                onClick={() => respond(x)}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {tr(x)}
              </button>
            ))}
          </div>
        ) : locked ? null : (
          <label>
            {tr("Your answer")}
            {manual(q) ? (
              <textarea
                className={q.kind === "Essay" ? "essay-box" : ""}
                rows={q.kind === "Essay" ? 8 : 4}
                disabled={locked}
                value={answer}
                placeholder={tr(
                  q.kind === "Essay"
                    ? "Write a connected explanation. Include the steps, reasons and any requested example."
                    : q.kind === "Comparison"
                      ? "Compare the two sides using the same criteria."
                      : "Explain in your own words",
                )}
                onChange={(e) => respond(e.target.value)}
              />
            ) : (
              <input
                disabled={locked}
                autoComplete="off"
                value={answer}
                placeholder={tr(
                  isHamming(q) && /^[01]{4,}$/.test(q.answer)
                    ? "Binary answer · keep leading zeros"
                    : q.kind === "Calculation"
                      ? "Enter a number without units"
                      : "Enter your result",
                )}
                onChange={(e) => respond(e.target.value)}
                onKeyDown={(e) => {
                  if (!mock && e.key === "Enter") check();
                }}
              />
            )}
          </label>
        )}
        {locked && <Explanation q={q} right={marks[id]} answer={answer} />}
        {revealed || phase === "mark" ? (
          <>
            <p>{tr("Does your response include the key points?")}</p>
            <MarkButtons mark={mark} />
          </>
        ) : (
          <div className="row spread wrap">
            {mock ? (
              <>
                <button
                  className="secondary"
                  disabled={index === 0}
                  onClick={() => move(index - 1)}
                >
                  <ChevronLeft size={16} />
                  {tr("Previous")}
                </button>
                <div className="row wrap">
                  <button
                    className={last ? "primary" : "textlink"}
                    onClick={() => setDialog("submit")}
                  >
                    {tr("Submit exam")}
                  </button>
                  {!last && (
                    <button className="primary" onClick={() => move(index + 1)}>
                      {tr("Next")} <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              </>
            ) : locked ? (
              <>
                <small>
                  {score(test)} {tr("correct so far")}
                </small>
                <button
                  className="primary"
                  onClick={() => {
                    if (last) {
                      commit({ ...test, phase: "done", ended: Date.now() });
                      window.scrollTo(0, 0);
                    } else move(index + 1);
                  }}
                >
                  {tr(last ? "See results" : "Next question")}
                  <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <>
                <button className="textlink" onClick={() => mark(false, true)}>
                  {tr("Skip & show solution")}
                </button>
                <button
                  className="primary"
                  disabled={!answer.trim()}
                  onClick={check}
                >
                  {tr(manual(q) ? "Compare answer" : "Check answer")}
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {mock && phase === "answer" && (
        <div className="panel pad stack">
          <b>
            {missing} {tr("unanswered")}
          </b>
          <div className="jump">
            {ids.map((item, i) => (
              <button
                key={item}
                className={
                  i === index
                    ? "current"
                    : answers[item]?.trim()
                      ? "filled"
                      : ""
                }
                aria-label={tr(
                  "Question " +
                    (i + 1) +
                    (answers[item]?.trim() ? ", answered" : ""),
                )}
                onClick={() => move(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
      {dialog && (
        <Dialog
          name={tr(
            dialog === "submit"
              ? "Submit exam?"
              : mock
                ? "Discard this exam?"
                : "Leave practice?",
          )}
          close={() => setDialog(null)}
        >
          <p>
            {tr(
              dialog === "submit"
                ? missing
                  ? missing + " unanswered questions will count as incorrect."
                  : "All questions have responses. You can review after submitting."
                : mock
                  ? "This attempt will end without a score."
                  : "Marked answers stay in your study history.",
            )}
          </p>
          <div className="row">
            <button className="secondary" onClick={() => setDialog(null)}>
              {tr("Cancel")}
            </button>
            <button
              className="primary"
              onClick={() => {
                if (dialog === "submit") {
                  setDialog(null);
                  commit(test, "submit");
                } else reset();
              }}
            >
              {tr(
                dialog === "submit"
                  ? "Submit now"
                  : mock
                    ? "Discard exam"
                    : "Change set",
              )}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
export function Quiz({
  mode,
  filter,
  part,
}: {
  mode: Mode;
  filter: string;
  part: string;
}) {
  const tr = useText();
  const { s, update, go } = useStudy();
  const single =
    mode === "practice" && filter === "question"
      ? questionById(part)
      : undefined;
  const [local, set] = useState<Session | null>(() =>
    single ? makeSession([single], mode, 0, Date.now()) : null,
  );

  const custom = !!filter && !single;
  const test = single
    ? local
    : custom && !(mode === "mock" && s.mock && s.mock.phase !== "done")
      ? null
      : s[mode];
  function start(t: Session) {
    if (single) set(t);
    else {
      update((v) => ({ ...v, [mode]: t }));
      if (custom) go(mode);
    }
    window.scrollTo(0, 0);
  }
  function reset() {
    if (single) go("practice");
    else update((v) => ({ ...v, [mode]: null }));
    window.scrollTo(0, 0);
  }
  function commit(t: Session, action?: "grade" | "submit") {
    const now = Date.now();
    function change(v: Progress) {
      if (single)
        return action === "grade" ? record(v, t, [t.ids[t.index]]) : v;
      if (mode === "mock") {
        if (v.mock?.phase === "answer" && t.deadline && now >= t.deadline)
          return submit(v, v.mock, now);
        if (v.mock?.phase !== t.phase) return v;
        return action === "submit" ? submit(v, t, now) : { ...v, mock: t };
      }
      return {
        ...(action === "grade" ? record(v, t, [t.ids[t.index]]) : v),
        practice: t,
      };
    }
    if (single) set(t);
    update(change, !!action);
  }
  if (test)
    return test.phase === "done" ? (
      <Results test={test} reset={reset} start={start} />
    ) : (
      <Runner test={test} reset={reset} commit={commit} />
    );
  if (mode === "practice" && custom && s.practice?.phase === "answer")
    return (
      <div className="panel pad stack">
        <h2>{tr("Practice in progress")}</h2>
        <p>
          {tr(
            "Changing sets keeps marked answers and replaces your current question list.",
          )}
        </p>
        <div className="row wrap">
          <Action to="practice">{tr("Resume practice")}</Action>
          <button
            className="secondary"
            onClick={() => update((v) => ({ ...v, practice: null }))}
          >
            {tr("Change set")}
          </button>
        </div>
      </div>
    );
  return <Setup mode={mode} filter={filter} uid={Number(part)} start={start} />;
}
