/**
 * Independent answer checks: each test reads the numbers back out of the
 * question text and recomputes the answer from scratch, so a slip in a
 * generator (wrong formula, swapped coordinates) fails here even when the
 * generator is internally consistent.
 */
import { describe, expect, it } from "vitest";
import { evaluate } from "mathjs";
import { getTemplate } from "@/content";
import type { GeneratedQuestion } from "@/lib/questions/types";
import { Rng } from "@/lib/questions/rng";

const SEEDS = 300;
type XY = [number, number];

function each(id: string, check: (q: GeneratedQuestion, where: string) => void) {
  it(id, () => {
    const t = getTemplate(id);
    expect(t, id).toBeDefined();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const q = t!.generate(new Rng(seed * 2741));
      check(q, `${id} seed ${seed * 2741}: ${q.prompt}`);
    }
  });
}

/** All ordered pairs written in the text, in order. */
function points(text: string): XY[] {
  return [...text.matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].map((mm) => [Number(mm[1]), Number(mm[2])]);
}
const pointOf = (text: string): XY => points(text)[0];
const same = (a: XY, b: XY) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
/** The x value stated in an answer key ("x = 7"). */
const xOf = (q: GeneratedQuestion) => Number(q.answerDisplay.match(/x = (-?\d+)/)![1]);
/** Angle expressions like (3x + 5)^\circ in order. */
const angleExprs = (text: string) => [...text.matchAll(/(?:\(([^()]*x[^()]*)\)|(\d*x))\^\\circ/g)].map((mm) => mm[1] ?? mm[2]);
const at = (expr: string, x: number) => Number(evaluate(expr.replace(/(\d)x/g, "$1*x"), { x }));
/** Value of a radical answer like "6\sqrt{2}" or "\sqrt{17}" or "5". */
function radical(tex: string): number {
  const mm = tex.match(/^(\d*)\\sqrt\{(\d+)\}$/);
  if (mm) return (mm[1] ? Number(mm[1]) : 1) * Math.sqrt(Number(mm[2]));
  return Number(tex);
}
const inner = (richMath: string) => richMath.replace(/^\\\(|\\\)$/g, "");

describe("coordinate geometry answers", () => {
  each("geo.l1.4", (q, w) => {
    const [a, b] = points(q.prompt);
    expect(same(pointOf(q.answer), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), w).toBe(true);
  });
  each("geo.l1.5", (q, w) => {
    const [M, A] = points(q.prompt);
    expect(same(pointOf(q.answer), [2 * M[0] - A[0], 2 * M[1] - A[1]]), w).toBe(true);
  });
  each("geo.l1.7", (q, w) => {
    const [a, b] = points(q.prompt);
    expect(Number(q.answer), w).toBe(Math.hypot(a[0] - b[0], a[1] - b[1]));
  });
  each("geo.l1.8", (q, w) => {
    const [a, b] = points(q.prompt);
    expect(Number(q.answer), w).toBeCloseTo(Math.hypot(a[0] - b[0], a[1] - b[1]), 9);
  });
  each("geo.l1.9", (q, w) => {
    const [a, b] = points(q.prompt);
    expect(Number(q.answer), w).toBeCloseTo(Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 10) / 10, 9);
  });
  each("geo.l1.10", (q, w) => {
    const [a, b] = points(q.prompt);
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    expect(radical(inner(q.answer)), w).toBeCloseTo(d, 9);
    // Simplest form: what is left under the root has no square factor.
    const under = Number(inner(q.answer).match(/\\sqrt\{(\d+)\}/)?.[1] ?? 1);
    for (let f = 2; f * f <= under; f++) expect(under % (f * f), w).not.toBe(0);
    // No other choice has the same value.
    for (const c of q.choices!) if (c !== q.answer) expect(Math.abs(radical(inner(c)) - d), `${w}: ${c}`).toBeGreaterThan(1e-6);
  });
  each("geo.l1.11", (q, w) => {
    const [A, B, C] = points(q.prompt);
    const d = (p: XY, r: XY) => Math.hypot(p[0] - r[0], p[1] - r[1]);
    expect(Number(q.answer), w).toBeCloseTo(d(A, B) + d(B, C) + d(C, A), 9);
  });
  each("geo.l1.12", (q, w) => {
    const [A, B] = points(q.prompt);
    const k = Number(q.prompt.match(/1 : (\d)/)![1]);
    const P: XY = [A[0] + (B[0] - A[0]) / (k + 1), A[1] + (B[1] - A[1]) / (k + 1)];
    expect(same(pointOf(q.answer), P), w).toBe(true);
  });
});

describe("transformation answers", () => {
  const rot = (p: XY, deg: number): XY => {
    const r = (deg * Math.PI) / 180;
    return [Math.round(p[0] * Math.cos(r) - p[1] * Math.sin(r)), Math.round(p[0] * Math.sin(r) + p[1] * Math.cos(r))];
  };
  const turn = (prompt: string) =>
    /90\^\\circ\\\) clockwise/.test(prompt) ? -90 : /270\^\\circ\\\) counterclockwise/.test(prompt) ? 270 : /180\^\\circ/.test(prompt) ? 180 : 90;

  each("geo.l5.1", (q, w) => {
    const p = pointOf(q.prompt);
    const [, a, b] = q.prompt.match(/\(x ([+-] \d+), y ([+-] \d+)\)/)!.map((s) => s.replace(" ", ""));
    expect(same(pointOf(q.answer), [p[0] + Number(a), p[1] + Number(b)]), w).toBe(true);
  });
  each("geo.l5.3", (q, w) => expect(same(pointOf(q.answer), [pointOf(q.prompt)[0], -pointOf(q.prompt)[1]]), w).toBe(true));
  each("geo.l5.4", (q, w) => expect(same(pointOf(q.answer), [-pointOf(q.prompt)[0], pointOf(q.prompt)[1]]), w).toBe(true));
  each("geo.l5.5", (q, w) => expect(same(pointOf(q.answer), [pointOf(q.prompt)[1], pointOf(q.prompt)[0]]), w).toBe(true));
  each("geo.l5.6", (q, w) => {
    const p = pointOf(q.prompt);
    const [, axis, k] = q.prompt.match(/line \\\(([xy]) = (-?\d+)\\\)/)!;
    const img: XY = axis === "x" ? [2 * Number(k) - p[0], p[1]] : [p[0], 2 * Number(k) - p[1]];
    expect(same(pointOf(q.answer), img), w).toBe(true);
  });
  each("geo.l5.9", (q, w) => {
    const [a, b] = points(q.prompt);
    const ans = inner(q.answer);
    if (a[0] === b[0]) expect(ans, w).toBe(`y = ${(a[1] + b[1]) / 2}`);
    else expect(ans, w).toBe(`x = ${(a[0] + b[0]) / 2}`);
  });
  for (const id of ["geo.l6.1", "geo.l6.2", "geo.l6.3"]) {
    each(id, (q, w) => expect(same(pointOf(q.answer), rot(pointOf(q.prompt), turn(q.prompt))), w).toBe(true));
  }
  each("geo.l6.4", (q, w) => {
    const [p, img] = points(q.prompt);
    const name = same(rot(p, 90), img) ? "90° counterclockwise" : same(rot(p, 180), img) ? "180°" : "90° clockwise";
    expect(same(rot(p, -90), img) || name !== "90° clockwise", w).toBe(true);
    expect(q.answer, w).toBe(name);
  });
  each("geo.l6.6", (q, w) => {
    const [p, c] = points(q.prompt);
    const r = rot([p[0] - c[0], p[1] - c[1]], turn(q.prompt));
    expect(same(pointOf(q.answer), [r[0] + c[0], r[1] + c[1]]), w).toBe(true);
  });
});

describe("angle answers", () => {
  /** Two expressions related by `rel`, checked at the x given in the key. */
  function relation(id: string, rel: "equal" | 90 | 180) {
    each(id, (q, w) => {
      const [e1, e2] = angleExprs(q.prompt);
      const x = q.type === "numeric" && /Find \\\(x\\\)/.test(q.prompt) ? Number(q.answer) : xOf(q);
      const v1 = at(e1, x);
      const v2 = at(e2, x);
      if (rel === "equal") expect(v1, w).toBeCloseTo(v2, 9);
      else expect(v1 + v2, w).toBeCloseTo(rel, 9);
      expect(Math.min(v1, v2), w).toBeGreaterThan(0);
    });
  }
  relation("geo.l2.3", "equal");
  relation("geo.l2.4", 180);
  relation("geo.l2.6", "equal");
  relation("geo.l2.8", 90);
  relation("geo.l2.11", 90);
  relation("geo.l3.3", "equal");
  relation("geo.l3.4", "equal");
  relation("geo.l3.5", 180);
  relation("geo.l3.6", "equal");
  relation("geo.l3.10", 180);
  relation("geo.l4.7", 90);
  relation("geo.l7.6", "equal");
  relation("geo.l8.10", "equal");

  // Transversal angles, worked out from the picture: at each intersection, the
  // upper-left and lower-right angles are vertical; the two intersections match.
  const equalTo = (i: number, j: number) => {
    const shape = (n: number) => {
      const k = (n - 1) % 4;
      const upper = k < 2;
      const right = k % 2 === 1;
      return upper === right;
    };
    return shape(i) === shape(j);
  };
  each("geo.l3.2", (q, w) => {
    const [, i, v, j] = q.prompt.match(/m\\angle (\d) = (\d+)\^\\circ.*m\\angle (\d)/)!.map(Number);
    expect(Number(q.answer), w).toBe(equalTo(i, j) ? v : 180 - v);
  });
  each("geo.l3.1", (q, w) => {
    const [i, j] = [...q.prompt.matchAll(/\\angle (\d)/g)].map((mm) => Number(mm[1])).sort();
    const sameSide = (i - 1) % 2 === (j - 1) % 2;
    const interior = (n: number) => [3, 4, 5, 6].includes(n);
    const expected =
      j - i === 4 ? "corresponding angles" : interior(i) && interior(j) ? (sameSide ? "same-side interior angles" : "alternate interior angles") : "alternate exterior angles";
    expect(q.answer, w).toBe(expected);
  });
  each("geo.l3.11", (q, w) => {
    const [i, j] = [...inner(q.answer).matchAll(/\\angle (\d)/g)].map((mm) => Number(mm[1]));
    expect(equalTo(i, j), w).toBe(false);
    for (const c of q.choices!) {
      if (c === q.answer) continue;
      const [a, b] = [...inner(c).matchAll(/\\angle (\d)/g)].map((mm) => Number(mm[1]));
      expect(equalTo(a, b), `${w}: ${c}`).toBe(true);
    }
  });

  each("geo.l4.1", (q, w) => {
    const [a, b] = [...q.prompt.matchAll(/= (\d+)\^\\circ/g)].map((mm) => Number(mm[1]));
    expect(Number(q.answer), w).toBe(180 - a - b);
  });
  each("geo.l4.4", (q, w) => {
    const a = Number(q.prompt.match(/m\\angle A = (\d+)\^\\circ/)![1]);
    const [b, ext] = angleExprs(q.prompt);
    const x = Number(q.answer);
    expect(a + at(b, x), w).toBeCloseTo(at(ext, x), 9);
    // The equation must pin down x: the x terms cannot cancel.
    expect(at(b, x + 1) - at(b, x), w).not.toBeCloseTo(at(ext, x + 1) - at(ext, x), 9);
  });
  each("geo.l4.5", (q, w) => {
    const [a, b] = [...q.prompt.matchAll(/(\d+)\^\\circ/g)].map((mm) => Number(mm[1]));
    const angles = [a, b, 180 - a - b];
    const max = Math.max(...angles);
    const kind = angles.every((v) => v === 60) ? "equiangular" : max === 90 ? "right" : max > 90 ? "obtuse" : "acute";
    expect(q.answer, w).toBe(kind);
    if (kind === "equiangular") expect(q.choices, w).not.toContain("acute");
  });
  each("geo.l4.6", (q, w) => {
    const s = [...q.prompt.matchAll(/\\\((\d+)\\\)/g)].map((mm) => Number(mm[1]));
    expect(s[0] + s[1] > s[2] && s[1] + s[2] > s[0] && s[0] + s[2] > s[1], w).toBe(true);
    const kind = new Set(s).size === 1 ? "equilateral" : new Set(s).size === 2 ? "isosceles" : "scalene";
    expect(q.answer, w).toBe(kind);
    if (kind === "equilateral") expect(q.choices, w).not.toContain("isosceles");
  });
  each("geo.l4.11", (q, w) => {
    const [a, ext] = [...q.prompt.matchAll(/(\d+)\^\\circ/g)].map((mm) => Number(mm[1]));
    expect(Number(q.answer), w).toBe(ext - a);
    expect(180 - ext, w).toBeGreaterThan(0);
  });
  each("geo.l7.4", (q, w) => {
    const [, t1, t2] = q.prompt.match(/\\triangle (\w{3}) \\cong \\triangle (\w{3})/)!;
    const given = [...q.prompt.matchAll(/m\\angle (\w) = (\d+)\^\\circ/g)].map((mm) => [mm[1], Number(mm[2])] as const);
    const ask = q.prompt.match(/Find \\\(m\\angle (\w)\\\)/)![1];
    // Index of each named angle in the correspondence.
    const idx = (name: string) => (t1.includes(name) ? t1.indexOf(name) : t2.indexOf(name));
    const known = new Map(given.map(([n, v]) => [idx(n), v]));
    expect(known.size, w).toBe(2);
    expect(known.has(idx(ask)), w).toBe(false);
    expect(Number(q.answer), w).toBe(180 - [...known.values()].reduce((s, v) => s + v, 0));
  });
});
