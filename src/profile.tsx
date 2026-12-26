import { useText } from "@/src/locale";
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
import { skins } from "./music";

export function BadgeGrid() {
  const tr = useText();
  const { s, update } = useStudy();
  const icons = [Sparkles, BookMarked, RotateCcw, ShieldCheck, Trophy, Award];
  return (
    <div className="badge-grid">
      {badges(s).map(({ title, detail, done }, i) => {
        const Icon = icons[i];
        return (
          <div key={title} className="badge-prize">
            <div className={"badge-item" + (done ? " unlocked" : "")}>
              <span>
                <Icon size={20} />
              </span>
              <div>
                <strong>{tr(title)}</strong>
                <small>{tr(detail)}</small>
              </div>
              {done ? (
                <Check size={17} aria-label={tr("Earned")} />
              ) : (
                <span className="sr-only">{tr("Not earned yet")}</span>
              )}
            </div>
            <button
              className="skin-choice"
              disabled={!done}
              aria-pressed={s.skin === i + 1}
              onClick={() =>
                update((v) => ({ ...v, skin: v.skin === i + 1 ? 0 : i + 1 }))
              }
            >
              <span style={{ filter: skins[i + 1].filter }}>
                <Byte />
              </span>
              {tr(skins[i + 1].name)} ·{" "}
              {tr(
                done
                  ? s.skin === i + 1
                    ? "Restore original"
                    : "Equip"
                  : "Locked",
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function MemberBar() {
  const tr = useText();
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
        title={tr("View streak and XP")}
      >
        <span title={tr("Study streak")}>
          <Fire />
          {days}
          <span className="day-unit"> {tr(days === 1 ? "day" : "days")}</span>
        </span>
        <span title={tr("Experience points")}>
          <Bolt />
          {rank(s.journey).total.toLocaleString()} XP
        </span>
      </button>
      <button
        className="avatar"
        onClick={profile}
        aria-label={tr(
          initials
            ? initials + " · Personalize profile"
            : "Personalize profile",
        )}
        title={tr("Personalize profile")}
      >
        {initials || <Byte />}
      </button>
    </>
  );
}
export function LevelCard() {
  const tr = useText();
  const { s, profile } = useStudy(),
    r = rank(s.journey);
  return (
    <button className="level-card" onClick={profile}>
      <span className="row">
        <span className="star-shield">
          <Star size={16} fill="currentColor" />
        </span>
        <span>
          <small>
            {tr("Level")} {r.level}
          </small>
          <strong>{tr(r.title)}</strong>
        </span>
        <ChevronRight className="chev" size={16} />
      </span>
      <ProgressBar value={r.pct} label={tr("Level progress")} />
      <small>
        {r.total.toLocaleString()}
        {tr(r.next ? " / " + r.next.min.toLocaleString() : "")} XP
      </small>
    </button>
  );
}

export function Profile({ close }: { close: () => void }) {
  const tr = useText();
  const { s, update, now, notice } = useStudy(),
    r = rank(s.journey);
  const [name, edit] = useState(s.name);
  const days = streak(s.days, now);
  const current = cairoDay(now);
  return (
    <Dialog name={tr("Study profile")} close={close} style="profile">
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
          {tr("Display name")} <small>{tr("· Optional")}</small>
          <input
            placeholder={tr("Your first name")}
            autoComplete="off"
            maxLength={24}
            value={name}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <button className="primary" type="submit">
          {tr("Save")}
        </button>
      </form>
      <small>
        {tr(
          "Your profile stays in this browser. It’s included in your progress backup.",
        )}
      </small>
      <div className="week">
        <strong className="row">
          <Fire />
          {days}
          {tr("-day streak")}
        </strong>
        <div className="days">
          {Array.from({ length: 7 }, (_, i) => {
            const day = current - 6 + i,
              studied = s.days.includes(String(day));
            return (
              <div key={day} className={studied ? "studied" : ""}>
                <small>
                  {tr(
                    i === 6
                      ? "Today"
                      : new Date(day * 86400000).toLocaleDateString("en-GB", {
                          weekday: "short",
                          timeZone: "UTC",
                        }),
                  )}
                </small>
                <span>
                  {studied ? (
                    <Check size={15} aria-label={tr("Studied")} />
                  ) : (
                    <span aria-label={tr("No activity")}>–</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
        <small>
          {tr(
            "Read a topic, rate a card or submit an answer to count a day. Days reset at midnight in Cairo.",
          )}
        </small>
      </div>
      <div className="stack smallgap">
        <div className="row spread">
          <strong>
            {tr("Level")} {r.level} · {tr(r.title)}
          </strong>
          <b className="row">
            <Bolt />
            {r.total} XP
          </b>
        </div>
        <ProgressBar value={r.pct} label={tr("Level progress")} />
        <small>
          {tr(
            r.next
              ? r.next.min - r.total + " XP until " + r.next.title
              : "You reached the highest level.",
          )}
        </small>
        <details>
          <summary>{tr("How to earn XP")}</summary>
          <p>
            {tr(
              "Earn 10 XP for each new topic and 5 for each new card. A question earns 2 XP for the first answer and 8 for the first correct response. Skips and blanks earn nothing.",
            )}
          </p>
          <p>
            {tr(
              "Each daily mission adds its displayed bonus once, even if you’ve studied those items before. Rate different cards and try different questions. In mock exams, credit is added after all grading is complete.",
            )}
          </p>
          {levels.map((l, i) => (
            <div className="row spread level-row" key={l.title}>
              <span>
                {i + 1} · {tr(l.title)}
              </span>
              <b>{l.min} XP</b>
            </div>
          ))}
        </details>
      </div>
      <More to="path">{tr("View achievements")}</More>
    </Dialog>
  );
}

export function Celebration({ event }: { event: Reward }) {
  const tr = useText();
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
        <b>{tr(event.title)}</b>
        {event.detail && <small>{tr(event.detail)}</small>}
      </div>
      {event.amount > 0 && <strong>+{event.amount} XP</strong>}
    </div>
  );
}
