import katex from "katex";
import { evaluate } from "mathjs";
import { describe, expect, it } from "vitest";
import { courses, questionTemplates } from "@/content";
import { premadeAssessments } from "@/content/premade";
import { gradeResponse, parseNumber } from "./grade";
import { Rng } from "./rng";
import { splitMath } from "../richtext";

const SEEDS = 200;

/** Convert the LaTeX we generate into a math.js expression. */
function latexToMath(tex: string): string {
  let s = tex;
  for (let i = 0; i < 3; i++) s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  return s.replace(/\\cdot/g, "*").replace(/\{|\}/g, "");
}

function allRichText(q: ReturnType<(typeof questionTemplates)[number]["generate"]>): string[] {
  return [q.prompt, q.answerDisplay, q.rubric ?? "", ...(q.choices ?? [])];
}

describe("question bank", () => {
  it("has unique ids and about 100 templates", () => {
    const ids = questionTemplates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(85);
  });

  it("covers every lesson with at least 10 templates, including a written one", () => {
    for (const lesson of courses.flatMap((c) => c.lessons)) {
      const ts = questionTemplates.filter((t) => t.lesson === lesson.slug);
      expect(ts.length, lesson.slug).toBeGreaterThanOrEqual(10);
      expect(ts.some((t) => t.type === "written"), lesson.slug).toBe(true);
    }
  });

  for (const t of questionTemplates) {
    it(`${t.id} (${t.skill}) generates valid questions`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 7919));
        const where = `${t.id} seed ${seed * 7919}`;
        expect(q.type, where).toBe(t.type);
        expect(q.prompt.length, where).toBeGreaterThan(10);
        expect(q.points, where).toBeGreaterThan(0);

        // Every math segment must render.
        for (const text of allRichText(q)) {
          for (const part of splitMath(text)) {
            if (part.kind === "text") {
              expect(part.value, `${where}: unbalanced math in "${text}"`).not.toMatch(/\\\(|\\\)|\\\[|\\\]/);
            } else {
              expect(() => katex.renderToString(part.value, { throwOnError: true }), `${where}: ${part.value}`).not.toThrow();
            }
          }
          expect(text, where).not.toMatch(/NaN|undefined|Infinity|\+ -|- -/);
        }

        if (q.type === "mc") {
          expect(q.choices!.length, where).toBeGreaterThanOrEqual(3);
          expect(new Set(q.choices).size, where).toBe(q.choices!.length);
          expect(q.choices, where).toContain(q.answer);
          expect(gradeResponse(q, q.answer).correct, where).toBe(true);
          const wrong = q.choices!.find((c) => c !== q.answer)!;
          expect(gradeResponse(q, wrong).correct, where).toBe(false);
        } else if (q.type === "numeric") {
          const v = parseNumber(q.answer);
          expect(v, `${where}: answer "${q.answer}"`).not.toBeNull();
          expect(Number.isFinite(v), where).toBe(true);
          expect(gradeResponse(q, q.answer).correct, where).toBe(true);
          expect(gradeResponse(q, String(v! + 1)).correct, where).toBe(false);
        } else {
          expect(q.rubric, where).toBeTruthy();
          expect(q.answerDisplay.length, where).toBeGreaterThan(10);
        }
      }
    });
  }
});

describe("answers are mathematically correct", () => {
  // "Solve \(LHS = RHS\)" questions: substituting the answer must balance the equation.
  const solveTemplates = questionTemplates.filter(
    (t) => t.type === "numeric" && /^Solve/.test(t.generate(new Rng(1)).prompt),
  );

  it("finds the equation-solving templates", () => {
    expect(solveTemplates.length).toBeGreaterThanOrEqual(12);
  });

  for (const t of solveTemplates) {
    it(`${t.id} solutions satisfy the equation`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 104729));
        const eq = q.prompt.match(/^Solve \\\((.*?)\\\)/)![1];
        const [lhs, rhs] = latexToMath(eq).split("=");
        const x = parseNumber(q.answer)!;
        const l = evaluate(lhs, { x });
        const r = evaluate(rhs, { x });
        expect(Math.abs(l - r), `${t.id} seed ${seed}: ${eq}, x = ${q.answer}`).toBeLessThan(0.02);
      }
    });
  }

  // Inequality multiple choice: the correct choice must match the original inequality on both sides of the boundary.
  const ineqTemplates = questionTemplates.filter((t) => t.lesson === "inequalities" && t.type === "mc" && t.skill.startsWith("Solve"));
  const cmp = (op: string, a: number, b: number) =>
    ({ "<": a < b, ">": a > b, "\\le": a <= b, "\\ge": a >= b })[op]!;

  for (const t of ineqTemplates) {
    it(`${t.id} inequality answers are correct`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 31337));
        const orig = q.prompt.match(/^Solve \\\((.*?)\\\)/)![1];
        const om = orig.match(/^(.*?) (<|>|\\le|\\ge) (.*)$/)!;
        const ans = q.answer.match(/^\\\(x (<|>|\\le|\\ge) (.*)\\\)$/)!;
        const k = evaluate(latexToMath(ans[2]));
        for (const x of [k - 0.5, k, k + 0.5]) {
          const lv = evaluate(latexToMath(om[1]), { x });
          const rv = evaluate(latexToMath(om[3]), { x });
          expect(cmp(ans[1], x, k), `${t.id} seed ${seed}: ${orig} vs ${q.answer} at x=${x}`).toBe(cmp(om[2], lv, rv));
        }
      }
    });
  }
});

describe("parseNumber", () => {
  it.each([
    ["4", 4],
    ["-3", -3],
    [" 2.5 ", 2.5],
    [".5", 0.5],
    ["3/4", 0.75],
    ["-3/4", -0.75],
    ["- 3 / 4", -0.75],
    ["1 1/2", 1.5],
    ["x = 7", 7],
    ["f(3) = 10", 10],
    ["$1,250", 1250],
    ["−2", -2],
    ["35%", 35],
    ["12.5 %", 12.5],
  ])("parses %s", (input, expected) => {
    expect(parseNumber(input)).toBeCloseTo(expected);
  });

  it.each(["", "abc", "3x", "1/0", "2+2"])("rejects %s", (input) => {
    expect(parseNumber(input)).toBeNull();
  });
});

describe("premade assessments", () => {
  const premades = premadeAssessments();
  const ids = new Set(questionTemplates.map((t) => t.id));

  it("include homework, quizzes and unit tests for every course", () => {
    for (const course of courses) {
      const mine = premades.filter((p) => p.courseSlug === course.slug);
      const quizzes = course.units.reduce(
        (n, u) => n + Math.ceil(course.lessons.filter((l) => l.unit === u.number).length / 2),
        0,
      );
      expect(mine.filter((p) => p.kind === "homework").length, course.slug).toBe(course.lessons.length);
      expect(mine.filter((p) => p.kind === "quiz").length, course.slug).toBe(quizzes);
      expect(mine.filter((p) => p.kind === "test").length, course.slug).toBe(course.units.length);
    }
  });

  it("only reference existing templates and are not empty", () => {
    for (const p of premades) {
      expect(p.templateIds.length, p.id).toBeGreaterThanOrEqual(5);
      for (const id of p.templateIds) expect(ids.has(id), `${p.id}: ${id}`).toBe(true);
    }
  });
});
