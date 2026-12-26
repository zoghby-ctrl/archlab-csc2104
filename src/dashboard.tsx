import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  Cpu,
  Flame,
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
  Zap,
  Target,
  MoonStar,
} from "lucide-react";
import { cards, cardById, questions, units, unitName } from "@/content";
import { metrics, daysLeft, priorities, streak, locationFor } from "./study";
import {
  useStudy,
  Tile,
  Action,
  Heading,
  More,
  ProgressBar,
  type Icon,
} from "./context";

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
                {unitName(u.id)} <span>·</span> {u.topics.length} topics
              </small>
              <strong>{u.title}</strong>
            </span>
            <span className="rowmeter">
              <ProgressBar
                value={m.progress}
                label={unitName(u.id) + " read"}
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
  return (
    <>
      <Heading
        title="Course lectures"
        sub="Nine lecture files, in course order. Mark each topic as read to track your progress."
      />
      <UnitRows />
      <p className="fine">
        Lectures 5 and 6 share one file. No Lecture 9 PDF was supplied. Page
        links use PDF page numbers, including covers and notes.
      </p>
    </>
  );
}
function Ring({ percent }: { percent: number }) {
  return (
    <div className="ring">
      <svg viewBox="0 0 92 92" aria-hidden="true">
        <circle cx="46" cy="46" r="40" />
        <circle
          cx="46"
          cy="46"
          r="40"
          pathLength="100"
          strokeDasharray={percent + " 100"}
          strokeLinecap={percent ? "round" : "butt"}
        />
      </svg>
      <b>{percent}%</b>
    </div>
  );
}
export function Home() {
  const { s, now } = useStudy();
  const m = metrics(s);
  const left = daysLeft(now);
  const last = cardById(s.last);
  const next =
    last && !s.read.includes(last.id)
      ? last
      : (cards.find((c) => c.unit === last?.unit && !s.read.includes(c.id)) ??
        cards.find((c) => !s.read.includes(c.id)));
  const days = streak(s.days, now);
  const due = cards.filter(
    (c) => !s.reviews[c.id] || s.reviews[c.id].due <= now,
  ).length;
  const priority = priorities(s, now)[0];
  const tools: [string, Icon, string, string, string][] = [
    [
      "flashcards",
      SquareStack,
      "violet",
      "Flashcards",
      due ? due + " cards ready" : "All caught up",
    ],
    [
      "practice",
      NotebookPen,
      "green",
      "Practice bank",
      questions.length + " questions",
    ],
    [
      "mock",
      Timer,
      "amber",
      "Mock exams",
      s.mock && s.mock.phase !== "done" ? "Resume exam" : "Timed or untimed",
    ],
    ["lab", MonitorCog, "blue", "Visual lab", "Interactive diagrams"],
  ];
  const hasIssue = priority.missed || priority.hard;
  return (
    <div className="dashboard">
      <section className="hero">
        <div className="chipart" />
        <div className="heroText">
          <div className="course">
            <GraduationCap size={19} strokeWidth={2.1} />
            ECU <i /> CSC2104
          </div>
          <h2>Computer Architecture</h2>
          <div className="examdate">
            <CalendarDays size={17} />
            Final exam <span>·</span> Dec 28, 2026{" "}
            <b>
              {left < 0
                ? "Exam passed"
                : left === 0
                  ? "Today"
                  : left === 1
                    ? "1 day left"
                    : left + " days left"}
            </b>
          </div>
          <div className="row actions">
            <Action
              to={next ? "lectures/" + next.unit + "/" + next.index : "final"}
            >
              {!next
                ? "Review course"
                : s.last || s.read.length
                  ? "Continue studying"
                  : "Start studying"}
              <ArrowRight size={18} />
            </Action>
            <Action to="final" className="secondary glass">
              <MoonStar size={17} />
              Final night
            </Action>
          </div>
        </div>
      </section>
      {s.mock && s.mock.phase !== "done" && (
        <Action to="mock" className="resume">
          <Timer size={18} />
          Resume mock exam <ArrowRight size={16} />
        </Action>
      )}
      <section>
        <Heading title="Quick study" />
        <div className="quick">
          {tools.map(([path, Icon, tone, label, desc]) => (
            <Action key={path} to={path} className="panel quickcard">
              <Tile icon={Icon} tone={tone} />
              <ArrowUpRight size={18} className="chev" />
              <strong>{label}</strong>
              <small>{desc}</small>
            </Action>
          ))}
        </div>
      </section>
      <div className="lower">
        <section>
          <Heading title="Lecture progress">
            <More to="lectures">View all</More>
          </Heading>
          <UnitRows limit={4} />
        </section>
        <section>
          <Heading title="Study overview" />
          <div className="panel stats">
            <div className="row mastery">
              <Ring percent={m.mastery} />
              <div>
                <strong>Overall mastery</strong>
                <small>
                  {m.right} of {questions.length} questions correct
                </small>
              </div>
            </div>
            <div className="row stat">
              <Flame className="fire" size={19} />
              <span>Study streak</span>
              <b>
                {days} {days === 1 ? "day" : "days"}
              </b>
            </div>
            <div className="row stat">
              <BookOpen className="book" size={19} />
              <span>Topics read</span>
              <b>
                {m.read} / {cards.length}
              </b>
            </div>
            <div className="row stat">
              <CheckCheck className="tick" size={19} />
              <span>Questions tried</span>
              <b>
                {m.tried} / {questions.length}
              </b>
            </div>
          </div>
          <Action
            to={
              hasIssue
                ? priority.missed
                  ? "practice/missed/" + priority.u.id
                  : "flashcards/" + priority.u.id + "/difficult"
                : priority.due
                  ? "flashcards/" + priority.u.id
                  : m.read === m.total
                    ? "practice"
                    : locationFor(s, priority.u.id)
            }
            className="panel nextup"
          >
            <span>
              <span className="row">
                {hasIssue ? <Target size={18} /> : <Zap size={17} />}{" "}
                {hasIssue ? "Weak areas" : "Up next"}
              </span>
              <strong>
                {unitName(priority.u.id)} · {priority.reason}
              </strong>
            </span>
            <ChevronRight size={18} />
          </Action>
        </section>
      </div>
    </div>
  );
}
