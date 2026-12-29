import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lightbulb,
  LockKeyhole,
  RotateCcw,
  Sparkles,
  WifiOff,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Slider } from "@/components/ui/slider";
import {
  analyzePassword,
  generateSamplePassword,
  LEVELS,
  SAMPLE_PASSWORDS,
} from "@/lib/password-strength";

const GAUGE = 2 * Math.PI * 70;

function useAnimatedNumber(target: number): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 450);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (target - from) * eased);
      current.current = next;
      setValue(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}

export function PasswordChecker() {
  // The password lives only in this component's memory. It is never written to
  // storage, the URL, a form submission or the network.
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [generated, setGenerated] = useState("");
  const [genLength, setGenLength] = useState(16);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const analysis = useMemo(() => analyzePassword(password), [password]);
  const shownScore = useAnimatedNumber(analysis.score);
  const level = analysis.level;
  const metCount = analysis.requirements.filter((item) => item.met).length;
  const style = { "--lvl": level?.colorVar ?? "var(--muted-foreground)" } as CSSProperties;

  const clear = () => {
    setPassword("");
    inputRef.current?.focus();
  };

  const reset = () => {
    setPassword("");
    setGenerated("");
    setVisible(false);
    setCopied(false);
    setGenLength(16);
    toast("Checker reset", { description: "The password field has been cleared." });
  };

  const generate = () => {
    const next = generateSamplePassword(genLength);
    setGenerated(next);
    setPassword(next);
    setVisible(true);
    setCopied(false);
  };

  const copy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setCopied(true);
      toast.success("Sample password copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Copying isn't available in this browser");
    }
  };

  return (
    <div
      className="glass relative overflow-hidden rounded-3xl shadow-panel transition-shadow duration-500"
      style={style}
    >
      <div className="absolute inset-x-0 top-0 h-px overflow-hidden" aria-hidden>
        <div className="scanline h-full w-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 sm:px-7">
        <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs tracking-wider text-muted-foreground uppercase">
          <span className="pulse-dot h-2 w-2 shrink-0 rounded-full bg-primary text-primary" />
          <span className="truncate">Local analysis · offline</span>
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden />
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-all hover:border-primary hover:text-primary active:scale-95 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset checker
        </button>
      </div>

      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
        {/* Left: input, meter, samples, generator */}
        <div className="min-w-0 space-y-7">
          <div>
            <label htmlFor="password-input" className="text-sm font-semibold text-foreground">
              Sample password
            </label>
            <div className="group mt-2 flex items-center gap-1 rounded-2xl border border-input bg-surface px-3 transition-all duration-300 focus-within:border-(--lvl) focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--lvl)_18%,transparent)]">
              <LockKeyhole
                className="h-5 w-5 shrink-0 text-(--lvl) transition-colors duration-300"
                aria-hidden
              />
              <input
                id="password-input"
                ref={inputRef}
                type={visible ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Type a sample password…"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-1p-ignore
                data-lpignore="true"
                className="h-14 min-w-0 flex-1 bg-transparent px-2 font-mono text-base tracking-wide text-foreground placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground focus:outline-hidden sm:text-lg"
              />
              {password && (
                <button
                  type="button"
                  onClick={clear}
                  aria-label="Clear password"
                  className="pop-in flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Use sample passwords only — please don't type one you really use.
            </p>
          </div>

          {/* Strength meter */}
          <div aria-live="polite">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                  Strength
                </p>
                <p
                  key={level?.label ?? "empty"}
                  data-testid="strength-label"
                  className="tip-in font-display text-2xl font-bold text-(--lvl) sm:text-3xl"
                >
                  {level?.label ?? "Waiting for input"}
                </p>
              </div>
              <p className="shrink-0 font-mono text-sm text-muted-foreground tabular-nums">
                <span data-testid="score" className="text-2xl font-bold text-foreground">
                  {shownScore}
                </span>{" "}
                / 100
              </p>
            </div>
            <div
              className="mt-3 flex gap-1.5"
              role="meter"
              aria-label="Password strength score"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={analysis.score}
              aria-valuetext={level ? `${level.label}, ${analysis.score} out of 100` : "No password"}
            >
              {LEVELS.map((item) => {
                const active = level !== null && item.index <= level.index;
                return (
                  <span key={item.index} className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full origin-left rounded-full bg-(--lvl) transition-all duration-500 ease-out"
                      style={{
                        transform: active ? "scaleX(1)" : "scaleX(0)",
                        transitionDelay: active ? `${item.index * 60}ms` : "0ms",
                        boxShadow: active ? "0 0 14px -2px var(--lvl)" : "none",
                      }}
                    />
                  </span>
                );
              })}
            </div>
            <div className="mt-1.5 hidden justify-between font-mono text-[10px] tracking-wider text-muted-foreground uppercase sm:flex">
              {LEVELS.map((item) => (
                <span
                  key={item.index}
                  className={`flex-1 text-center transition-colors ${
                    level?.index === item.index ? "text-(--lvl)" : ""
                  }`}
                >
                  {item.label}
                </span>
              ))}
            </div>
            <p className="mt-3 min-h-5 text-sm text-muted-foreground">
              {level?.blurb ?? "Type, pick a sample or generate one to see the meter move."}
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-2.5">
            {[
              { label: "Length", value: String(analysis.length) },
              { label: "Entropy", value: `${analysis.entropyBits} bits` },
              { label: "Crack time ≈", value: analysis.crackTime },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0 rounded-xl border border-border bg-surface px-3 py-2.5">
                <dt className="truncate font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                  {stat.label}
                </dt>
                <dd className="mt-1 truncate font-display text-sm font-semibold text-foreground sm:text-base">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Samples */}
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <KeyRound className="h-4 w-4 text-info" aria-hidden />
              Try a sample
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SAMPLE_PASSWORDS.map((sample, i) => {
                const selected = password === sample;
                return (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setPassword(sample);
                      setVisible(true);
                    }}
                    aria-pressed={selected}
                    style={{ "--chip": LEVELS[i]?.colorVar ?? "var(--primary)" } as CSSProperties}
                    className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-(--chip) active:scale-95 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden sm:text-sm ${
                      selected
                        ? "border-(--chip) bg-(--chip)/10 text-foreground"
                        : "border-border bg-surface text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-(--chip)" aria-hidden />
                    <span className="truncate">{sample}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Generator */}
          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Sparkles className="h-4 w-4 text-primary" aria-hidden />
                Strong sample generator
              </p>
              <span className="font-mono text-xs text-muted-foreground">
                {genLength} characters
              </span>
            </div>
            <Slider
              className="mt-4"
              min={12}
              max={32}
              step={1}
              value={[genLength]}
              onValueChange={(value) => setGenLength(value[0] ?? 16)}
              aria-label="Generated password length"
            />
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={generate}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-glow transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-95 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-hidden"
              >
                <Sparkles className="h-4 w-4" />
                Generate sample
              </button>
              <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-dashed border-border bg-background/60 pr-1.5 pl-3">
                <span
                  key={generated}
                  data-testid="generated"
                  className={`min-w-0 flex-1 truncate font-mono text-sm ${
                    generated ? "tip-in text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {generated || "Nothing generated yet"}
                </span>
                <button
                  type="button"
                  onClick={copy}
                  disabled={!generated}
                  aria-label="Copy generated password"
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-info transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
                >
                  {copied ? <Check className="pop-in h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: gauge, checklist, tips */}
        <div className="min-w-0 space-y-6">
          <div className="flex items-center gap-5 rounded-2xl border border-border bg-surface p-5">
            <div className="relative h-32 w-32 shrink-0 sm:h-36 sm:w-36">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden>
                <circle cx="80" cy="80" r="70" fill="none" className="stroke-muted" strokeWidth="10" />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="var(--lvl)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={GAUGE}
                  strokeDashoffset={GAUGE * (1 - analysis.score / 100)}
                  style={{
                    transition: "stroke-dashoffset 0.7s cubic-bezier(0.2,0.8,0.2,1), stroke 0.4s",
                    filter: "drop-shadow(0 0 6px var(--lvl))",
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl font-bold text-foreground tabular-nums">
                  {shownScore}
                </span>
                <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                  score
                </span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
                Requirements met
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">
                {metCount}
                <span className="text-lg text-muted-foreground"> / 5</span>
              </p>
              <p className="mt-2 text-sm text-(--lvl) transition-colors duration-300">
                {level?.label ?? "No password yet"}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">Requirements checklist</h3>
            <ul className="mt-3 space-y-2">
              {analysis.requirements.map((item) => (
                <li
                  key={item.id}
                  data-met={item.met}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-all duration-300 ${
                    item.met
                      ? "border-primary/40 bg-primary/10 text-foreground"
                      : "border-border bg-surface text-muted-foreground"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      item.met
                        ? "scale-110 bg-primary text-primary-foreground"
                        : "border border-input"
                    }`}
                  >
                    {item.met && <Check className="pop-in h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">{item.label}</span>
                  <span className="sr-only">{item.met ? "— met" : "— not met"}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Lightbulb className="h-4 w-4 text-strength-3" aria-hidden />
              Improvement tips
            </h3>
            <ul className="mt-3 space-y-2" data-testid="tips">
              {!level && (
                <li className="rounded-xl border border-dashed border-border px-3.5 py-3 text-sm text-muted-foreground">
                  Tips appear here as soon as there's a password to check.
                </li>
              )}
              {level && analysis.suggestions.length === 0 && (
                <li className="tip-in flex items-start gap-2.5 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-3 text-sm text-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  Nothing to fix — this sample ticks every box.
                </li>
              )}
              {analysis.suggestions.map((tip, i) => (
                <li
                  key={tip}
                  className="tip-in flex items-start gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-foreground"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-info" aria-hidden />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
