import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { frac, fracText, gcd, m, paren } from "@/lib/questions/format";
import type { QuestionTemplate } from "@/lib/questions/types";
import { cplx, fac, lead, poly, rootTex, sqrtParts, units, vform } from "./format";

const pt = (x: number, y: number) => m(`(${x}, ${y})`);
const or = (a: string, b: string) => `${m(`x = ${a}`)} or ${m(`x = ${b}`)}`;
/** ", which simplifies to ..." for (n ± √D) / d in lowest terms, or "." if it is already simplest. */
function simplest(n: number, D: number, d: number): string {
  const [o, i] = sqrtParts(D);
  const g = gcd(gcd(n, o), d);
  const nn = n / g;
  const oo = o / g;
  let dd = d / g;
  let top = `${nn} \\pm ${oo === 1 ? "" : oo}\\sqrt{${i}}`;
  if (dd < 0) {
    dd = -dd;
    top = `${-nn} \\pm ${oo === 1 ? "" : oo}\\sqrt{${i}}`;
  }
  const out = dd === 1 ? `x = ${top}` : `x = \\frac{${top}}{${dd}}`;
  return o === 1 && g === 1 ? "." : `, which simplifies to ${m(out)}.`;
}

const NON_SQUARES = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20];

// ───────────── Lesson 1: Vertex form and transformations ─────────────
const l1 = lessonTemplates("a2.l1", "a2-vertex-form", [
  {
    skill: "Identify the vertex from vertex form",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const h = r.nonzero(-6, 6);
      const k = r.nonzero(-8, 8);
      return mcQ(r, {
        prompt: `What is the vertex of the graph of ${m(`y = ${vform(a, h, k)}`)}?`,
        correct: pt(h, k),
        wrong: [pt(-h, k), pt(h, -k), pt(-h, -k)],
      });
    },
  },
  {
    skill: "Find the axis of symmetry",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const h = r.nonzero(-9, 9);
      const k = r.int(-9, 9);
      return numQ({
        prompt: `The axis of symmetry of the graph of ${m(`y = ${vform(a, h, k)}`)} is the line ${m("x = c")}. What is ${m("c")}?`,
        answer: h,
      });
    },
  },
  {
    skill: "Decide whether the vertex is a maximum or minimum",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const h = r.nonzero(-7, 7);
      const k = r.nonzero(-9, 9, [h]);
      const opt = (kind: string, v: number) => `a ${kind} value of ${m(v)}`;
      return mcQ(r, {
        prompt: `Which describes the function ${m(`f(x) = ${vform(a, h, k)}`)}?`,
        correct: opt(a > 0 ? "minimum" : "maximum", k),
        wrong: [opt(a > 0 ? "maximum" : "minimum", k), opt(a > 0 ? "minimum" : "maximum", h), opt(a > 0 ? "maximum" : "minimum", h)],
      });
    },
  },
  {
    skill: "Describe a translation of y = x²",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const h = r.nonzero(-6, 6);
      const k = r.nonzero(-8, 8);
      const say = (hh: number, kk: number) =>
        `${units(Math.abs(hh))} ${hh > 0 ? "right" : "left"} and ${units(Math.abs(kk))} ${kk > 0 ? "up" : "down"}`;
      return mcQ(r, {
        prompt: `How is the graph of ${m(`y = ${vform(1, h, k)}`)} related to the graph of ${m("y = x^2")}? It is shifted...`,
        correct: say(h, k),
        wrong: [say(-h, k), say(h, -k), say(-h, -k)],
      });
    },
  },
  {
    skill: "Describe the effect of a",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([
        { v: 2, t: "2" },
        { v: 3, t: "3" },
        { v: 5, t: "5" },
        { v: 0.5, t: "\\frac{1}{2}" },
        { v: 0.25, t: "\\frac{1}{4}" },
        { v: -2, t: "-2" },
        { v: -4, t: "-4" },
        { v: -1 / 3, t: "-\\frac{1}{3}" },
        { v: -0.5, t: "-\\frac{1}{2}" },
      ]);
      const say = (narrow: boolean, up: boolean) =>
        `It is ${narrow ? "narrower" : "wider"} than ${m("y = x^2")} and opens ${up ? "up" : "down"}.`;
      const narrow = Math.abs(a.v) > 1;
      const up = a.v > 0;
      return mcQ(r, {
        prompt: `Which describes the graph of ${m(`y = ${a.t}x^2`)}?`,
        correct: say(narrow, up),
        wrong: [say(!narrow, up), say(narrow, !up), say(!narrow, !up)],
      });
    },
  },
  {
    skill: "Write an equation from a description of transformations",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const s = r.sign();
      const h = r.nonzero(-6, 6);
      const k = r.nonzero(-8, 8);
      const desc = `${s < 0 ? "reflected over the x-axis, then " : ""}shifted ${units(Math.abs(h))} ${h > 0 ? "right" : "left"} and ${units(Math.abs(k))} ${k > 0 ? "up" : "down"}`;
      return mcQ(r, {
        prompt: `The graph of ${m("y = x^2")} is ${desc}. Which equation describes the new graph?`,
        correct: m(`y = ${vform(s, h, k)}`),
        wrong: [m(`y = ${vform(s, -h, k)}`), m(`y = ${vform(s, h, -k)}`), m(`y = ${vform(-s, h, k)}`), m(`y = ${vform(s, -h, -k)}`)],
      });
    },
  },
  {
    skill: "Evaluate a quadratic in vertex form",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const h = r.nonzero(-5, 5);
      const k = r.int(-9, 9);
      const x = r.int(-5, 5);
      return numQ({
        prompt: `Let ${m(`f(x) = ${vform(a, h, k)}`)}. Find ${m(`f(${x})`)}.`,
        answer: a * (x - h) ** 2 + k,
      });
    },
  },
  {
    skill: "Find a from the vertex and a point",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const h = r.int(-5, 5);
      const k = r.int(-8, 8);
      const d = r.nonzero(-3, 3);
      return numQ({
        prompt: `A parabola has its vertex at ${pt(h, k)} and passes through the point ${pt(h + d, a * d * d + k)}. Its equation is ${m("y = a(x - h)^2 + k")}. What is the value of ${m("a")}?`,
        answer: a,
      });
    },
  },
  {
    skill: "Write the equation from the vertex and a point",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-3, 3, [1, -1]);
      const h = r.nonzero(-5, 5);
      const k = r.nonzero(-8, 8);
      const d = r.nonzero(-2, 2);
      return mcQ(r, {
        prompt: `Which equation describes the parabola with vertex ${pt(h, k)} that passes through ${pt(h + d, a * d * d + k)}?`,
        correct: m(`y = ${vform(a, h, k)}`),
        wrong: [m(`y = ${vform(-a, h, k)}`), m(`y = ${vform(a, -h, k)}`), m(`y = ${vform(a, h, -k)}`), m(`y = ${vform(1, h, k)}`)],
      });
    },
  },
  {
    skill: "Compare the widths of parabolas",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const pool = [
        { v: 1 / 4, t: "\\frac{1}{4}" },
        { v: 1 / 3, t: "\\frac{1}{3}" },
        { v: 1 / 2, t: "\\frac{1}{2}" },
        { v: 2, t: "2" },
        { v: 3, t: "3" },
        { v: 4, t: "4" },
        { v: 5, t: "5" },
      ];
      const picks = r.shuffle(pool).slice(0, 4).map((p) => {
        const s = r.sign();
        return { v: s * p.v, t: s < 0 ? `-${p.t}` : p.t };
      });
      const widest = r.next() < 0.5;
      const sorted = [...picks].sort((p, q) => Math.abs(q.v) - Math.abs(p.v));
      const target = widest ? sorted[sorted.length - 1] : sorted[0];
      const show = (p: { t: string }) => m(`y = ${p.t}x^2`);
      return mcQ(r, {
        prompt: `Which parabola is the ${widest ? "widest" : "narrowest"}?`,
        correct: show(target),
        wrong: picks.filter((p) => p !== target).map(show),
      });
    },
  },
  {
    skill: "Count x-intercepts from vertex form",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const h = r.nonzero(-6, 6);
      const k = r.next() < 0.2 ? 0 : r.nonzero(-9, 9);
      const count = k === 0 ? 1 : a * k < 0 ? 2 : 0;
      const say = ["no x-intercepts", "exactly one x-intercept", "two x-intercepts"];
      return mcQ(r, {
        prompt: `Without graphing, decide how many ${m("x")}-intercepts the graph of ${m(`y = ${vform(a, h, k)}`)} has.`,
        correct: say[count],
        wrong: say.filter((_, i) => i !== count),
      });
    },
  },
  {
    skill: "Find the range of a quadratic",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const h = r.nonzero(-7, 7);
      const k = r.nonzero(-9, 9, [h]);
      const ge = a > 0;
      return mcQ(r, {
        prompt: `What is the range of ${m(`f(x) = ${vform(a, h, k)}`)}?`,
        correct: m(`y ${ge ? "\\ge" : "\\le"} ${k}`),
        wrong: [m(`y ${ge ? "\\le" : "\\ge"} ${k}`), m(`y ${ge ? "\\ge" : "\\le"} ${h}`), m(`y ${ge ? "\\le" : "\\ge"} ${h}`)],
      });
    },
  },
  {
    skill: "Explain a vertex error",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const h = -r.int(1, 7);
      const k = -r.int(1, 9);
      const a = r.int(2, 4);
      return writtenQ({
        prompt: `Jordan says the vertex of ${m(`y = ${vform(a, h, k)}`)} is ${pt(-h, k)}. Is Jordan right? Explain, and describe how the graph is related to ${m("y = x^2")}.`,
        model: `No. Vertex form is ${m("y = a(x - h)^2 + k")}, and ${m(fac(h))} is ${m(`(x - (${h}))`)}, so ${m(`h = ${h}`)}. The vertex is ${pt(h, k)}. The graph is ${m("y = x^2")} stretched vertically by a factor of ${a}, shifted ${units(-h)} left and ${units(-k)} down.`,
        rubric: "1 point: correct vertex with a reason based on the sign inside the parentheses. 1 point: correct description of the stretch and both shifts.",
      });
    },
  },
]);

// ───────────── Lesson 2: Standard, factored and vertex form ─────────────
const l2 = lessonTemplates("a2.l2", "a2-quadratic-forms", [
  {
    skill: "Find the y-intercept from vertex form",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const h = r.nonzero(-5, 5);
      const k = r.int(-9, 9);
      return numQ({
        prompt: `What is the ${m("y")}-intercept of the graph of ${m(`y = ${vform(a, h, k)}`)}?`,
        answer: a * h * h + k,
      });
    },
  },
  {
    skill: "Find the y-intercept from factored form",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const p = r.nonzero(-8, 8);
      const q = r.nonzero(-8, 8, [p]);
      return numQ({
        prompt: `What is the ${m("y")}-intercept of the graph of ${m(`y = ${lead(a)}${fac(p)}${fac(q)}`)}?`,
        answer: a * p * q,
      });
    },
  },
  {
    skill: "Find the zeros from factored form",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const p = r.nonzero(-9, 9);
      const q = r.nonzero(-9, 9, [p, -p]);
      const pair = (x: number, y: number) => `${m(Math.min(x, y))} and ${m(Math.max(x, y))}`;
      return mcQ(r, {
        prompt: `What are the zeros of ${m(`f(x) = ${lead(a)}${fac(p)}${fac(q)}`)}?`,
        correct: pair(p, q),
        wrong: [pair(-p, -q), pair(p, -q), pair(-p, q)],
      });
    },
  },
  {
    skill: "Find the x-coordinate of the vertex from standard form",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const b = r.nonzero(-12, 12);
      const c = r.int(-10, 10);
      return numQ({
        prompt: `What is the ${m("x")}-coordinate of the vertex of ${m(`y = ${poly([a, b, c])}`)}?`,
        answer: fracText(-b, 2 * a),
        display: m(frac(-b, 2 * a)),
      });
    },
  },
  {
    skill: "Find the vertex from standard form",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, 1, 2, -1, -2]);
      const h = r.nonzero(-5, 5);
      const k = r.nonzero(-9, 9);
      const b = -2 * a * h;
      const c = a * h * h + k;
      return mcQ(r, {
        prompt: `What is the vertex of the graph of ${m(`y = ${poly([a, b, c])}`)}?`,
        correct: pt(h, k),
        wrong: [pt(-h, 3 * a * h * h + k), pt(h, c), pt(-h, k), pt(h, -k)],
      });
    },
  },
  {
    skill: "Find a maximum height",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const t = r.int(1, 4);
      const s = r.int(0, 30);
      const what = r.pick(["A ball is thrown upward", "A rocket is launched", "A water balloon is launched"]);
      return numQ({
        prompt: `${what}. Its height in feet after ${m("t")} seconds is ${m(`h(t) = ${poly([-16, 32 * t, s], "t")}`)}. What is its maximum height, in feet?`,
        answer: 16 * t * t + s,
      });
    },
  },
  {
    skill: "Find when the maximum occurs",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const n = r.int(2, 9);
      const s = r.int(2, 40);
      return numQ({
        prompt: `A model rocket's height in feet, ${m("t")} seconds after launch, is ${m(`h(t) = ${poly([-16, 16 * n, s], "t")}`)}. After how many seconds does it reach its highest point?`,
        answer: n / 2,
      });
    },
  },
  {
    skill: "Complete the square",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const h = r.nonzero(-7, 7);
      const k = r.nonzero(-12, 12);
      const c = h * h + k;
      return mcQ(r, {
        prompt: `Rewrite ${m(poly([1, -2 * h, c]))} in vertex form.`,
        correct: m(vform(1, h, k)),
        wrong: [m(vform(1, -h, k)), m(vform(1, h, c)), m(vform(1, -h, c)), m(vform(1, h, k + 2 * h * h))],
      });
    },
  },
  {
    skill: "Complete the square when a is not 1",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.pick([2, 3, -2, -3]);
      const h = r.nonzero(-5, 5);
      const k = r.nonzero(-9, 9);
      const c = a * h * h + k;
      return mcQ(r, {
        prompt: `Rewrite ${m(poly([a, -2 * a * h, c]))} in vertex form.`,
        correct: m(vform(a, h, k)),
        wrong: [m(vform(a, h, c - h * h)), m(vform(a, -h, k)), m(vform(1, h, k)), m(vform(a, -a * h, k))],
      });
    },
  },
  {
    skill: "Rewrite vertex form in standard form",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([2, 3, -1, -2]);
      const h = r.nonzero(-5, 5);
      const k = r.nonzero(-9, 9);
      return mcQ(r, {
        prompt: `Which expression is equivalent to ${m(vform(a, h, k))}?`,
        correct: m(poly([a, -2 * a * h, a * h * h + k])),
        wrong: [m(poly([a, 2 * a * h, a * h * h + k])), m(poly([a, -2 * a * h, h * h + k])), m(poly([a, -a * h, a * h * h + k]))],
      });
    },
  },
  {
    skill: "Rewrite factored form in standard form",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = r.nonzero(-9, 9);
      const q = r.nonzero(-9, 9, [p, -p]);
      return mcQ(r, {
        prompt: `Which expression is equivalent to ${m(`${fac(p)}${fac(q)}`)}?`,
        correct: m(poly([1, -(p + q), p * q])),
        wrong: [m(poly([1, p + q, p * q])), m(poly([1, -(p + q), -p * q])), m(poly([1, -(p - q), p * q])), m(poly([1, 0, p * q]))],
      });
    },
  },
  {
    skill: "Find the extreme value from factored form",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const p = r.int(-8, 8);
      let q = r.int(-8, 8);
      if (q === p || (q - p) % 2 !== 0) q = p + 2 * r.nonzero(-4, 4);
      const mid = (p + q) / 2;
      return numQ({
        prompt: `What is the ${a > 0 ? "minimum" : "maximum"} value of ${m(`f(x) = ${lead(a)}${fac(p)}${fac(q)}`)}?`,
        answer: a * (mid - p) * (mid - q),
      });
    },
  },
  {
    skill: "Find the number that completes the square",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const b = r.nonzero(-14, 14);
      return numQ({
        prompt: `What number should be added to ${m(poly([1, b, 0]))} to make a perfect square trinomial?`,
        answer: fracText(b * b, 4),
        display: m(frac(b * b, 4)),
      });
    },
  },
  {
    skill: "Use all three forms",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const p = r.int(-6, 6);
      let q = r.int(-6, 6);
      if (q === p || (q - p) % 2 !== 0) q = p + 2 * r.int(1, 3);
      const h = (p + q) / 2;
      const k = (h - p) * (h - q);
      return writtenQ({
        prompt: `Let ${m(`f(x) = ${poly([1, -(p + q), p * q])}`)}. Write ${m("f")} in factored form and in vertex form. Then give the zeros, the vertex and the ${m("y")}-intercept, and say which form shows each one.`,
        model: `Factored: ${m(`f(x) = ${fac(p)}${fac(q)}`)}, so the zeros are ${m(p)} and ${m(q)}. Vertex form: ${m(`f(x) = ${vform(1, h, k)}`)}, so the vertex is ${pt(h, k)}. The ${m("y")}-intercept is ${m(p * q)}, the constant term of the standard form.`,
        rubric: "1 point: both forms correct. 1 point: zeros, vertex and y-intercept correct and matched to the forms that show them.",
      });
    },
  },
]);

// ───────────── Lesson 3: Solving quadratic equations ─────────────
const l3 = lessonTemplates("a2.l3", "a2-solving-quadratics", [
  {
    skill: "Solve by taking square roots",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const n = r.int(2, 12);
      const a = r.int(1, 4);
      return numQ({
        prompt: `Solve ${m(`${lead(a)}x^2 = ${a * n * n}`)}. Enter the positive solution.`,
        answer: n,
      });
    },
  },
  {
    skill: "Solve a squared binomial equation",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 4);
      const h = r.nonzero(-6, 6);
      const d = r.int(1, 6);
      const k = r.int(-10, 10);
      return numQ({
        prompt: `Solve ${m(`${vform(a, h, k)} = ${a * d * d + k}`)}. Enter the larger solution.`,
        answer: h + d,
      });
    },
  },
  {
    skill: "Solve by factoring",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = r.nonzero(-9, 9);
      const q = r.nonzero(-9, 9, [p]);
      return numQ({
        prompt: `Solve ${m(`${poly([1, -(p + q), p * q])} = 0`)}. Enter the smaller solution.`,
        answer: Math.min(p, q),
      });
    },
  },
  {
    skill: "Solve by factoring when a is not 1",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const p = r.pick([2, 3, 5]);
      let q = r.nonzero(-7, 7);
      while (q % p === 0) q = r.nonzero(-7, 7);
      const s = r.nonzero(-6, 6);
      // (px + q)(x - s) = 0
      const cs = [p, q - p * s, -q * s];
      return mcQ(r, {
        prompt: `Solve ${m(`${poly(cs)} = 0`)}.`,
        correct: or(`${s}`, frac(-q, p)),
        wrong: [or(`${-s}`, frac(q, p)), or(`${s}`, frac(q, p)), or(`${-s}`, frac(-q, p)), or(`${s}`, `${-q}`)],
      });
    },
  },
  {
    skill: "Solve with irrational solutions",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const B = r.nonzero(-6, 6);
      const D = r.pick(NON_SQUARES);
      const c = B * B - D;
      const pm = (center: number, root: string) => m(`x = ${center} \\pm ${root}`);
      return mcQ(r, {
        prompt: `Solve ${m(`${poly([1, 2 * B, c])} = 0`)}.`,
        correct: pm(-B, rootTex(D)),
        wrong: [pm(B, rootTex(D)), pm(-B, `${D}`), pm(-2 * B, rootTex(D))],
      });
    },
  },
  {
    skill: "Compute the discriminant",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.int(-9, 9);
      const c = r.nonzero(-9, 9);
      return numQ({
        prompt: `What is the value of the discriminant of ${m(`${poly([a, b, c])} = 0`)}?`,
        answer: b * b - 4 * a * c,
      });
    },
  },
  {
    skill: "Use the discriminant to count solutions",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const kind = r.int(0, 2);
      const a = r.nonzero(-3, 3);
      const h = r.nonzero(-5, 5);
      const d = r.int(1, 3);
      const extra = kind === 1 ? 0 : kind === 2 ? -a * d * d : a * d * d;
      const say = ["no real solutions", "exactly one real solution", "two real solutions"];
      return mcQ(r, {
        prompt: `How many real solutions does ${m(`${poly([a, -2 * a * h, a * h * h + extra])} = 0`)} have?`,
        correct: say[kind],
        wrong: say.filter((_, i) => i !== kind),
      });
    },
  },
  {
    skill: "Use the quadratic formula",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const p = r.int(1, 3);
      const t = r.pick([2, 3]);
      const q = r.nonzero(-7, 7);
      let s = r.nonzero(-7, 7);
      while (s * p === q * t) s = r.nonzero(-7, 7); // keep the two roots different
      // (px + q)(tx + s) = 0
      const cs = [p * t, p * s + q * t, q * s];
      let roots: Array<[number, number]> = [
        [-q, p],
        [-s, t],
      ];
      roots = roots.sort((x, y) => x[0] / x[1] - y[0] / y[1]);
      const [n, d] = roots[1];
      return numQ({
        prompt: `Solve ${m(`${poly(cs)} = 0`)}. Enter the larger solution. You may enter a fraction.`,
        answer: fracText(n, d),
        display: m(frac(n, d)),
      });
    },
  },
  {
    skill: "Solve a falling-object problem",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const T = r.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]);
      const H = 16 * T * T;
      const what = r.pick(["A wrench falls from a scaffold", "A pebble is dropped from a cliff", "A pine cone falls from a tall tree"]);
      return numQ({
        prompt: `${what}. Its height in feet after ${m("t")} seconds is ${m(`h = ${H} - 16t^2`)}. After how many seconds does it hit the ground?`,
        answer: T,
        tolerance: 0.01,
      });
    },
  },
  {
    skill: "Solve by factoring out x",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 5);
      const b = r.nonzero(-12, 12, [a, -a]);
      return mcQ(r, {
        prompt: `Solve ${m(`${poly([a, b, 0])} = 0`)}.`,
        correct: or("0", frac(-b, a)),
        wrong: [or("0", frac(b, a)), or("0", `${-b}`), m(`x = ${frac(-b, a)}`), or("0", frac(-a, b))],
      });
    },
  },
  {
    skill: "Find c for exactly one solution",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const b = 2 * r.nonzero(-8, 8);
      return numQ({
        prompt: `For what value of ${m("c")} does ${m(`${poly([1, b, 0])} + c = 0`)} have exactly one real solution?`,
        answer: (b * b) / 4,
      });
    },
  },
  {
    skill: "Find the error in using the zero product property",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      for (;;) {
        const p = r.int(1, 6);
        const q = r.int(1, 6);
        const r1 = r.nonzero(-7, 7);
        const r2 = p - q - r1;
        const N = -p * q - r1 * r2;
        if (N <= 0 || r1 === r2) continue;
        const lo = Math.min(r1, r2);
        const hi = Math.max(r1, r2);
        return writtenQ({
          prompt: `Riley solved ${m(`${fac(p)}${fac(-q)} = ${N}`)} and wrote ${or(`${p}`, `${-q}`)}. Explain Riley's mistake and solve the equation correctly.`,
          model: `The zero product property only works when the product is 0. Expand and set equal to zero: ${m(`${poly([1, q - p, -p * q - N])} = 0`)}, so ${m(`${fac(lo)}${fac(hi)} = 0`)} and ${or(`${lo}`, `${hi}`)}.`,
          rubric: "1 point: explains that the product must equal 0 to use the zero product property. 1 point: correct solutions.",
        });
      }
    },
  },
  {
    skill: "Solve with the quadratic formula and show work",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      for (;;) {
        const a = r.int(1, 3);
        const b = r.nonzero(-7, 7);
        const c = r.nonzero(-6, 6);
        const D = b * b - 4 * a * c;
        if (D <= 0 || Number.isInteger(Math.sqrt(D))) continue;
        return writtenQ({
          prompt: `Use the quadratic formula to solve ${m(`${poly([a, b, c])} = 0`)}. Show your work and give exact answers.`,
          model: `${m(`a = ${a}, b = ${b}, c = ${c}`)}. Discriminant: ${m(`${paren(b)}^2 - 4(${a})(${c}) = ${D}`)}. ${m(`x = \\frac{${-b} \\pm \\sqrt{${D}}}{${2 * a}}`)}${simplest(-b, D, 2 * a)}`,
          rubric: "1 point: correct substitution and discriminant. 1 point: correct exact solutions.",
        });
      }
    },
  },
]);

// ───────────── Lesson 4: Complex numbers ─────────────
const z = (a: number, b: number) => `(${cplx(a, b)})`;

const l4 = lessonTemplates("a2.l4", "a2-complex-numbers", [
  {
    skill: "Simplify the square root of a negative perfect square",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const n = r.int(2, 12);
      return mcQ(r, {
        prompt: `Simplify ${m(`\\sqrt{-${n * n}}`)}.`,
        correct: m(`${n}i`),
        wrong: [m(`-${n}`), m(`${n}`), m(`${n * n}i`)],
      });
    },
  },
  {
    skill: "Simplify the square root of a negative number",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 6);
      const t = r.pick([2, 3, 5, 6, 7]);
      return mcQ(r, {
        prompt: `Simplify ${m(`\\sqrt{-${k * k * t}}`)}.`,
        correct: m(`${k}i\\sqrt{${t}}`),
        wrong: [m(`-${k}\\sqrt{${t}}`), m(`${k * t}i`), m(`${k * k}i\\sqrt{${t}}`)],
      });
    },
  },
  {
    skill: "Simplify a power of i",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const n = r.int(5, 80);
      const cycle = ["1", "i", "-1", "-i"];
      return mcQ(r, {
        prompt: `Simplify ${m(`i^{${n}}`)}.`,
        correct: m(cycle[n % 4]),
        wrong: cycle.filter((_, j) => j !== n % 4).map(m),
      });
    },
  },
  {
    skill: "Add complex numbers",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.nonzero(-9, 9);
      const c = r.nonzero(-9, 9, [-a]);
      const d = r.nonzero(-9, 9, [-b, b]);
      return mcQ(r, {
        prompt: `Simplify ${m(`${z(a, b)} + ${z(c, d)}`)}.`,
        correct: m(cplx(a + c, b + d)),
        wrong: [m(cplx(a + c, b - d)), m(cplx(a - c, b + d)), m(cplx(a + b, c + d)), m(cplx(0, a + b + c + d))],
      });
    },
  },
  {
    skill: "Subtract complex numbers",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.nonzero(-9, 9);
      const c = r.nonzero(-9, 9, [a, -a]);
      const d = r.nonzero(-9, 9, [b, -b]);
      return mcQ(r, {
        prompt: `Simplify ${m(`${z(a, b)} - ${z(c, d)}`)}.`,
        correct: m(cplx(a - c, b - d)),
        wrong: [m(cplx(a - c, b + d)), m(cplx(a + c, b + d)), m(cplx(c - a, d - b))],
      });
    },
  },
  {
    skill: "Multiply complex numbers",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-6, 6);
      const c = r.nonzero(-6, 6);
      const d = r.nonzero(-6, 6);
      return mcQ(r, {
        prompt: `Multiply ${m(`${z(a, b)}${z(c, d)}`)}.`,
        correct: m(cplx(a * c - b * d, a * d + b * c)),
        wrong: [m(cplx(a * c + b * d, a * d + b * c)), m(cplx(a * c, b * d)), m(cplx(a * c - b * d, a * d - b * c)), m(cplx(a * c, b * d + a * d + b * c))],
      });
    },
  },
  {
    skill: "Multiply complex conjugates",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.int(1, 9);
      return numQ({
        prompt: `Multiply ${m(`${z(a, b)}${z(a, -b)}`)}. The answer is a real number.`,
        answer: a * a + b * b,
      });
    },
  },
  {
    skill: "Multiply by i",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.nonzero(-9, 9, [a, -a]);
      return mcQ(r, {
        prompt: `Multiply ${m(`i${z(a, b)}`)}.`,
        correct: m(cplx(-b, a)),
        wrong: [m(cplx(b, a)), m(cplx(a, b)), m(cplx(-b, -a))],
      });
    },
  },
  {
    skill: "Square a complex number",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-6, 6, [a, -a]);
      return mcQ(r, {
        prompt: `Simplify ${m(`${z(a, b)}^2`)}.`,
        correct: m(cplx(a * a - b * b, 2 * a * b)),
        wrong: [m(cplx(a * a + b * b, 0)), m(cplx(a * a - b * b, 0)), m(cplx(a * a + b * b, 2 * a * b))],
      });
    },
  },
  {
    skill: "Solve x² + c = 0 with imaginary solutions",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const n = r.int(2, 10);
      const a = r.int(1, 3);
      return mcQ(r, {
        prompt: `Solve ${m(`${lead(a)}x^2 + ${a * n * n} = 0`)}.`,
        correct: m(`x = \\pm ${n}i`),
        wrong: [m(`x = \\pm ${n}`), m(`x = ${n}i`), m(`x = \\pm ${n * n}i`)],
      });
    },
  },
  {
    skill: "Solve a quadratic with complex solutions",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const p = r.nonzero(-6, 6);
      const q = r.int(1, 6);
      const ii = (n: number) => (n === 1 ? "i" : `${n}i`);
      return mcQ(r, {
        prompt: `Solve ${m(`${poly([1, -2 * p, p * p + q * q])} = 0`)}.`,
        correct: m(`x = ${p} \\pm ${ii(q)}`),
        wrong: [m(`x = ${-p} \\pm ${ii(q)}`), m(`x = ${p} \\pm ${q}`), m(`x = ${2 * p} \\pm ${ii(2 * q)}`), m(`x = ${p} \\pm ${ii(q * q)}`)],
      });
    },
  },
  {
    skill: "Find the real part of a product",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-7, 7);
      const b = r.nonzero(-7, 7);
      const c = r.nonzero(-7, 7);
      const d = r.nonzero(-7, 7);
      return numQ({
        prompt: `Write ${m(`${z(a, b)}${z(c, d)}`)} in the form ${m("a + bi")}. What is the real part?`,
        answer: a * c - b * d,
      });
    },
  },
  {
    skill: "Explain an error with imaginary numbers",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const p = r.int(2, 6);
      const q = r.int(2, 6);
      return writtenQ({
        prompt: `Avery wrote ${m(`\\sqrt{-${p * p}} \\cdot \\sqrt{-${q * q}} = \\sqrt{${p * p * q * q}} = ${p * q}`)}. Explain the mistake and find the correct value.`,
        model: `The rule ${m("\\sqrt{a}\\sqrt{b} = \\sqrt{ab}")} only works when ${m("a")} and ${m("b")} are not both negative. Write each root with ${m("i")} first: ${m(`${p}i \\cdot ${q}i = ${p * q}i^2 = ${-p * q}`)}.`,
        rubric: "1 point: identifies that the product rule for square roots does not apply to two negative radicands. 1 point: correct value.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];
