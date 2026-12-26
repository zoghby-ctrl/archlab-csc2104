import { useText } from "@/src/locale";
import {
  ArrowRight,
  Columns2,
  Binary,
  PenLine,
  ListChecks,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Cpu,
  GraduationCap,
  Layers,
  MemoryStick,
  Microchip,
  MonitorCog,
  Network,
  NotebookPen,
  PanelTop,
  PlugZap,
  ScanLine,
  SquareStack,
  Timer,
  Workflow,
  Target,
  Headphones,
  Info,
  Trophy,
  BookOpen,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cards, questions, units, unitName } from "@/content";
import {
  metrics,
  daysLeft,
  priorities,
  locationFor,
  nextRoute,
  nextTopic,
  type Progress,
} from "./study";
import {
  useStudy,
  Tile,
  Action,
  Heading,
  More,
  ProgressBar,
  Dialog,
  type Icon,
} from "./context";
import { greeting } from "./calendar";
import { Sky } from "./byte";
import { Processor } from "./processor";
import { MissionIcon, Bolt } from "./icons";
import { missions, completed, today, trend, rank, badges } from "./rewards";
import { BadgeGrid } from "./profile";
import { includesQuestion, prioritiesForExam } from "@/content/priorities";
export const unitIcons: Icon[] = [
  PanelTop,
  Cpu,
  Workflow,
  Microchip,
  ScanLine,
  Layers,
  MemoryStick,
  PlugZap,
  Network,
];
const tones = [
  "blue",
  "violet",
  "green",
  "amber",
  "pink",
  "blue",
  "green",
  "violet",
  "amber",
];
export function UnitRows({ limit = units.length }: { limit?: number }) {
  const tr = useText();
  const { s } = useStudy();
  return (
    <div className="panel unitrows">
      {units.slice(0, limit).map((u, i) => {
        const m = metrics(s, u.id);
        return (
          <Action className="unitrow" key={u.id} to={locationFor(s, u.id)}>
            <Tile icon={unitIcons[i]} tone={tones[i]} />
            <span className="grow">
              <small>
                {tr(unitName(u.id))} <span>·</span> {u.topics.length}{" "}
                {tr("topics")}
              </small>
              <strong>{tr(u.title)}</strong>
            </span>
            <span className="rowmeter">
              <ProgressBar
                value={m.progress}
                label={tr(unitName(u.id) + " read")}
              />
              <b>{m.progress}%</b>
            </span>
            <ChevronRight className="chev" size={18} />
          </Action>
        );
      })}
    </div>
  );
}
export function Explorer() {
  const tr = useText();
  return (
    <>
      <Heading
        title={tr("Course lectures")}
        sub={tr(
          "Nine lecture files, in course order. Mark each topic as read to track your progress.",
        )}
      />
      <UnitRows />
      <p className="fine">
        {tr(
          "Lectures 5 and 6 share one file. No Lecture 9 PDF was supplied. Page links use PDF page numbers, including covers and notes.",
        )}
      </p>
    </>
  );
}

const shortNames = [
  "Basics",
  "CPU",
  "Pipelines",
  "Registers",
  "ISA",
  "Cache",
  "Memory",
  "I/O",
  "Parallel",
];
const leftText = (left: number) =>
  left < 0
    ? "Exam date passed"
    : left === 0
      ? "Today"
      : left === 1
        ? "1 day left"
        : left + " days left";
function coaching(s: Progress, now: number) {
  const m = metrics(s);
  if (s.mock && s.mock.phase !== "done")
    return "Your mock exam is still open. Pick up where you left off.";
  if (s.practice?.phase === "answer")
    return (
      "Your practice set is saved. Continue at question " +
      (s.practice.index + 1) +
      " of " +
      s.practice.ids.length +
      "."
    );
  if (completed(today(s.journey, now)) === 3)
    return "Daily missions complete. Take a breather or try a quick mock.";
  const improved = trend(s);
  if (improved) return improved;
  if (m.missed > 0)
    return m.missed === 1
      ? "One missed question. Let’s give it another try."
      : m.missed + " questions to revisit. Try the first one now.";
  if (m.hard > 0) return "Those tricky flashcards are ready for another look.";
  if (m.read === m.total) return "All topics read. Ready to test your recall?";
  if (s.last || m.read) return "Up next · " + nextTopic(s).title;
  if (m.tried) return m.right + " correct so far. Ready to keep going?";
  return "I’m Byte. Let’s try a comparison, then tackle Hamming code.";
}

function Welcome() {
  const tr = useText();
  const { s, now, focus } = useStudy(),
    m = metrics(s);
  const exam = s.mock && s.mock.phase !== "done";
  const all = completed(today(s.journey, now)) === 3;
  const [to, cta] = exam
    ? ["mock", "Resume exam"]
    : s.practice?.phase === "answer"
      ? ["practice", "Resume practice"]
      : all
        ? ["mock/quick", "Quick challenge"]
        : m.missed
          ? ["practice/missed", "Retry mistakes"]
          : m.hard
            ? ["flashcards/0/difficult", "Review cards"]
            : m.read === m.total
              ? ["final", "Review course"]
              : [
                  s.last || m.read ? nextRoute(s) : "practice/compare",
                  s.last || m.read ? "Continue studying" : "Start studying",
                ];
  return (
    <section className="welcome">
      <div className="scene" aria-hidden="true">
        <Sky />
        <Processor mood={all ? "joy" : m.missed ? "kind" : "wave"} />
      </div>
      <div className="welcome-copy">
        <div className="subject">
          <GraduationCap size={18} /> {tr("CSC2104")} <i />{" "}
          {tr("Computer Architecture")}
        </div>
        <h2 className={s.name.length > 10 ? "longname" : ""}>
          {tr(
            greeting(now, s.name.length > 10 ? s.name.split(/\s+/)[0] : s.name),
          )}
        </h2>
        <p>{tr(coaching(s, now))}</p>
        <div className="hero-actions">
          <Action to={to}>
            {tr(cta)}
            <ArrowRight size={18} />
          </Action>
          <button className="secondary" onClick={focus}>
            <Headphones size={17} />
            {tr("Focus mode")}
          </button>
        </div>
      </div>
    </section>
  );
}

function Missions() {
  const tr = useText();
  const { s, now } = useStudy();
  const counts = today(s.journey, now),
    done = completed(counts);
  const destinations = [
    nextRoute(s),
    "flashcards/0/daily",
    s.practice?.phase === "answer" ? "practice" : "practice/daily",
  ];
  return (
    <section className="panel mission-board">
      <div className="board-title">
        <h2>{tr("Today’s missions")}</h2>
        <span className={"countcap" + (done === 3 ? " complete" : "")}>
          {done === 3 ? <Check size={15} /> : null}
          {done}
          {tr("/ 3 done")}
        </span>
      </div>
      <div className="goals">
        {missions.map(({ key, title, target, bonus }, i) => {
          const current = Math.min(counts[key].length, target),
            complete = current === target;
          return (
            <Action
              key={key}
              className={"goal " + (complete ? "goal-done" : "")}
              to={
                complete
                  ? [nextRoute(s), "flashcards", "practice"][i]
                  : destinations[i]
              }
            >
              <MissionIcon index={i} />
              <span className="goal-content">
                <strong>{tr(title)}</strong>
                <span className="goal-progress">
                  <span className="meter">
                    <i style={{ width: (current / target) * 100 + "%" }} />
                  </span>
                  <small>
                    {current} / {target}
                  </small>
                </span>
              </span>
              <span className="bounty">
                {complete ? <CheckCircle2 size={16} /> : <Bolt />}
                {tr(complete ? "Earned" : "+" + bonus + " XP")}
              </span>
              <ChevronRight className="chev" size={17} />
            </Action>
          );
        })}
      </div>
    </section>
  );
}

function Gauge({ percent }: { percent: number }) {
  const tr = useText();
  const angle = -100 + percent * 2;
  return (
    <div
      className="gauge"
      role="img"
      aria-label={"Exam readiness " + percent + "%"}
    >
      <svg viewBox="0 0 240 152" fill="none" aria-hidden="true">
        {Array.from({ length: 51 }, (_, i) => {
          const active = i * 2 <= percent && percent > 0;
          return (
            <path
              key={i}
              d="M120 12V27"
              strokeLinecap="round"
              strokeWidth={i % 5 === 0 ? 5 : 4}
              transform={"rotate(" + (i * 4 - 100) + " 120 114)"}
              stroke={
                active
                  ? i < 20
                    ? "#8054fa"
                    : i < 36
                      ? "#4b8aec"
                      : "#109f93"
                  : "currentColor"
              }
            />
          );
        })}
        <g transform={"rotate(" + angle + " 120 114)"}>
          <circle
            cx="120"
            cy="20"
            r="9"
            fill="#7351f6"
            stroke="white"
            strokeWidth="3"
          />
        </g>
      </svg>
      <div>
        <strong>
          {percent}
          <span>%</span>
        </strong>
        <small>{tr("Overall mastery")}</small>
      </div>
    </div>
  );
}
function Readiness() {
  const tr = useText();
  const { s, now } = useStudy(),
    m = metrics(s);
  const [info, show] = useState(false);
  return (
    <section className="panel readiness">
      <div className="board-title">
        <h2>{tr("Exam readiness")}</h2>
        <button
          className="iconbtn"
          aria-label={tr("How readiness works")}
          onClick={() => show(true)}
        >
          <Info size={18} />
        </button>
      </div>
      <Gauge percent={m.mastery} />
      <div className="read-numbers">
        <div>
          <strong>
            {m.read} <span>/ {cards.length}</span>
          </strong>
          <small>{tr("Topics read")}</small>
        </div>
        <div>
          <strong>
            {m.right} <span>/ {questions.length}</span>
          </strong>
          <small>{tr("Questions correct")}</small>
        </div>
      </div>
      <div className="exam-strip">
        <CalendarDays size={16} />
        <span>{tr("Dec 28, 2026")}</span>
        <b>{tr(leftText(daysLeft(now)))}</b>
      </div>
      {info && (
        <Dialog name={tr("Exam readiness")} close={() => show(false)}>
          <p>
            {tr("You’ve answered")}{" "}
            <b>
              {m.right} {tr("of")} {questions.length}
            </b>{" "}
            {tr("questions correctly on your latest marked attempts. That’s")}{" "}
            {m.mastery}
            {tr("% of the full practice bank.")}
          </p>
          <p>
            {tr(
              m.tried
                ? m.tried +
                    " tried · " +
                    m.missed +
                    " to revisit · " +
                    (questions.length - m.tried) +
                    " untried."
                : "Try a question to start measuring your recall.",
            )}{" "}
            {tr(
              "Self-marked work counts. XP and time spent studying have no effect on this measure.",
            )}
          </p>
          <p>
            {tr(
              "This tracks your coverage of the practice bank. Your actual exam may cover different material.",
            )}
          </p>
          <Action to="path">
            {tr("See lecture progress")} <ArrowRight size={16} />
          </Action>
        </Dialog>
      )}
    </section>
  );
}

function WeakAreas() {
  const tr = useText();
  const { s, now } = useStudy();
  const priority = priorities(s, now).filter(
    (u) => u.hard || u.missed || u.due,
  );
  if (!priority.length) return null;
  return (
    <section className="panel weak-box">
      <div className="board-title">
        <h2>
          {tr(
            priority.some((p) => p.missed || p.hard)
              ? "Weak areas"
              : "Due for review",
          )}
        </h2>
        <Target size={21} />
      </div>
      {priority.slice(0, 3).map((p) => (
        <Action
          key={p.u.id}
          to={
            p.missed
              ? "practice/missed/" + p.u.id
              : "flashcards/" + p.u.id + (p.hard ? "/difficult" : "")
          }
          className="weak-item"
        >
          <span>
            {tr(unitName(p.u.id))} · {tr(p.u.title)}
          </span>
          <b>{tr(p.reason)}</b>
          <ChevronRight size={17} />
        </Action>
      ))}
    </section>
  );
}

function QuickStudy() {
  const tr = useText();
  const { s, now } = useStudy();
  const due = cards.filter(
    (c) => !s.reviews[c.id] || s.reviews[c.id].due <= now,
  ).length;
  const tools: [string, Icon, string, string, string][] = [
    [
      "flashcards",
      SquareStack,
      "violet",
      "Flashcards",
      due ? due + " ready" : "All caught up",
    ],
    [
      "practice",
      NotebookPen,
      "green",
      "Practice bank",
      questions.length + " questions",
    ],
    [
      "mock/quick",
      Timer,
      "amber",
      "Quick challenge",
      s.mock && s.mock.phase !== "done" ? "Resume mock" : "5 min · 5 questions",
    ],
    ["lab", MonitorCog, "blue", "Visual lab", "6 simulations"],
  ];
  return (
    <section>
      <Heading title={tr("Quick study")} />
      <div className="quick">
        {tools.map(([path, Icon, tone, label, desc]) => (
          <Action key={path} to={path} className="panel quickcard">
            <Tile icon={Icon} tone={tone} />
            <ArrowUpRight size={18} className="chev" />
            <strong>{tr(label)}</strong>
            <small>{tr(desc)}</small>
          </Action>
        ))}
      </div>
    </section>
  );
}

function Steps() {
  const tr = useText();
  const { s } = useStudy(),
    next = nextTopic(s);
  return (
    <div className="steps">
      {units.map((u, i) => {
        const m = metrics(s, u.id),
          done = m.read === m.total,
          active = !done && next.unit === u.id;
        const Icon = done ? Check : unitIcons[i];
        return (
          <Action
            className={
              "station " +
              tones[i] +
              (done ? " learned" : active ? " current-stop" : "")
            }
            key={u.id}
            to={"path/" + u.id}
          >
            <span className="medallion">
              <Icon size={23} />
            </span>
            <small>{tr(shortNames[i])}</small>
            <span className="sr-only">
              {tr(unitName(u.id))} · {m.read} {tr("of")} {m.total} {tr("read")}
            </span>
          </Action>
        );
      })}
    </div>
  );
}
function ExamPractice() {
  const tr = useText();
  const icons = [Columns2, Binary, PenLine, ListChecks];
  return (
    <section className="priority-tools">
      <Heading title={tr("Exam practice")}>
        <div className="row wrap">
          <More to="practice/draw">{tr("Draw & explain")}</More>
          <More to="practice/review">{tr("Full review · 57")}</More>
          <More to="mock/exam">{tr("Mixed mock")}</More>
        </div>
      </Heading>
      <div className="quick">
        {prioritiesForExam.map(({ key, label }, i) => {
          const count = questions.filter((q) =>
            includesQuestion(q, key),
          ).length;
          return (
            <Action
              key={key}
              to={"practice/" + key}
              className="panel drill-card"
            >
              <Tile
                icon={icons[i]}
                tone={["violet", "green", "amber", "blue"][i]}
              />
              <span>
                <strong>{tr(label)}</strong>
                <small>
                  {count} {tr("questions")}
                </small>
              </span>
              <ChevronRight size={16} className="chev" />
            </Action>
          );
        })}
      </div>
    </section>
  );
}
export function Home() {
  const tr = useText();
  return (
    <div className="dashboard">
      <Welcome />
      <ExamPractice />
      <div className="boards">
        <Missions />
        <Readiness />
      </div>
      <WeakAreas />
      <section className="panel route-board">
        <div className="board-title">
          <h2>{tr("Learning path")}</h2>
          <More to="path">{tr("View path")}</More>
        </div>
        <Steps />
      </section>
      <QuickStudy />
    </div>
  );
}

export function Path({ uid }: { uid: number }) {
  const tr = useText();
  const { s, now, profile } = useStudy();
  const [chosen, choose] = useState(
    units.find((u) => u.id === uid)?.id ?? nextTopic(s).unit,
  );
  const openStation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (uid && openStation.current)
      openStation.current.scrollIntoView({ block: "start" });
  }, [uid]);
  const r = rank(s.journey),
    list = badges(s),
    cleared = units.filter((u) => metrics(s, u.id).progress === 100).length;
  return (
    <>
      <Heading
        title={tr("Your learning path")}
        sub={tr(
          cleared +
            " of 9 lectures complete · Study every topic to earn a check. Start anywhere.",
        )}
      >
        <Action to={nextRoute(s)}>
          <BookOpen size={17} />
          {tr("Continue studying")}
        </Action>
      </Heading>
      <div className="map-grid">
        <section className="trail">
          {units.map((u, i) => {
            const m = metrics(s, u.id),
              done = m.read === m.total,
              open = chosen === u.id,
              Icon = done ? Check : unitIcons[i];
            const count = questions.filter((q) => q.unit === u.id).length;
            const improved = trend(s, u.id);
            return (
              <div
                ref={open ? openStation : null}
                className={
                  "waypoint " +
                  tones[i] +
                  (done ? " learned" : "") +
                  (open ? " current-stop" : "")
                }
                key={u.id}
              >
                <span className="medallion">
                  <Icon size={22} />
                </span>
                <div className="panel">
                  <button
                    className="path-title"
                    aria-expanded={open}
                    onClick={() => choose(open ? 0 : u.id)}
                  >
                    <span className="grow">
                      <small>
                        {tr(unitName(u.id))} · {m.read}/{m.total} {tr("topics")}{" "}
                        {tr(done ? "· Complete" : "")}
                      </small>
                      <strong>{tr(u.title)}</strong>
                    </span>
                    <span>{m.progress}%</span>
                    <ChevronRight className="chev" size={17} />
                  </button>
                  {open && (
                    <div className="path-info">
                      <ProgressBar
                        label={tr(unitName(u.id) + " read")}
                        value={m.progress}
                      />
                      <div className="topic-links">
                        {cards
                          .filter((c) => c.unit === u.id)
                          .map((c) => (
                            <Action
                              to={"lectures/" + u.id + "/" + c.index}
                              key={c.id}
                              className="topic-stop"
                            >
                              {s.read.includes(c.id) ? (
                                <CheckCircle2 size={17} className="tick" />
                              ) : (
                                <span>{c.index + 1}</span>
                              )}
                              {tr(c.title)}
                              <ChevronRight size={15} className="chev" />
                            </Action>
                          ))}
                      </div>
                      <p>
                        {tr(
                          improved ??
                            m.right +
                              " of " +
                              count +
                              " questions correct · " +
                              m.missed +
                              " to revisit",
                        )}
                      </p>
                      <div className="row wrap">
                        <Action to={locationFor(s, u.id)}>
                          {tr(done ? "Revisit" : "Study")} {tr("lecture")}
                        </Action>
                        <Action
                          to={
                            "practice/" +
                            (m.missed ? "missed" : "unit") +
                            "/" +
                            u.id
                          }
                          className="secondary"
                        >
                          {tr(m.missed ? "Retry mistakes" : "Practice")}
                        </Action>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
        <div className="stack">
          <section className="panel rank-panel">
            <div className="row">
              <Trophy size={22} />
              <strong>
                {tr("Level")} {r.level} · {tr(r.title)}
              </strong>
            </div>
            <ProgressBar label={tr("Level progress")} value={r.pct} />
            <small>
              {r.total.toLocaleString()} {tr("XP ·")}{" "}
              {tr(
                r.next
                  ? r.next.min - r.total + " to " + r.next.title
                  : "Top level",
              )}
            </small>
            <button className="textlink" onClick={profile}>
              {tr("How to earn XP")} <ArrowRight size={16} />
            </button>
          </section>
          <section className="panel awards">
            <div className="board-title">
              <h2>{tr("Achievements")}</h2>
              <small>
                {list.filter((x) => x.done).length} / {list.length}
              </small>
            </div>
            <BadgeGrid />
          </section>
          <div className="panel rank-panel">
            <b>{tr("Today’s progress")}</b>
            <p>
              {completed(today(s.journey, now))}{" "}
              {tr(
                "of 3 missions complete. A fresh set starts at midnight in Cairo.",
              )}
            </p>
            <More to="home">{tr("View missions")}</More>
          </div>
        </div>
      </div>
    </>
  );
}
