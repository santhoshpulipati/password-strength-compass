import { describe, expect, it } from "vitest";
import {
  analyzePassword,
  generateSamplePassword,
  levelForScore,
  SAMPLE_PASSWORDS,
} from "@/lib/password-strength";

describe("password strength", () => {
  it("maps scores to the five levels", () => {
    expect(levelForScore(0).label).toBe("Very Weak");
    expect(levelForScore(25).label).toBe("Weak");
    expect(levelForScore(50).label).toBe("Medium");
    expect(levelForScore(70).label).toBe("Strong");
    expect(levelForScore(100).label).toBe("Very Strong");
  });

  it("keeps the score between 0 and 100", () => {
    for (const value of ["a", "aaa", "12345", "password", "x".repeat(200), "Aa1!".repeat(20)]) {
      const { score } = analyzePassword(value);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it("checks the five requirements", () => {
    const met = (value: string) =>
      Object.fromEntries(analyzePassword(value).requirements.map((r) => [r.id, r.met]));
    expect(met("abc")).toEqual({
      length: false,
      uppercase: false,
      lowercase: true,
      number: false,
      special: false,
    });
    expect(met("Abcdef1!")).toEqual({
      length: true,
      uppercase: true,
      lowercase: true,
      number: true,
      special: true,
    });
  });

  it("suggests a fix for each missing requirement", () => {
    const tips = analyzePassword("abc").suggestions.join(" ");
    expect(tips).toMatch(/5 more characters/);
    expect(tips).toMatch(/uppercase/);
    expect(tips).toMatch(/number/);
    expect(tips).toMatch(/special character/);
    expect(tips).not.toMatch(/lowercase/);
  });

  it("has no level and no tips for an empty field", () => {
    const empty = analyzePassword("");
    expect(empty.level).toBeNull();
    expect(empty.score).toBe(0);
    expect(empty.suggestions).toEqual([]);
  });

  it("offers one sample password per level", () => {
    expect(SAMPLE_PASSWORDS.map((p) => analyzePassword(p).level?.label)).toEqual([
      "Very Weak",
      "Weak",
      "Medium",
      "Strong",
      "Very Strong",
    ]);
  });

  it("generates very strong samples that meet every requirement", () => {
    for (let i = 0; i < 50; i++) {
      const result = analyzePassword(generateSamplePassword(16));
      expect(result.length).toBe(16);
      expect(result.level?.label).toBe("Very Strong");
      expect(result.requirements.every((r) => r.met)).toBe(true);
    }
  });
});
