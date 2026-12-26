import { useEffect, useRef } from "react";
import { useStudy } from "./context";
import { Byte, type Mood } from "./byte";

export function Processor({ mood }: { mood: Mood }) {
  const {
    s: { motion: enabled },
  } = useStudy();
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = host.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let revision = 0;
    function refresh() {
      const current = ++revision;
      stop?.();
      stop = undefined;
      if (!enabled || motion.matches || !window.WebGL2RenderingContext) return;
      import("./byte-model")
        .then(({ mountByte }) => {
          if (current === revision) stop = mountByte(root, mood);
        })
        .catch(() => {
          /* The illustrated character stays visible offline or without WebGL. */
        });
    }
    refresh();
    motion.addEventListener("change", refresh);
    return () => {
      revision++;
      motion.removeEventListener("change", refresh);
      stop?.();
    };
  }, [mood, enabled]);
  return (
    <div className="pilot" ref={host}>
      <Byte mood={mood} />
    </div>
  );
}
