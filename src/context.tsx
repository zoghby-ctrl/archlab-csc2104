import { useText } from "@/src/locale";
import {
  createContext,
  useContext,
  type ReactNode,
  type ComponentType,
  useRef,
  useEffect,
  useState,
} from "react";
import { ArrowRight, Bookmark, Files, Check, X } from "lucide-react";
import { citation, unitById, bounds, type Ref } from "@/content";
import { toggled, type Progress } from "./study";
import { hasSlides } from "./config";
export type Page = { unit: number; n: number };
export type Context = {
  focus: () => void;
  profile: () => void;
  s: Progress;
  now: number;
  update: (fn: (prev: Progress) => Progress, activity?: boolean) => void;
  open: (page: Page) => void;
  go: (path: string) => void;
  notice: (text: string) => void;
};
export const Study = createContext<Context | null>(null);
export const useStudy = () => useContext(Study)!;
export type Icon = ComponentType<{
  size?: number;
  className?: string;
  strokeWidth?: number;
}>;
export function Tile({
  icon: I,
  tone = "blue",
}: {
  icon: Icon;
  tone?: string;
}) {
  return (
    <span className={"tile " + tone}>
      <I size={22} />
    </span>
  );
}
export function Action({
  to,
  children,
  className = "primary",
  onClick,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const { go } = useStudy();
  return (
    <button
      className={className}
      onClick={() => {
        onClick?.();
        go(to);
      }}
    >
      {children}
    </button>
  );
}
export function More({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Action to={to} className="textlink">
      {children}
      <ArrowRight size={16} />
    </Action>
  );
}
export function Source({
  id,
  p,
  disabled = false,
}: {
  id: number;
  p: Ref;
  disabled?: boolean;
}) {
  const tr = useText();
  const { open } = useStudy();
  const label = citation(id, p);
  return disabled || p === "extra" ? (
    <span className="source">{tr(label)}</span>
  ) : (
    <button
      className="source"
      title={tr(
        hasSlides
          ? "Open original PDF page"
          : "Find this page in your lecture PDF",
      )}
      onClick={() => open({ unit: id, n: bounds(p)[0] })}
    >
      <Files size={14} />
      {tr(label)}
    </button>
  );
}
export function Save({ id }: { id: string }) {
  const tr = useText();
  const { s, update, notice } = useStudy();
  const marked = s.saved.includes(id);
  return (
    <button
      className={"iconbtn save " + (marked ? "active" : "")}
      aria-label={tr(marked ? "Remove bookmark" : "Bookmark")}
      aria-pressed={marked}
      title={tr(marked ? "Remove bookmark" : "Bookmark")}
      onClick={() => {
        update((v) => ({ ...v, saved: toggled(v.saved, id) }));
        notice(marked ? "Bookmark removed" : "Saved to bookmarks");
      }}
    >
      <Bookmark size={19} fill={marked ? "currentColor" : "none"} />
    </button>
  );
}
export function Flow({ items }: { items: string[] }) {
  const tr = useText();
  return (
    <div className="flow">
      {items.map((x, i) => (
        <span key={i}>
          {i > 0 && <ArrowRight size={16} aria-label={tr("then")} />}
          <b>{tr(x)}</b>
        </span>
      ))}
    </div>
  );
}
export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const tr = useText();
  return (
    <div
      role="progressbar"
      aria-label={tr(label)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="meter"
    >
      <i style={{ width: value + "%" }} />
    </div>
  );
}
export function Heading({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  const tr = useText();
  return (
    <div className="heading">
      <div>
        <h2>{tr(title)}</h2>
        {sub && <p>{tr(sub)}</p>}
      </div>
      {children}
    </div>
  );
}
export function CheckBox({ active }: { active: boolean }) {
  return (
    <span className={"checkbox " + (active ? "checked" : "")}>
      {active && <Check size={15} strokeWidth={3} />}
    </span>
  );
}
export function Dialog({
  name,
  close,
  children,
  style = "",
}: {
  name: string;
  close: () => void;
  children: ReactNode;
  style?: string;
}) {
  const tr = useText();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.querySelector<HTMLInputElement>("[data-autofocus]")?.focus();
    return () => {
      el.close();
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      aria-label={tr(name)}
      className={style}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialogbody">
        <div className="row spread">
          <h2>{tr(name)}</h2>
          <button aria-label={tr("Close")} className="iconbtn" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
// Blob URLs live only in this tab and expire when the document is unloaded.
const selectedPdfs = new Map<number, { name: string; url: string }>();
function PdfReference({
  page: { unit, n },
  close,
}: {
  page: Page;
  close: () => void;
}) {
  const tr = useText();
  const u = unitById(unit);
  const [file, setFile] = useState(() => selectedPdfs.get(unit));
  const [error, setError] = useState("");
  const title =
    "Lecture " +
    (unit === 5 ? "5  6" : unit) +
    " Computer Architecture" +
    ([8, 11].includes(unit) ? "_m" : "") +
    ".pdf";

  function clear() {
    if (file) URL.revokeObjectURL(file.url);
    selectedPdfs.delete(unit);
    setFile(undefined);
    setError("");
  }
  return (
    <Dialog name={tr(citation(unit, n))} close={close}>
      <div>
        <h3>{tr(u.title)}</h3>
        <p>
          {tr("Page")} {n} {tr("of")} {u.pages}
          {tr(", counting the cover as page 1.")}
        </p>
      </div>
      {file ? (
        <>
          <div className="row spread">
            <small>{file.name}</small>
            <button className="textlink" onClick={clear}>
              {tr("Disconnect")}
            </button>
          </div>
          <a
            className="primary"
            href={file.url + "#page=" + n}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tr("Open PDF at page")} {n} <ArrowRight size={18} />
          </a>
          <small>
            {tr("If your PDF viewer starts at the cover, go to page")} {n}.
          </small>
        </>
      ) : (
        <>
          <p>
            {tr("Choose your copy of")} <b>{tr(title)}</b>{" "}
            {tr(
              "to open this citation. The file stays on your device and is available here until you reload or close this tab.",
            )}
          </p>
          <label>
            {tr("Select lecture PDF")}
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={async (e) => {
                const input = e.currentTarget;
                const pdf = input.files?.[0];
                if (!pdf) return;
                input.value = "";
                try {
                  const header = await pdf.slice(0, 5).text();
                  if (header !== "%PDF-") {
                    setError("Select a valid PDF file.");
                    return;
                  }
                  const entry = {
                    name: pdf.name,
                    url: URL.createObjectURL(
                      pdf.slice(0, pdf.size, "application/pdf"),
                    ),
                  };
                  selectedPdfs.set(unit, entry);
                  setFile(entry);
                  setError("");
                } catch {
                  setError("Unable to read that file. Try a local copy.");
                }
              }}
            />
          </label>
          {error && <p role="alert">{error}</p>}
        </>
      )}
    </Dialog>
  );
}
export function Slide({
  page,
  set,
  close,
}: {
  page: Page;
  set: (p: Page) => void;
  close: () => void;
}) {
  const tr = useText();
  const { unit, n } = page,
    u = unitById(unit);
  if (!hasSlides) return <PdfReference page={page} close={close} />;
  return (
    <Dialog style="slide" name={tr(citation(unit, n))} close={close}>
      <div className="row spread">
        <button
          className="secondary"
          disabled={n <= 1}
          onClick={() => set({ unit, n: n - 1 })}
        >
          {tr("Previous")}
        </button>
        <label>
          {tr("Page")}{" "}
          <input
            aria-label={tr("PDF page")}
            type="number"
            min="1"
            max={u.pages}
            key={n}
            defaultValue={n}
            onBlur={(e) => {
              const v = +e.target.value;
              if (v >= 1 && v <= u.pages && Number.isInteger(v))
                set({ unit, n: v });
              else e.target.value = String(n);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />{" "}
          / {u.pages}
        </label>
        <button
          className="secondary"
          disabled={n >= u.pages}
          onClick={() => set({ unit, n: n + 1 })}
        >
          {tr("Next")}
        </button>
      </div>
      <div className="pageimage" key={n}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={"/slides/" + unit + "-" + n + ".webp"}
          alt={citation(unit, n) + " from " + u.title + " (original PDF page)"}
        />
      </div>
      <a
        className="textlink"
        href={"/slides/" + unit + "-" + n + ".webp"}
        target="_blank"
        rel="noopener"
      >
        {tr("Open full-size page")}
      </a>
    </Dialog>
  );
}
