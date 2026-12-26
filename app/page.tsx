"use client";
import { useText } from "@/src/locale";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  BookOpen,
  Bookmark,
  CloudCheck,
  LayoutGrid,
  Menu,
  MonitorCog,
  Moon,
  MoonStar,
  NotebookPen,
  Printer,
  Search,
  Settings2,
  SquareStack,
  Sun,
  Timer,
  WifiOff,
  ArrowRight,
  Route,
} from "lucide-react";
import { units, unitById, cards, unitName, questions } from "@/content";
import {
  Study,
  Action,
  Dialog,
  Slide,
  type Icon,
  type Page,
  useStudy,
} from "@/src/context";
import {
  initial,
  parseStore,
  storageKey,
  previousKey,
  submit,
  type Progress,
} from "@/src/study";
import { Home, Explorer, Path } from "@/src/dashboard";
import { Profile, MemberBar, LevelCard, Celebration } from "@/src/profile";
import { FocusBar, FocusDialog, FocusShortcut, Quiet } from "@/src/focus";
import { expire } from "@/src/pomodoro";
import { reward, type Reward } from "@/src/rewards";
import { Lesson, Bookmarks, Pack, Results, FinalNight } from "@/src/notes";
import { Flashcards } from "@/src/flashcards";
import { Labs } from "@/src/labs";
import { Quiz } from "@/src/quiz";
import { basePath, hasSlides } from "@/src/config";
import { Music, playCue, skins } from "@/src/music";
import { Language, arabic } from "@/src/locale";
import { examGrade, score } from "@/src/study";

const pages: [string, string, Icon][] = [
  ["home", "Dashboard", LayoutGrid],
  ["path", "Learning path", Route],
  ["lectures", "Lectures", BookOpen],
  ["flashcards", "Flashcards", SquareStack],
  ["practice", "Practice bank", NotebookPen],
  ["mock", "Mock exams", Timer],
  ["lab", "Visual lab", MonitorCog],
  ["final", "Final night", MoonStar],
  ["bookmarks", "Bookmarks", Bookmark],
  ["pack", "Revision pack", Printer],
];
function Navigation({ area }: { area: string }) {
  const tr = useText();
  const { s, go } = useStudy();
  return (
    <nav aria-label={tr("Study navigation")}>
      {pages.map(([key, label, Icon], i) => (
        <div key={key}>
          {(i === 0 || key === "final") && (
            <div className="navtitle">{tr(i === 0 ? "Study" : "Revision")}</div>
          )}
          <a
            href={"#" + key}
            aria-current={area === key ? "page" : undefined}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                go(key);
              }
            }}
          >
            <Icon size={19} strokeWidth={area === key ? 2.2 : 1.85} />
            {tr(label)}
            {key === "bookmarks" && s.saved.length > 0 && (
              <b>{s.saved.length}</b>
            )}
          </a>
        </div>
      ))}
    </nav>
  );
}
function Finder({ close }: { close: () => void }) {
  const tr = useText();
  const [q, edit] = useState("");
  const terms = q.toLowerCase().trim().split(/\s+/);
  function fits(text: string) {
    return terms.every((x) => text.toLowerCase().includes(x));
  }
  const ids = q.trim()
    ? [
        ...cards
          .filter((c) =>
            fits(
              [
                unitName(c.unit),
                unitById(c.unit).title,
                c.title,
                c.front,
                c.back,
                c.detail,
                arabic(c.title),
                arabic(c.front),
                arabic(c.back),
              ].join(" "),
            ),
          )
          .map((c) => c.id),
        ...questions
          .filter((t) =>
            fits(
              [
                unitName(t.unit),
                t.text,
                t.answer,
                t.why,
                arabic(t.text),
                arabic(t.answer),
                arabic(t.why),
              ].join(" "),
            ),
          )
          .map((t) => t.id),
      ]
    : [];
  return (
    <Dialog name={tr("Search course")} close={close} style="finder">
      <input
        type="search"
        placeholder={tr("Search topics and questions")}
        aria-label={tr("Search course")}
        data-autofocus
        value={q}
        onChange={(e) => edit(e.target.value)}
      />
      {!q.trim() ? (
        <div className="stack smallgap">
          <small>{tr("Jump to a lecture")}</small>
          {units.map((u) => (
            <Action key={u.id} to={"lectures/" + u.id} className="searchrow">
              {tr(unitName(u.id))} · {tr(u.title)}
              <ArrowRight size={15} />
            </Action>
          ))}
        </div>
      ) : (
        <>
          <small role="status">
            {tr(
              ids.length
                ? ids.length + " results"
                : "No matches. Try a register name or a shorter term.",
            )}
          </small>
          <Results ids={ids} />
        </>
      )}
    </Dialog>
  );
}
function Content({ route }: { route: string }) {
  const [area, arg, part] = route.split("/");
  const u = unitById(+arg);
  switch (area) {
    case "path":
      return <Path uid={+arg} />;
    case "lectures":
      return u ? (
        <Lesson u={u} index={u.topics[+part] ? +part : 0} />
      ) : (
        <Explorer />
      );
    case "flashcards":
      return (
        <Flashcards
          uid={+arg}
          difficult={part === "difficult"}
          mission={part === "daily"}
        />
      );
    case "practice":
    case "mock":
      return <Quiz mode={area} filter={arg} part={part} />;
    case "lab":
      return <Labs unit={+arg} solve={part === "solve"} />;
    case "bookmarks":
      return <Bookmarks />;
    case "pack":
      return <Pack start={arg} />;
    case "final":
      return <FinalNight />;
    default:
      return <Home />;
  }
}
const offlineText = {
  pending: "Preparing offline access",
  core: "Study tools offline",
  ready: "Offline ready",
  dev: "Local study mode",
  error: "Offline setup failed",
};
type Offline = keyof typeof offlineText;
export default function App() {
  const [s, set] = useState<Progress>(initial),
    [route, navigate] = useState("home"),
    [now, tick] = useState(0);
  const [sheet, show] = useState(""),
    [source, open] = useState<Page | null>(null);
  const [state, status] = useState<Offline>("pending"),
    [award, celebrate] = useState<(Reward & { at: number }) | null>(null),
    [toast, say] = useState(""),
    [error, warn] = useState("");
  const live = useRef<Progress>(initial),
    mounted = useRef(false),
    timeout = useRef(0),
    rewardTimer = useRef(0);
  const notice = useCallback((text: string) => {
    say(text);
    clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => say(""), 2400);
  }, []);
  const update = useCallback(
    (fn: (v: Progress) => Progress, activity = false) => {
      if (!mounted.current) return;
      const v = fn(live.current);
      if (live.current === v) return;
      if (activity) {
        const at = Date.now(),
          event = reward(live.current, v, at);
        const completed =
          v.mock?.phase === "done" && live.current.mock?.phase !== "done";
        const success =
          completed &&
          v.mock &&
          examGrade(score(v.mock), v.mock.ids.length).good;
        if (v.effects && (success || (!completed && event?.big)))
          playCue(success ? "success" : "chime", v.volume);
        if (event) {
          clearTimeout(rewardTimer.current);
          celebrate({ ...event, at });
          rewardTimer.current = window.setTimeout(
            () => celebrate(null),
            event.big ? 3200 : 1800,
          );
        }
      }
      live.current = v;
      set(v);
      try {
        localStorage.setItem(storageKey, JSON.stringify(v));
      } catch {
        warn("Storage unavailable. Progress will last only for this tab.");
      }
    },
    [],
  );
  const go = useCallback((path: string) => {
    show("");
    open(null);
    if (location.hash.slice(1) === path) window.scrollTo(0, 0);
    else location.hash = path;
  }, []);
  useEffect(() => {
    function navigateHash() {
      const hash = location.hash.slice(1) || "home";
      navigate(hash);
      show("");
      open(null);
      window.scrollTo(0, 0);
      document.title =
        (pages.find((p) => p[0] === hash.split("/")[0])?.[1] ?? "Dashboard") +
        " · ArchLab";
      document.getElementById("view")?.focus({ preventScroll: true });
    }
    function check() {
      const ms = Date.now();
      tick((old) =>
        Math.floor(old / 10000) === Math.floor(ms / 10000) ? old : ms,
      );
      const test = live.current.mock;
      const timer = live.current.timer;
      if (timer.status === "running" && timer.end <= ms)
        update((p) => ({ ...p, timer: expire(p.timer, ms) }));
      if (
        test &&
        test.phase === "answer" &&
        test.deadline &&
        test.deadline <= ms
      ) {
        update((p) => submit(p, test, ms), true);
        notice("Time is up. Exam submitted.");
      }
    }
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open(null);
        show("search");
      }
    }
    function load() {
      try {
        live.current = parseStore(
          localStorage.getItem(storageKey) ?? localStorage.getItem(previousKey),
        );
        set(live.current);
      } catch {
        warn(
          "Saved progress could not be read. This session uses a fresh study record.",
        );
      }
    }
    function sync(e: StorageEvent) {
      if (e.key === storageKey) load();
    }
    function init() {
      mounted.current = true;
      load();
      check();
      navigateHash();
    }
    init();
    const interval = setInterval(check, 500);
    window.addEventListener("hashchange", navigateHash);
    window.addEventListener("keydown", key);
    window.addEventListener("storage", sync);
    document.addEventListener("visibilitychange", check);
    function message(e: MessageEvent) {
      if (e.data === "ready" || e.data === "core" || e.data === "error")
        status(e.data);
    }
    if (location.protocol === "file:") {
      queueMicrotask(() => status("ready"));
    } else if (
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.addEventListener("message", message);
      navigator.serviceWorker
        .register(basePath + "/sw.js", { scope: basePath + "/" })
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => reg.active?.postMessage("status"))
        .catch(() => status("error"));
    } else queueMicrotask(() => status("dev"));
    return () => {
      mounted.current = false;
      clearInterval(interval);
      clearTimeout(timeout.current);
      clearTimeout(rewardTimer.current);
      window.removeEventListener("hashchange", navigateHash);
      window.removeEventListener("keydown", key);
      window.removeEventListener("storage", sync);
      document.removeEventListener("visibilitychange", check);
      navigator.serviceWorker?.removeEventListener("message", message);
    };
  }, [update, notice]);
  const [area, title] =
      pages.find((p) => p[0] === route.split("/")[0]) ?? pages[0],
    dark = s.theme === "dark",
    minimal = s.timer.minimal && s.timer.status !== "idle",
    quiet = minimal && (s.timer.quiet || s.timer.phase === "break");
  const toggle = () =>
    update((v) => ({ ...v, theme: v.theme === "dark" ? "light" : "dark" }));
  const ar = s.language === "ar";
  useEffect(() => {
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.title = (ar ? arabic(title) : title) + " · ArchLab";
  }, [ar, title, route]);
  const tr = ar ? arabic : (v: string) => v;
  const prefs = (
    <button className="prefs" onClick={() => show("settings")}>
      <Settings2 size={19} />
      {tr("Study settings")}
    </button>
  );
  return (
    <Language.Provider value={ar}>
      <Study.Provider
        value={{
          s,
          now,
          update,
          go,
          notice,
          open,
          focus: () => show("focus"),
          profile: () => show("profile"),
        }}
      >
        <div
          data-motion={s.motion ? "on" : "off"}
          data-backdrop={s.backdrop}
          style={{ "--skin": skins[s.skin].filter } as React.CSSProperties}
          className={
            "app " +
            s.theme +
            (minimal ? " minimal" : "") +
            (quiet ? " timer-only" : "")
          }
        >
          <div
            className="backdrop"
            data-still={area === "mock" || s.timer.status !== "idle"}
            aria-hidden="true"
          />
          <a
            className="skip"
            href="#view"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("view")?.focus();
            }}
          >
            {tr("Skip to content")}
          </a>
          <aside className="sidebar">
            <Action className="brand" to="home">
              <span />
              ArchLab <b>2.0</b>
            </Action>
            <Navigation area={area} />
            <div className="sidefoot">
              <LevelCard />
              {prefs}
              <div className="offline">
                {state === "ready" || state === "core" ? (
                  <CloudCheck className="tick" size={17} />
                ) : (
                  <WifiOff size={17} />
                )}
                {tr(offlineText[state])}
              </div>
            </div>
          </aside>
          <div className="workspace">
            <FocusBar />
            <header>
              <div className="headerinner">
                <button
                  aria-label={tr("Open navigation")}
                  className="iconbtn burger"
                  onClick={() => show("menu")}
                >
                  <Menu size={22} />
                </button>
                <h1>{tr(title)}</h1>
                <button
                  title={tr("Search course")}
                  aria-keyshortcuts="Control+k Meta+k"
                  className="search"
                  onClick={() => show("search")}
                >
                  <Search size={18} />
                  <span>{tr("Search course")}</span>
                  <kbd aria-hidden="true">{tr("Ctrl K")}</kbd>
                </button>
                <FocusShortcut />
                <Music />
                <button
                  className="lang-switch"
                  lang={ar ? "en" : "ar"}
                  onClick={() =>
                    update((v) => ({ ...v, language: ar ? "en" : "ar" }))
                  }
                >
                  {ar ? "English" : "العربية"}
                </button>
                <MemberBar />
                <button
                  className="iconbtn theme"
                  onClick={toggle}
                  aria-label={tr(dark ? "Use light theme" : "Use dark theme")}
                >
                  {dark ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>
            </header>
            {quiet && <Quiet />}
            <main id="view" tabIndex={-1}>
              {error && <p role="alert">{error}</p>}
              {now ? (
                <div key={route} className="screen">
                  <Content route={route} />
                </div>
              ) : (
                <div className="preparing" role="status">
                  {tr("Opening course…")}
                </div>
              )}
            </main>
            {!ar && area === "home" && !minimal && (
              <footer className="credit" lang="en" dir="ltr">
                <i>Made by Ahmed El Zoghby</i> ·{" "}
                <a
                  href="https://github.com/zoghby-ctrl/archlab-csc2104/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  MIT License
                </a>
              </footer>
            )}
          </div>
          {sheet === "menu" && (
            <Dialog style="drawer" name={tr("ArchLab")} close={() => show("")}>
              <Navigation area={area} />
              <LevelCard />
              {prefs}
              <small>{tr(offlineText[state])}</small>
            </Dialog>
          )}
          {sheet === "search" && <Finder close={() => show("")} />}
          {sheet === "focus" && (
            <FocusDialog close={() => show("")} home={area === "home"} />
          )}
          {sheet === "profile" && <Profile close={() => show("")} />}
          {sheet === "settings" && (
            <Dialog name={tr("Study settings")} close={() => show("")}>
              <button className="textlink" onClick={() => show("profile")}>
                {tr("Personalize profile")} <ArrowRight size={16} />
              </button>
              <div className="row spread">
                <b>{tr("Appearance")}</b>
                <button className="secondary" onClick={toggle}>
                  {tr(dark ? "Use light theme" : "Use dark theme")}
                </button>
              </div>
              <div
                className="backgrounds"
                role="group"
                aria-label={tr("Background")}
              >
                {(["Aurora", "Peach", "Lagoon", "Plain"] as const).map(
                  (option) => (
                    <button
                      key={option}
                      data-backdrop={option}
                      aria-pressed={s.backdrop === option}
                      onClick={() =>
                        update((v) => ({ ...v, backdrop: option }))
                      }
                    >
                      <span />
                      {tr(option)}
                    </button>
                  ),
                )}
              </div>
              <button
                className="row spread secondary"
                role="switch"
                aria-checked={s.motion}
                onClick={() => update((v) => ({ ...v, motion: !v.motion }))}
              >
                {tr("Background and Byte motion")}{" "}
                <b>{tr(s.motion ? "On" : "Off")}</b>
              </button>
              <h3>{tr(offlineText[state])}</h3>
              <p>
                {tr(
                  state === "ready"
                    ? hasSlides
                      ? "Study materials and all source pages are saved in this browser."
                      : "Notes, practice, exams and labs are saved in this browser. Use your own lecture PDFs to follow page citations."
                    : state === "core"
                      ? "Study tools are available offline. Source pages are still downloading."
                      : state === "pending"
                        ? "Keep this tab open while the study tools download."
                        : "Reconnect and reload in a browser that supports offline storage.",
                )}
              </p>
              <p>
                {tr(
                  "Progress is stored in this browser. Mastery counts questions answered correctly on the latest attempt, divided by the whole bank. Reading, grading or rating a card counts toward a study day in Cairo.",
                )}
              </p>
              <button
                className="secondary"
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify(s)], { type: "application/json" }),
                  );
                  a.download = "archlab-progress.json";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                }}
              >
                {tr("Export progress")}
              </button>
              <label>
                {tr("Restore from a backup")}
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const data = parseStore(await f.text());
                      if (
                        window.confirm(
                          "Replace current progress with this backup?",
                        )
                      ) {
                        update(() => data);
                        go("home");
                        notice("Progress restored");
                      }
                    } catch {
                      notice("Invalid progress file");
                    }
                  }}
                />
              </label>
            </Dialog>
          )}
          {source && (
            <Slide page={source} set={open} close={() => open(null)} />
          )}
          {award && !minimal && <Celebration key={award.at} event={award} />}
          {toast && (
            <div className="toast" role="status">
              {tr(toast)}
            </div>
          )}
        </div>
      </Study.Provider>
    </Language.Provider>
  );
}
