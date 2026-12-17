import type { GeneratedQuestion } from "./types";

/**
 * Parse a student's numeric answer. Accepts integers, decimals, fractions
 * ("-3/4", "3 / 4"), mixed numbers ("1 1/2"), and a leading "x =" style
 * assignment. Thousands separators, a leading dollar sign and a trailing percent sign are ignored.
 * Returns null when the input is not a number.
 */
export function parseNumber(input: string): number | null {
  let s = input.trim().toLowerCase();
  s = s.replace(/^[a-z]\s*(\([a-z0-9]+\))?\s*=\s*/, ""); // "x = 4", "f(3) = 4"
  s = s.replace(/^\$/, "").replace(/,(?=\d{3}\b)/g, "");
  s = s.replace(/−/g, "-").replace(/\s*%$/, "").trim(); // "35%" -> "35"
  if (s === "") return null;

  const decimal = /^[-+]?(\d+\.?\d*|\.\d+)$/;
  if (decimal.test(s)) return Number(s);

  const fraction = s.match(/^([-+]?)\s*(\d+)\s*\/\s*(\d+)$/);
  if (fraction) {
    const d = Number(fraction[3]);
    if (d === 0) return null;
    const v = Number(fraction[2]) / d;
    return fraction[1] === "-" ? -v : v;
  }

  const mixed = s.match(/^([-+]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const d = Number(mixed[4]);
    if (d === 0) return null;
    const v = Number(mixed[2]) + Number(mixed[3]) / d;
    return mixed[1] === "-" ? -v : v;
  }

  return null;
}

export interface GradeResult {
  /** null means the question needs teacher grading. */
  correct: boolean | null;
  points: number | null;
}

/** Auto-grade one response. Written questions return null for the teacher to grade. */
export function gradeResponse(q: GeneratedQuestion, response: string | undefined): GradeResult {
  const r = (response ?? "").trim();
  if (q.type === "written") return { correct: null, points: null };
  if (r === "") return { correct: false, points: 0 };

  let correct = false;
  if (q.type === "mc") {
    correct = r === q.answer;
  } else {
    const got = parseNumber(r);
    const want = parseNumber(q.answer);
    if (got !== null && want !== null) {
      correct = Math.abs(got - want) <= (q.tolerance ?? 1e-6);
    }
  }
  return { correct, points: correct ? q.points : 0 };
}
