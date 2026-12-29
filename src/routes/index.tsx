import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState, type CSSProperties } from "react";
import {
  BookOpen,
  Database,
  Fingerprint,
  KeyRound,
  Layers,
  MonitorSmartphone,
  Ruler,
  ShieldCheck,
  ShieldOff,
  Smartphone,
  UserX,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { IntroSequence } from "@/components/securecheck/IntroSequence";
import { PasswordChecker } from "@/components/securecheck/PasswordChecker";
import { Reveal } from "@/components/securecheck/Reveal";
import { ThemeToggle } from "@/components/securecheck/ThemeToggle";
import { LEVELS } from "@/lib/password-strength";

const DESCRIPTION =
  "Test sample passwords, watch a live strength meter and learn how to build stronger ones. Checked entirely in your browser — nothing is saved or sent.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SecureCheck – Password Strength Checker" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "SecureCheck – Password Strength Checker" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const LESSONS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Ruler,
    title: "Length does the heavy lifting",
    body: "Every extra character multiplies the number of guesses needed. Twelve or more is a good target; sixteen is better.",
  },
  {
    icon: Layers,
    title: "Mix all four character types",
    body: "Uppercase, lowercase, numbers and symbols together make each position far harder to guess than letters alone.",
  },
  {
    icon: BookOpen,
    title: "Try a passphrase",
    body: "Several unrelated words joined with symbols and digits are long, hard to guess and still easy to remember.",
  },
  {
    icon: Fingerprint,
    title: "One password, one account",
    body: "If a reused password leaks from one site, every account that shares it is exposed. Keep each one unique.",
  },
  {
    icon: KeyRound,
    title: "Let a password manager remember",
    body: "A manager creates and stores long random passwords so you only need to remember a single strong one.",
  },
  {
    icon: Smartphone,
    title: "Add a second step",
    body: "Two-step verification means a stolen password alone isn't enough to get into your account.",
  },
];

const AVOID = [
  "Names, birthdays or pet names",
  "Sequences like 12345 or qwerty",
  "A common word with a number on the end",
  "The same password on several sites",
];

const PRIVACY: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: MonitorSmartphone,
    title: "Checked on your device",
    body: "The scoring runs entirely inside this browser tab.",
  },
  {
    icon: Database,
    title: "Never saved",
    body: "No local storage, cookies, databases or browser history. Reset or reload and it's gone.",
  },
  {
    icon: WifiOff,
    title: "Never sent",
    body: "No password ever leaves this page — there is no server or outside service involved in the check.",
  },
  {
    icon: UserX,
    title: "No accounts",
    body: "There is nothing to sign up for and nothing to log in to.",
  },
];

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs tracking-[0.25em] text-primary uppercase">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
      <p className="mt-3 text-base text-muted-foreground">{body}</p>
    </div>
  );
}

function Index() {
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);

  return (
    <div className="relative min-h-screen overflow-x-clip" data-ready={introDone}>
      {!introDone && <IntroSequence onDone={finishIntro} />}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden" aria-hidden>
        <div className="bg-grid absolute inset-0" />
        <div className="glow-orb absolute -top-24 left-[8%] h-96 w-96 bg-primary" />
        <div className="glow-orb absolute top-40 right-[6%] h-[28rem] w-[28rem] bg-info [animation-delay:-6s]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#top" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="truncate font-display text-lg font-bold text-foreground">
              Secure<span className="text-primary">Check</span>
            </span>
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
            {[
              ["Checker", "#checker"],
              ["How scoring works", "#levels"],
              ["Password safety", "#learn"],
              ["Privacy", "#privacy"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {label}
              </a>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="top" className="relative">
        <section className="mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="rise inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 font-mono text-xs tracking-wider text-primary uppercase">
              <ShieldOff className="h-3.5 w-3.5" aria-hidden />
              Nothing saved · nothing sent
            </p>
            <h1 className="rise mt-6 text-4xl leading-[1.05] font-bold text-foreground [animation-delay:90ms] sm:text-6xl">
              See how strong a password <span className="text-gradient">really is</span>
            </h1>
            <p className="rise mx-auto mt-5 max-w-xl text-base text-muted-foreground [animation-delay:180ms] sm:text-lg">
              Type a sample password and watch the meter react as you go — with a score out of 100
              and clear tips for making it stronger.
            </p>
          </div>

          <div id="checker" className="rise mt-12 [animation-delay:300ms]">
            <PasswordChecker />
          </div>
        </section>

        <section id="levels" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="How scoring works"
              title="Five levels, one score"
              body="Length and character variety add points. Common words, sequences and repeats take them away."
            />
          </Reveal>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {LEVELS.map((level, i) => (
              <Reveal key={level.index} delay={i * 70}>
                <div
                  style={{ "--lvl": level.colorVar } as CSSProperties}
                  className="group h-full rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-(--lvl) hover:shadow-[0_18px_40px_-22px_var(--lvl)]"
                >
                  <div className="flex gap-1" aria-hidden>
                    {LEVELS.map((dot) => (
                      <span
                        key={dot.index}
                        className={`h-1.5 flex-1 rounded-full ${dot.index <= level.index ? "bg-(--lvl)" : "bg-muted"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-4 font-mono text-xs text-muted-foreground">
                    {level.min}–{level.max}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-(--lvl)">{level.label}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{level.blurb}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="learn" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="Password safety"
              title="What makes a password hard to crack"
              body="A few habits make the biggest difference. None of them need you to memorise a wall of symbols."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LESSONS.map((lesson, i) => (
              <Reveal key={lesson.title} delay={(i % 3) * 80}>
                <article className="group h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-info transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                    <lesson.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-foreground">{lesson.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{lesson.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-4">
            <div className="rounded-2xl border border-strength-1/40 bg-strength-1/5 p-6">
              <h3 className="text-lg font-bold text-foreground">Patterns to avoid</h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {AVOID.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-strength-1" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        <section id="privacy" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <div className="glass relative overflow-hidden rounded-3xl p-6 shadow-panel sm:p-10">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                <div>
                  <SectionHeading
                    eyebrow="Privacy & security"
                    title="Your typing stays on this page"
                    body="SecureCheck is built so that a password has nowhere to go. It exists only while you're looking at it."
                  />
                  <p className="mt-6 rounded-xl border border-info/40 bg-info/10 p-4 text-sm text-foreground">
                    This is an educational demonstration, not a professional security audit. Please
                    test with sample passwords only.
                  </p>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {PRIVACY.map((item) => (
                    <li
                      key={item.title}
                      className="rounded-2xl border border-border bg-surface p-5 transition-colors duration-300 hover:border-primary/60"
                    >
                      <item.icon className="h-6 w-6 text-primary" aria-hidden />
                      <h3 className="mt-3 font-bold text-foreground">{item.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-center text-sm text-muted-foreground sm:flex-row sm:px-6 sm:text-left">
          <p className="flex items-center gap-2 font-display font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
            SecureCheck
          </p>
          <p>Educational demo · sample passwords only · nothing saved or sent</p>
        </div>
      </footer>
    </div>
  );
}
