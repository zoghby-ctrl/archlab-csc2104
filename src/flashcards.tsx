import { useText } from "@/src/locale";
import { useState, useEffect } from "react";
import { ArrowRight, RotateCcw, SquareStack } from "lucide-react";
import { cards, units, unitName, cardById } from "@/content";
import { useStudy, Heading, Save, Source, ProgressBar, More } from "./context";
import { rate, type Rating, weak } from "./study";
import { studyCard, today } from "./rewards";
const labels: Rating[] = ["Again", "Hard", "Good", "Easy"];
export function Flashcards({
  uid,
  difficult,
  mission,
}: {
  uid: number;
  difficult: boolean;
  mission: boolean;
}) {
  const tr = useText();
  const { s, now, update, notice } = useStudy();
  const [scope, change] = useState(units.some((u) => u.id === uid) ? uid : 0),
    [mode, choose] = useState(
      mission ? "Daily mission" : difficult ? "Difficult" : "Ready to study",
    );
  const [back, flip] = useState(false),
    [count, tally] = useState(0),
    [skipped, skip] = useState<string[]>([]);
  const pool = cards.filter((c) => !scope || c.unit === scope);
  const done = pool.filter((c) => s.reviews[c.id]).length;
  const ready = pool.filter(
    (c) => !s.reviews[c.id] || s.reviews[c.id].due <= now,
  );
  const seen = today(s.journey, now).rated;
  const list = (
    mode === "Daily mission"
      ? pool.filter((c) => seen.length < 5 && !seen.includes(c.id))
      : mode === "Ready to study"
        ? ready
        : mode === "Difficult"
          ? pool.filter((c) => weak(s.reviews[c.id]))
          : pool
  )
    .filter((c) => mode === "Ready to study" || !skipped.includes(c.id))
    .sort(
      (a, b) =>
        (s.reviews[a.id]?.due ?? Infinity) - (s.reviews[b.id]?.due ?? Infinity),
    );
  const [active, focus] = useState("");
  const c = cardById(active) ?? list[0];
  function reset() {
    flip(false);
    focus("");
    skip([]);
    tally(0);
  }
  function interval(r: Rating) {
    const d = rate(s.reviews[c.id], r, now).days;
    return d
      ? d + (d === 1 ? " day" : " days")
      : r === "Hard"
        ? "10 min"
        : "1 min";
  }
  function record(r: Rating, at: number) {
    const str = interval(r);
    update(
      (v) =>
        studyCard(
          {
            ...v,
            reviews: { ...v.reviews, [c.id]: rate(v.reviews[c.id], r, at) },
          },
          c.id,
          at,
        ),
      true,
    );
    skip([...skipped, c.id]);
    focus("");
    flip(false);
    tally(count + 1);
    notice("Next review in " + str);
  }
  useEffect(() => {
    const shortcuts = (e: KeyboardEvent) => {
      if (
        !c ||
        document.querySelector("dialog[open], .timer-only") ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.repeat ||
        (e.target instanceof Element &&
          e.target.closest("select,textarea,input,[contenteditable]"))
      )
        return;
      if (
        e.code === "Space" &&
        !back &&
        !(e.target instanceof Element && e.target.closest("a,button"))
      ) {
        e.preventDefault();
        focus(c.id);
        flip(true);
      }
      if (back && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        record(labels[Number(e.key) - 1], Date.now());
      }
    };
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  });
  const soonest = Math.min(
    ...pool.map((c) => s.reviews[c.id]?.due ?? Infinity),
  );
  return (
    <div className="runner stack">
      <Heading
        title={tr("Active recall")}
        sub={tr("Answer from memory, then rate how easily you recalled it.")}
      />
      <div className="row wrap filters">
        <label>
          {tr("Deck")}
          <select
            value={scope}
            onChange={(e) => {
              change(+e.target.value);
              reset();
            }}
          >
            <option value={0}>{tr("All lectures")}</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {tr(unitName(u.id))} · {tr(u.title)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tr("Review")}
          <select
            value={mode}
            onChange={(e) => {
              choose(e.target.value);
              reset();
            }}
          >
            {[
              "Ready to study",
              "Difficult",
              "All cards",
              ...(mission ? ["Daily mission"] : []),
            ].map((k) => (
              <option key={k} value={k}>
                {tr(k)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="row spread">
        <small>
          {done} / {pool.length} {tr("cards studied")}
        </small>
        <small>
          {tr(
            mode === "Daily mission"
              ? Math.min(seen.length, 5) + " / 5 today"
              : ready.length + " ready · " + count + " ratings this visit",
          )}
        </small>
      </div>
      <ProgressBar
        value={(100 * done) / pool.length}
        label={tr("Cards studied")}
      />
      {c ? (
        <>
          <div className="panel flash pad stack" key={c.id}>
            <div className="row spread">
              <Source id={c.unit} p={c.p} />
              <Save id={c.id} />
            </div>
            <div className="flashface" key={String(back)} aria-live="polite">
              <small>{tr(back ? "Answer" : c.title)}</small>
              <h2>{tr(back ? c.back : c.front)}</h2>
              {back && <p>{tr(c.detail)}</p>}
            </div>
            {!back ? (
              <button
                className="primary"
                onClick={() => {
                  focus(c.id);
                  flip(true);
                }}
              >
                {tr("Reveal answer")} <ArrowRight size={17} />
              </button>
            ) : (
              <>
                <b>{tr("How did it feel?")}</b>
                <div className="ratings">
                  {labels.map((r) => (
                    <button key={r} onClick={() => record(r, Date.now())}>
                      {tr(r)}
                      <small>{interval(r)}</small>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <small className="shortcuts">
            {tr(
              "Space reveals the card. Rate it with 1 for Again, 2 for Hard, 3 for Good or 4 for Easy.",
            )}
          </small>
          <div className="row spread">
            <More to={"lectures/" + c.unit + "/" + c.index}>
              {tr("Open topic")}
            </More>
            {back && (
              <button className="textlink" onClick={() => flip(false)}>
                <RotateCcw size={16} />
                {tr("See prompt")}
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="empty panel">
          <SquareStack size={34} />
          <h3>
            {tr(
              mode === "Daily mission" && seen.length >= 5
                ? "Mission complete"
                : mode === "Difficult" && !count
                  ? "No difficult cards"
                  : mode === "Ready to study"
                    ? "All caught up"
                    : "Deck complete",
            )}
          </h3>
          <p>
            {tr(
              mode === "Daily mission"
                ? "Choose another review mode or return to your dashboard."
                : mode === "Ready to study"
                  ? "Next review " + new Date(soonest).toLocaleString("en-GB")
                  : mode === "Difficult"
                    ? "Cards rated Again or Hard appear here."
                    : "You have seen every card in this set.",
            )}
          </p>
          <button
            className="secondary"
            onClick={() => {
              choose("All cards");
              reset();
            }}
          >
            {tr("Study all cards")}
          </button>
        </div>
      )}
    </div>
  );
}
