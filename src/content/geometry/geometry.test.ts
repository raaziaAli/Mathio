import katex from "katex";
import { evaluate } from "mathjs";
import { describe, expect, it } from "vitest";
import { courses, questionTemplates } from "@/content";
import { Layout } from "@/lib/figures/svg";
import { Rng } from "@/lib/questions/rng";
import { splitMath } from "@/lib/richtext";
import { geometry, geometryQuestions } from ".";

const SEEDS = 200;

/** Every opened tag is closed in order, and no number in the markup is broken. */
function checkSvg(svg: string, where: string) {
  expect(svg.startsWith("<svg "), where).toBe(true);
  expect(svg.endsWith("</svg>"), where).toBe(true);
  expect(svg, where).not.toMatch(/NaN|undefined|Infinity/);
  const stack: string[] = [];
  for (const [, close, name, selfClose] of svg.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (selfClose) continue;
    if (close) expect(stack.pop(), `${where}: </${name}>`).toBe(name);
    else stack.push(name);
  }
  expect(stack, where).toEqual([]);
}

describe("geometry course", () => {
  it("has 8 lessons across 2 units and about 100 templates", () => {
    expect(geometry.lessons.length).toBe(8);
    expect(geometry.units.length).toBe(2);
    expect(geometryQuestions.length).toBeGreaterThanOrEqual(95);
  });

  it("uses lesson slugs that no other course uses", () => {
    const slugs = courses.flatMap((c) => c.lessons.map((l) => l.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const l of geometry.lessons) expect(l.slug.startsWith("geo-"), l.slug).toBe(true);
  });

  it("template ids are prefixed and unique across the whole bank", () => {
    for (const t of geometryQuestions) expect(t.id.startsWith("geo."), t.id).toBe(true);
    const ids = questionTemplates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("diagram labels find a clear spot (no crossing lines, overlaps or clipping)", () => {
    const crowded: string[] = [];
    let total = 0;
    for (const t of geometryQuestions) {
      for (let s = 1; s <= 40; s++) {
        Layout.misses.length = 0;
        const q = t.generate(new Rng(s * 7919));
        if (!q.figure) continue;
        total++;
        if (Layout.misses.length) crowded.push(`${t.id}#${s}: ${Layout.misses.join(", ")}`);
      }
    }
    // Only coordinate grids where two triangles overlap may be a little crowded.
    expect(crowded.filter((c) => !c.startsWith("geo.l5.")), crowded.join("\n")).toEqual([]);
    expect(crowded.length / total).toBeLessThan(0.02);
  });

  it("lesson figures are well-formed SVG", () => {
    for (const l of geometry.lessons) if (l.launchFigure) checkSvg(l.launchFigure, l.slug);
  });

  for (const t of geometryQuestions) {
    it(`${t.id} figures are well-formed and expressions make sense`, () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const q = t.generate(new Rng(seed * 6007));
        const where = `${t.id} seed ${seed * 6007}`;
        if (q.figure) checkSvg(q.figure, where);

        // Every auto-graded question has a worked solution, and every step renders.
        if (q.type !== "written") expect(q.solution?.length, `${where}: missing solution`).toBeGreaterThan(0);
        for (const step of q.solution ?? []) {
          expect(step, where).not.toMatch(/NaN|undefined|Infinity|\+ -|- -/);
          for (const part of splitMath(step)) {
            if (part.kind === "text") expect(part.value, `${where}: unbalanced math in "${step}"`).not.toMatch(/\\\(|\\\)|\\\[|\\\]/);
            else expect(() => katex.renderToString(part.value, { throwOnError: true }), `${where}: ${part.value}`).not.toThrow();
          }
        }

        // When the answer key gives x, every angle expression must be a real angle and every length positive.
        const xMatch = q.type === "numeric" && /Find \\\(x\\\)/.test(q.prompt) ? q.answer : q.answerDisplay.match(/x = (-?\d+)/)?.[1];
        if (xMatch === undefined) continue;
        const x = Number(xMatch);
        for (const [, expr] of q.prompt.matchAll(/\(([^()]*x[^()]*)\)\^\\circ/g)) {
          const v = evaluate(expr.replace(/(\d)x/g, "$1*x"), { x });
          expect(v, `${where}: (${expr})° at x = ${x}`).toBeGreaterThan(0);
          expect(v, `${where}: (${expr})° at x = ${x}`).toBeLessThan(360);
        }
        for (const [, expr] of q.prompt.matchAll(/[A-Z]{2} = ([^\\]*x[^\\]*)\\\)/g)) {
          const v = evaluate(expr.replace(/(\d)x/g, "$1*x"), { x });
          expect(v, `${where}: ${expr} at x = ${x}`).toBeGreaterThan(0);
        }
      }
    });
  }
});
