import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { LEVELS } from "@/lib/password-strength";

const WORD = "SECURECHECK";
const GLYPHS = "#$%&@!?*0123456789XZKQ";
const RUN_MS = 2800;
const HOLD_MS = 650;
const EXIT_MS = 650;
const RING = 2 * Math.PI * 54;

const LOG_LINES = [
  { at: 0.08, text: "loading local analysis engine" },
  { at: 0.34, text: "network access: none required" },
  { at: 0.6, text: "storage: disabled — nothing is saved" },
  { at: 0.88, text: "strength meter calibrated" },
];

/** Opening sequence: a scrambled password hardens into the brand while the meter climbs. */
export function IntroSequence({ onDone }: { onDone: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);

  const leave = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setLeaving(true);
    window.setTimeout(onDone, EXIT_MS);
  }, [onDone]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doneRef.current = true;
      onDone();
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const value = now - start;
      setElapsed(value);
      if (value < RUN_MS + HOLD_MS) frame = requestAnimationFrame(step);
      else leave();
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [leave, onDone]);

  const progress = Math.min(1, elapsed / RUN_MS);
  const complete = progress >= 1;
  const score = Math.round(progress * 100);
  const levelIndex = Math.min(LEVELS.length - 1, Math.floor(progress * LEVELS.length));
  const level = LEVELS[levelIndex];
  const locked = Math.floor(progress * (WORD.length + 0.5));
  const scrambleFrame = Math.floor(elapsed / 55);
  const style = { "--lvl": level?.colorVar ?? "var(--primary)" } as CSSProperties;

  return (
    <div
      className="intro-overlay dark fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background text-foreground"
      data-leaving={leaving}
      style={style}
      role="status"
      aria-label="SecureCheck is starting"
    >
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="glow-orb pointer-events-none absolute top-1/4 left-1/2 h-80 w-80 -translate-x-1/2 bg-(--lvl) transition-colors duration-500"
        aria-hidden
      />

      <div className="intro-stage relative flex w-full max-w-xl flex-col items-center px-4">
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r="54" fill="none" className="stroke-border" strokeWidth="3" />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="var(--lvl)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - progress)}
              style={{ filter: "drop-shadow(0 0 8px var(--lvl))", transition: "stroke 0.4s" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-(--lvl) transition-colors duration-500">
            {complete ? (
              <ShieldCheck className="pop-in h-14 w-14" strokeWidth={1.6} />
            ) : (
              <Lock className="h-12 w-12" strokeWidth={1.6} />
            )}
          </div>
        </div>

        <div className="mt-8 flex gap-1 sm:gap-1.5" aria-hidden>
          {WORD.split("").map((char, i) => {
            const isLocked = i < locked;
            const glyph = isLocked
              ? char
              : elapsed === 0
                ? "•"
                : GLYPHS.charAt((scrambleFrame * 7 + i * 13) % GLYPHS.length);
            return (
              <span
                key={i}
                className={`flex h-10 w-6 items-center justify-center rounded-md border font-mono text-lg font-bold transition-colors duration-300 sm:h-14 sm:w-10 sm:text-3xl ${
                  isLocked
                    ? "border-(--lvl) bg-(--lvl)/10 text-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {glyph}
              </span>
            );
          })}
        </div>

        <div className="mt-7 w-full max-w-sm">
          <div className="flex gap-1.5" aria-hidden>
            {LEVELS.map((item) => (
              <span key={item.index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-(--lvl) transition-all duration-300"
                  style={{ width: item.index <= levelIndex ? "100%" : "0%" }}
                />
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between font-mono text-xs tracking-widest uppercase">
            <span className="text-(--lvl) transition-colors duration-300">{level?.label}</span>
            <span className="text-muted-foreground tabular-nums">
              {String(score).padStart(3, "0")} / 100
            </span>
          </div>
        </div>

        <ul className="mt-7 h-24 w-full max-w-sm space-y-1.5 font-mono text-xs text-muted-foreground">
          {LOG_LINES.filter((line) => progress >= line.at).map((line) => (
            <li key={line.text} className="tip-in flex gap-2">
              <span className="text-primary">›</span>
              {line.text}
            </li>
          ))}
          {complete && (
            <li className="tip-in flex gap-2 text-primary">
              <span>›</span>ready<span className="cursor-blink">_</span>
            </li>
          )}
        </ul>
      </div>

      <button
        type="button"
        onClick={leave}
        className="absolute right-5 bottom-5 rounded-full border border-border px-4 py-2 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:border-primary hover:text-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        Skip intro
      </button>
    </div>
  );
}
