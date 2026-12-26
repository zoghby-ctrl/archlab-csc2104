import { useState } from "react";
import {
  Award,
  BookMarked,
  Check,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import { cairoDay, streak } from "./study";
import { useStudy, Dialog, ProgressBar, More } from "./context";
import { levels, badges, rank, type Reward } from "./rewards";
import { Byte } from "./byte";
import { Fire, Bolt } from "./icons";

export function BadgeGrid() {
  const { s } = useStudy();
  const icons = [Sparkles, BookMarked, RotateCcw, ShieldCheck, Trophy, Award];
  return (
    <div className="badge-grid">
      {badges(s).map(({ title, detail, done }, i) => {
        const Icon = icons[i];
        return (
          <div key={title} className={"badge-item" + (done ? " unlocked" : "")}>
            <span>
              <Icon size={20} />
            </span>
            <div>
              <strong>{title}</strong>
              <small>{detail}</small>
            </div>
            {done ? (
              <Check size={17} aria-label="Earned" />
            ) : (
              <span className="sr-only">Not earned yet</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function MemberBar() {
  const { s, profile, now } = useStudy();
  const days = now ? streak(s.days, now) : 0;
  const initials = s.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join("")
    .toUpperCase();
  return (
    <>
      <button
        className="activity-btn"
        onClick={profile}
        title="View streak and XP"
      >
        <span title="Study streak">
          <Fire />
          {days}
          <span className="day-unit"> {days === 1 ? "day" : "days"}</span>
        </span>
        <span title="Experience points">
          <Bolt />
          {rank(s.journey).total.toLocaleString()} XP
        </span>
      </button>
      <button
        className="avatar"
        onClick={profile}
        aria-label={
          initials ? initials + " · Personalize profile" : "Personalize profile"
        }
        title="Personalize profile"
      >
        {initials || <Byte />}
      </button>
    </>
  );
}
export function LevelCard() {
  const { s, profile } = useStudy(),
    r = rank(s.journey);
  return (
    <button className="level-card" onClick={profile}>
      <span className="row">
        <span className="star-shield">
          <Star size={16} fill="currentColor" />
        </span>
        <span>
          <small>Level {r.level}</small>
          <strong>{r.title}</strong>
        </span>
        <ChevronRight className="chev" size={16} />
      </span>
      <ProgressBar value={r.pct} label="Level progress" />
      <small>
        {r.total.toLocaleString()}
        {r.next ? " / " + r.next.min.toLocaleString() : ""} XP
      </small>
    </button>
  );
}

export function Profile({ close }: { close: () => void }) {
  const { s, update, now, notice } = useStudy(),
    r = rank(s.journey);
  const [name, edit] = useState(s.name);
  const days = streak(s.days, now);
  const current = cairoDay(now);
  return (
    <Dialog name="Study profile" close={close} style="profile">
      <form
        className="edit-name"
        onSubmit={(e) => {
          e.preventDefault();
          update((v) => ({ ...v, name: name.trim() }));
          close();
          notice("Profile saved");
        }}
      >
        <label>
          Display name <small>· Optional</small>
          <input
            placeholder="Your first name"
            autoComplete="off"
            maxLength={24}
            value={name}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <button className="primary" type="submit">
          Save
        </button>
      </form>
      <small>
        Your profile stays in this browser. It’s included in your progress
        backup.
      </small>
      <div className="week">
        <strong className="row">
          <Fire />
          {days}-day streak
        </strong>
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => {
            const day = current - 6 + i,
              studied = s.days.includes(String(day));
            return (
              <div key={day} className={studied ? "studied" : ""}>
                <small>
                  {i === 6
                    ? "Today"
                    : new Date(day * 86400000).toLocaleDateString("en-GB", {
                        weekday: "short",
                        timeZone: "UTC",
                      })}
                </small>
                <span>
                  {studied ? (
                    <Check size={15} aria-label="Studied" />
                  ) : (
                    <span aria-label="No activity">–</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
        <small>
          Read a topic, rate a card or submit an answer to count a day. Days
          reset at midnight in Cairo.
        </small>
      </div>
      <div className="stack smallgap">
        <div className="row spread">
          <strong>
            Level {r.level} · {r.title}
          </strong>
          <b className="row">
            <Bolt />
            {r.total} XP
          </b>
        </div>
        <ProgressBar value={r.pct} label="Level progress" />
        <small>
          {r.next
            ? r.next.min - r.total + " XP until " + r.next.title
            : "You reached the highest level."}
        </small>
        <details>
          <summary>How to earn XP</summary>
          <p>
            Earn 10 XP for each new topic and 5 for each new card. A question
            earns 2 XP for the first answer and 8 for the first correct
            response. Skips and blanks earn nothing.
          </p>
          <p>
            Each daily mission adds its displayed bonus once, even if you’ve
            studied those items before. Rate different cards and try different
            questions. In mock exams, credit is added after all grading is
            complete.
          </p>
          {levels.map((l, i) => (
            <div className="row spread level-row" key={l.title}>
              <span>
                {i + 1} · {l.title}
              </span>
              <b>{l.min} XP</b>
            </div>
          ))}
        </details>
      </div>
      <More to="path">View achievements</More>
    </Dialog>
  );
}

export function Celebration({ event }: { event: Reward }) {
  return (
    <div role="status" className={"prize" + (event.big ? " major" : "")}>
      {event.big ? (
        <>
          <div aria-hidden="true" className="burst">
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + 20 * i + "deg)" }} />
            ))}
          </div>
          <Byte mood="joy" />
        </>
      ) : (
        <Zap size={18} fill="currentColor" />
      )}
      <div>
        <b>{event.title}</b>
        {event.detail && <small>{event.detail}</small>}
      </div>
      {event.amount > 0 && <strong>+{event.amount} XP</strong>}
    </div>
  );
}
