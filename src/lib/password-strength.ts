/**
 * Pure, browser-only password analysis. Nothing in this module stores, logs
 * or transmits the value it is given.
 */

export interface StrengthLevel {
  index: 0 | 1 | 2 | 3 | 4;
  label: "Very Weak" | "Weak" | "Medium" | "Strong" | "Very Strong";
  /** CSS variable holding this level's colour. */
  colorVar: string;
  min: number;
  max: number;
  blurb: string;
}

export const LEVELS: readonly StrengthLevel[] = [
  {
    index: 0,
    label: "Very Weak",
    colorVar: "var(--strength-1)",
    min: 0,
    max: 19,
    blurb: "Guessable in moments. Start over with something longer.",
  },
  {
    index: 1,
    label: "Weak",
    colorVar: "var(--strength-2)",
    min: 20,
    max: 39,
    blurb: "Too short or too predictable to hold up.",
  },
  {
    index: 2,
    label: "Medium",
    colorVar: "var(--strength-3)",
    min: 40,
    max: 59,
    blurb: "A fair start, but still missing length or variety.",
  },
  {
    index: 3,
    label: "Strong",
    colorVar: "var(--strength-4)",
    min: 60,
    max: 79,
    blurb: "Solid. A few more characters would make it excellent.",
  },
  {
    index: 4,
    label: "Very Strong",
    colorVar: "var(--strength-5)",
    min: 80,
    max: 100,
    blurb: "Long, varied and unpredictable.",
  },
];

export function levelForScore(score: number): StrengthLevel {
  const found = LEVELS.find((level) => score >= level.min && score <= level.max);
  if (found) return found;
  const fallback = score > 100 ? LEVELS[LEVELS.length - 1] : LEVELS[0];
  if (!fallback) throw new Error("Strength levels are not defined");
  return fallback;
}

export type RequirementId = "length" | "uppercase" | "lowercase" | "number" | "special";

export interface Requirement {
  id: RequirementId;
  label: string;
  met: boolean;
}

export interface PasswordAnalysis {
  length: number;
  score: number;
  /** null while the field is empty. */
  level: StrengthLevel | null;
  requirements: Requirement[];
  suggestions: string[];
  entropyBits: number;
  crackTime: string;
}

const COMMON_FRAGMENTS = [
  "password",
  "passw0rd",
  "12345",
  "qwerty",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
  "sunshine",
  "summer",
  "winter",
  "dragon",
  "monkey",
  "football",
  "abc123",
  "111111",
  "000000",
];

const KEYBOARD_RUNS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

function hasSequence(value: string): boolean {
  const lower = value.toLowerCase();
  for (let i = 0; i < lower.length - 2; i++) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    const alnum = /^[a-z0-9]{3}$/.test(lower.slice(i, i + 3));
    if (alnum && ((b - a === 1 && c - b === 1) || (a - b === 1 && b - c === 1))) return true;
    const chunk = lower.slice(i, i + 3);
    if (KEYBOARD_RUNS.some((row) => row.includes(chunk))) return true;
  }
  return false;
}

function hasRepeat(value: string): boolean {
  return /(.)\1\1/.test(value);
}

function formatCrackTime(seconds: number): string {
  if (seconds < 1) return "Instantly";
  const units: [number, string][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [365, "day"],
    [100, "year"],
  ];
  let amount = seconds;
  for (const [size, name] of units) {
    if (amount < size) {
      const rounded = Math.max(1, Math.round(amount));
      return `${rounded} ${name}${rounded === 1 ? "" : "s"}`;
    }
    amount /= size;
  }
  if (amount < 1000) return `${Math.round(amount)}00+ years`;
  return "Millions of years";
}

export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const longEnough = length >= 8;

  const requirements: Requirement[] = [
    { id: "length", label: "At least 8 characters", met: longEnough },
    { id: "uppercase", label: "Uppercase letter (A–Z)", met: hasUpper },
    { id: "lowercase", label: "Lowercase letter (a–z)", met: hasLower },
    { id: "number", label: "Number (0–9)", met: hasNumber },
    { id: "special", label: "Special character (!@#$…)", met: hasSpecial },
  ];

  if (length === 0) {
    return {
      length,
      score: 0,
      level: null,
      requirements,
      suggestions: [],
      entropyBits: 0,
      crackTime: "—",
    };
  }

  const classes = [hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length;
  const lower = password.toLowerCase();
  const commonFragment = COMMON_FRAGMENTS.find((fragment) => lower.includes(fragment));
  const isCommon = COMMON_FRAGMENTS.includes(lower);
  const sequence = hasSequence(password);
  const repeat = hasRepeat(password);

  let score = Math.min(40, length * 2.5) + classes * 10;
  if (longEnough) score += 10;
  if (length >= 12 && classes === 4) score += 10;
  if (classes === 1) score -= 10;
  if (sequence) score -= 10;
  if (repeat) score -= 10;
  if (commonFragment) score -= 15;
  if (isCommon) score = Math.min(score, 15);
  score = Math.round(Math.max(0, Math.min(100, score)));

  const suggestions: string[] = [];
  if (!longEnough) {
    const missing = 8 - length;
    suggestions.push(`Add ${missing} more character${missing === 1 ? "" : "s"} to reach at least 8.`);
  }
  if (!hasUpper) suggestions.push("Mix in an uppercase letter, such as K or R.");
  if (!hasLower) suggestions.push("Mix in a lowercase letter, such as m or t.");
  if (!hasNumber) suggestions.push("Add a number somewhere other than the end.");
  if (!hasSpecial) suggestions.push("Add a special character like # ! or &.");
  if (commonFragment) {
    suggestions.push(`Avoid common words and patterns — "${commonFragment}" is on every guess list.`);
  }
  if (sequence) suggestions.push("Break up sequences such as abc, 123 or qwe.");
  if (repeat) suggestions.push("Avoid repeating the same character three times in a row.");
  if (longEnough && length < 12) {
    suggestions.push("Stretch it to 12 or more characters — length adds the most strength.");
  }

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasNumber) pool += 10;
  if (hasSpecial) pool += 32;
  const entropyBits = Math.round(length * Math.log2(Math.max(pool, 2)));
  const guessesPerSecond = 1e10;
  const crackTime = isCommon
    ? "Instantly"
    : formatCrackTime(Math.pow(2, entropyBits - 1) / guessesPerSecond);

  return {
    length,
    score,
    level: levelForScore(score),
    requirements,
    suggestions,
    entropyBits,
    crackTime,
  };
}

/** Mock passwords for demonstration, one per strength level. */
export const SAMPLE_PASSWORDS: readonly string[] = [
  "12345",
  "sunshine1",
  "Summer2024",
  "Blue-Sky42",
  "T7#vQ9!mZ2@kLp4&",
];

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SPECIAL = "!@#$%^&*-_=+?";

function randomIndex(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  let value = limit;
  while (value >= limit) {
    crypto.getRandomValues(buffer);
    value = buffer[0] ?? limit;
  }
  return value % max;
}

function pick(charset: string): string {
  return charset.charAt(randomIndex(charset.length));
}

/** Generates a random strong sample password in the browser. */
export function generateSamplePassword(length = 16): string {
  const size = Math.max(12, Math.min(32, Math.round(length)));
  const all = UPPER + LOWER + DIGITS + SPECIAL;
  for (let attempt = 0; attempt < 20; attempt++) {
    const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SPECIAL)];
    while (chars.length < size) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1);
      const a = chars[i] ?? "";
      const b = chars[j] ?? "";
      chars[i] = b;
      chars[j] = a;
    }
    const candidate = chars.join("");
    if (analyzePassword(candidate).score >= 80) return candidate;
  }
  throw new Error("Could not generate a strong sample password");
}
