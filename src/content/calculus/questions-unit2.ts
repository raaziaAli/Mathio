import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { frac, fracText, lin, m, num } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { derivPoly, evalPoly, mulPoly, poly, sgn, type Term, xm } from "./helpers";

function quad(r: Rng): Term[] {
  return [
    [r.nonzero(-5, 5), 2],
    [r.int(-9, 9), 1],
    [r.int(-9, 9), 0],
  ];
}

function cubic(r: Rng): Term[] {
  return [
    [r.nonzero(-4, 4), 3],
    [r.int(-6, 6), 2],
    [r.int(-9, 9), 1],
    [r.int(-9, 9), 0],
  ];
}

/** Standard numeric derivative question, phrased so tests can check it. */
function derivAt(fx: string, a: number, answer: number | string, display?: string) {
  return numQ({ prompt: `If ${m(`f(x) = ${fx}`)}, find ${m(`f'(${a})`)}.`, answer, display });
}

/** Standard multiple choice derivative question, phrased so tests can check it. */
function whichDeriv(r: Rng, fx: string, correct: string, wrong: string[]) {
  return mcQ(r, {
    prompt: `If ${m(`f(x) = ${fx}`)}, which expression is ${m("f'(x)")}?`,
    correct: m(correct),
    wrong: wrong.map((w) => m(w)),
  });
}

/** Power of x with a rational exponent: xPow(1, 2) -> "x^{\frac{1}{2}}", xPow(3, 1) -> "x^{3}". */
function xPow(n: number, d = 1): string {
  if (n === 0) return "1";
  if (n === d) return "x";
  return `x^{${frac(n, d)}}`;
}

/** Coefficient (as a fraction) times a power of x. */
function cxPow(cn: number, cd: number, pn: number, pd: number): string {
  const c = frac(cn, cd);
  const body = xPow(pn, pd);
  if (body === "1") return c;
  if (c === "1") return body;
  if (c === "-1") return `-${body}`;
  return `${c}${body}`;
}

/** Signed term for appending: st(3, "h") -> "+ 3h", st(-1, "h") -> "- h", st(0) -> "". */
function st(c: number, v = ""): string {
  if (c === 0) return "";
  const abs = Math.abs(c);
  return `${c > 0 ? "+" : "-"} ${abs === 1 && v ? "" : abs}${v}`;
}

/** Product of a list of factors, each written as a polynomial in parentheses. */
const paren = (t: Term[]) => `\\left(${poly(t)}\\right)`;

// ───────────── Lesson 5: The derivative from the definition ─────────────
const l5 = lessonTemplates("calc.l5", "calc-derivative-definition", [
  {
    skill: "Derivative at a point from the definition",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const f = quad(r);
      const a = r.int(-4, 4);
      return derivAt(poly(f), a, evalPoly(derivPoly(f), a));
    },
  },
  {
    skill: "Simplify a difference quotient",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = r.nonzero(-5, 5, [1]);
      const q = r.nonzero(-9, 9);
      const f: Term[] = [
        [p, 2],
        [q, 1],
      ];
      const hTerm = (c: number) => (c === 1 ? "+ h" : c === -1 ? "- h" : c > 0 ? `+ ${c}h` : `- ${-c}h`);
      const correct = `${2 * p}x ${hTerm(p)} ${sgn(q)}`;
      return mcQ(r, {
        prompt: `For ${m(`f(x) = ${poly(f)}`)}, which expression equals ${m("\\frac{f(x + h) - f(x)}{h}")} for ${m("h \\ne 0")}?`,
        correct: m(correct),
        wrong: [m(lin(2 * p, q)), m(`${2 * p}x + h ${sgn(q)}`), m(`${p}x ${hTerm(p)} ${sgn(q)}`), m(`${2 * p}x ${hTerm(2 * p)} ${sgn(q)}`)],
      });
    },
  },
  {
    skill: "Derivative function of a quadratic",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const f = quad(r);
      const [[p], [q], [c]] = f;
      return whichDeriv(r, poly(f), poly(derivPoly(f)), [
        lin(2 * p, q + c),
        lin(p, q),
        poly([[2 * p, 1]]),
        lin(2 * p, -q),
        poly([
          [p, 2],
          [2 * p, 1],
          [q, 0],
        ]),
      ]);
    },
  },
  {
    skill: "Recognize a limit as a derivative",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const n = r.int(2, 4);
      const a = r.nonzero(-3, 3);
      return numQ({
        prompt: `Find ${m(`\\lim_{h \\to 0} \\frac{(${a} + h)^{${n}} - ${a ** n < 0 ? `(${a ** n})` : a ** n}}{h}`)}. (Hint: it is the derivative of ${m(`x^{${n}}`)} at a point.)`,
        answer: n * a ** (n - 1),
      });
    },
  },
  {
    skill: "Derivative of a square root from the definition",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 8);
      return numQ({
        prompt: `Find ${m(`\\lim_{h \\to 0} \\frac{\\sqrt{${a * a} + h} - ${a}}{h}`)}.`,
        answer: fracText(1, 2 * a),
        display: m(`\\lim_{h \\to 0} \\frac{1}{\\sqrt{${a * a} + h} + ${a}} = \\frac{1}{${2 * a}}`),
      });
    },
  },
  {
    skill: "Equation of a tangent line",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const f = quad(r);
      const a = r.nonzero(-3, 3);
      const y0 = evalPoly(f, a);
      const s = evalPoly(derivPoly(f), a);
      return mcQ(r, {
        prompt: `Which is the equation of the line tangent to ${m(`f(x) = ${poly(f)}`)} at ${m(`x = ${a}`)}?`,
        correct: m(`y = ${lin(s, y0 - s * a)}`),
        wrong: [m(`y = ${lin(s, y0)}`), m(`y = ${lin(y0, s)}`), m(`y = ${lin(s, y0 + s * a)}`), m(`y = ${lin(-s, y0 + s * a)}`), m(`x = ${a}`), m(`y = ${lin(s + 2, y0 - (s + 2) * a)}`)],
      });
    },
  },
  {
    skill: "Use a tangent line to estimate",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 5);
      const A = r.int(-10, 10);
      const B = r.nonzero(-6, 6);
      const d = r.pick([0.1, 0.2, -0.1, 0.3, -0.2]);
      return numQ({
        prompt: `${m(`f(${a}) = ${A}`)} and ${m(`f'(${a}) = ${B}`)}. Use the tangent line at ${m(`x = ${a}`)} to estimate ${m(`f(${num(a + d)})`)}.`,
        answer: num(A + B * d),
        display: m(`${A} + (${B})(${num(d)}) = ${num(A + B * d)}`),
      });
    },
  },
  {
    skill: "Slope of a reciprocal function from the definition",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const k = r.int(1, 4);
      return numQ({
        prompt: `Use the definition of the derivative to find the slope of ${m(`f(x) = \\frac{${k}}{x}`)} at ${m(`x = ${a}`)}.`,
        answer: fracText(-k, a * a),
      });
    },
  },
  {
    skill: "Evaluate a difference quotient for a given h",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const q = r.int(-6, 6);
      const a = r.int(-3, 4);
      const h = r.pick([0.1, 0.01, 0.5]);
      const f: Term[] = [
        [1, 2],
        [q, 1],
      ];
      return numQ({
        prompt: `For ${m(`f(x) = ${poly(f)}`)}, find ${m(`\\frac{f(${a} + h) - f(${a})}{h}`)} when ${m(`h = ${h}`)}.`,
        answer: num(2 * a + q + h),
      });
    },
  },
  {
    skill: "Find where a function is not differentiable",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-6, 6);
      const d = r.nonzero(-6, 6, [c, -c]);
      const k = r.int(1, 4);
      const kk = k === 1 ? "" : `${k}`;
      return mcQ(r, {
        prompt: `At what value of ${m("x")} is ${m(`f(x) = ${kk}|${xm(c)}| ${sgn(d)}`)} continuous but not differentiable?`,
        correct: m(`x = ${c}`),
        wrong: [m(`x = ${-c}`), m(`x = ${d}`), m("x = 0")],
      });
    },
  },
  {
    skill: "Read a function value from a tangent line",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const s = r.nonzero(-6, 6);
      const b = r.int(-9, 9);
      const which = r.pick(["value", "slope"] as const);
      return numQ({
        prompt: `The line tangent to the graph of ${m("f")} at ${m(`x = ${a}`)} is ${m(`y = ${lin(s, b)}`)}. Find ${which === "value" ? m(`f(${a})`) : m(`f'(${a})`)}.`,
        answer: which === "value" ? s * a + b : s,
      });
    },
  },
  {
    skill: "Find a derivative with the limit definition (show work)",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const p = r.nonzero(-4, 4);
      const q = r.int(-8, 8);
      const c = r.int(-9, 9);
      const f: Term[] = [
        [p, 2],
        [q, 1],
        [c, 0],
      ];
      return writtenQ({
        prompt: `Use the limit definition of the derivative to find ${m("f'(x)")} for ${m(`f(x) = ${poly(f)}`)}. Show every step.`,
        model: `${m(`\\frac{f(x + h) - f(x)}{h} = \\frac{${2 * p}xh ${st(p, "h^2")} ${st(q, "h")}}{h} = ${2 * p}x ${st(p, "h")} ${st(q)}`)}, so ${m(`f'(x) = \\lim_{h \\to 0} \\left(${2 * p}x ${st(p, "h")} ${st(q)}\\right) = ${poly(derivPoly(f))}`)}.`,
        rubric:
          "1 point: correct expansion of f(x + h) and simplification of the difference quotient. 1 point: correct limit with notation kept until h is set to 0.",
      });
    },
  },
  {
    skill: "Decide whether a piecewise function is differentiable",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.int(1, 3);
      const smooth = r.next() < 0.5;
      // Left: x^2, right: a line through (c, c^2) with slope 2c (smooth) or another slope (corner).
      const slope = smooth ? 2 * c : 2 * c + r.nonzero(-3, 3);
      const right = lin(slope, c * c - slope * c);
      return writtenQ({
        prompt: `${m(`f(x) = \\begin{cases} x^2, & x < ${c} \\\\ ${right}, & x \\ge ${c} \\end{cases}`)} Is ${m("f")} continuous at ${m(`x = ${c}`)}? Is it differentiable there? Justify both answers.`,
        model: `Both pieces equal ${m(c * c)} at ${m(`x = ${c}`)}, so ${m("f")} is continuous. The slope from the left is ${m(`2(${c}) = ${2 * c}`)} and from the right is ${m(slope)}. ${smooth ? "They match, so \\(f\\) is differentiable at \\(x = " + c + "\\)." : "They differ, so the graph has a corner and \\(f\\) is not differentiable at \\(x = " + c + "\\)."}`,
        rubric: "1 point: continuity justified with one-sided values. 1 point: differentiability decided by comparing one-sided slopes.",
      });
    },
  },
]);

// ───────────── Lesson 6: Power rule ─────────────
const l6 = lessonTemplates("calc.l6", "calc-power-rule", [
  {
    skill: "Differentiate a polynomial",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const f = cubic(r);
      const [[a], [b], [c], [d]] = f;
      return whichDeriv(r, poly(f), poly(derivPoly(f)), [
        poly([
          [3 * a, 2],
          [2 * b, 1],
          [c + d, 0],
        ]),
        poly([
          [3 * a, 3],
          [2 * b, 2],
          [c, 1],
        ]),
        poly([
          [a, 2],
          [b, 1],
          [c, 0],
        ]),
        poly([
          [3 * a, 2],
          [b, 1],
          [c, 0],
        ]),
      ]);
    },
  },
  {
    skill: "Evaluate a derivative of a polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const f: Term[] = [
        [r.nonzero(-3, 3), r.int(3, 5)],
        ...cubic(r).slice(1),
      ];
      const a = r.int(-2, 2);
      return derivAt(poly(f), a, evalPoly(derivPoly(f), a));
    },
  },
  {
    skill: "Derivative of a negative power",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-6, 6);
      const n = r.int(1, 3);
      const a = r.nonzero(-2, 2);
      const fx = `\\frac{${Math.abs(c)}}{x${n === 1 ? "" : `^{${n}}`}}`;
      // d/dx c x^-n = -c n x^(-n-1)
      return derivAt(c < 0 ? `-${fx}` : fx, a, fracText(-c * n, a ** (n + 1)));
    },
  },
  {
    skill: "Derivative of a square root",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-6, 6);
      const a = r.int(1, 6);
      const cc = c === 1 ? "" : c === -1 ? "-" : `${c}`;
      return derivAt(`${cc}\\sqrt{x}`, a * a, fracText(c, 2 * a));
    },
  },
  {
    skill: "Differentiate a reciprocal power",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.int(2, 9);
      const n = r.int(2, 5);
      return whichDeriv(r, `\\frac{${c}}{x^{${n}}}`, `-\\frac{${c * n}}{x^{${n + 1}}}`, [
        `-\\frac{${c * n}}{${xPow(n - 1)}}`,
        `\\frac{${c}}{${n}${xPow(n - 1)}}`,
        `\\frac{${c * n}}{x^{${n + 1}}}`,
        `-\\frac{${c}}{x^{${n + 1}}}`,
      ]);
    },
  },
  {
    skill: "Differentiate a radical",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const [p, q] = r.pick([
        [1, 3],
        [2, 3],
        [3, 2],
        [1, 4],
        [3, 4],
        [5, 2],
        [4, 3],
      ] as const);
      const fx = q === 2 ? `\\sqrt{x^{${p}}}` : p === 1 ? `\\sqrt[${q}]{x}` : `\\sqrt[${q}]{x^{${p}}}`;
      return whichDeriv(r, fx, cxPow(p, q, p - q, q), [
        cxPow(p, q, p + q, q),
        cxPow(q, p, p - q, q),
        cxPow(p, 1, p - 1, q),
        cxPow(p, q, p, q),
      ]);
    },
  },
  {
    skill: "Simplify before differentiating",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-9, 9);
      const x0 = r.nonzero(-3, 3);
      const top: Term[] = [
        [a, 3],
        [b, 2],
      ];
      return derivAt(`\\frac{${poly(top)}}{x}`, x0, 2 * a * x0 + b);
    },
  },
  {
    skill: "Expand a product before differentiating",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [a, b] = [r.nonzero(-7, 7), r.nonzero(-7, 7)];
      const x0 = r.int(-4, 4);
      return derivAt(`(${xm(-a)})(${xm(-b)})`, x0, 2 * x0 + a + b);
    },
  },
  {
    skill: "Find horizontal tangent lines",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = r.int(1, 5);
      const c = r.int(-9, 9);
      const f: Term[] = [
        [1, 3],
        [-3 * p * p, 1],
        [c, 0],
      ];
      return mcQ(r, {
        prompt: `At which ${m("x")} values does ${m(`f(x) = ${poly(f)}`)} have a horizontal tangent line?`,
        correct: m(`x = ${-p} \\text{ and } x = ${p}`),
        wrong: [m(`x = ${p * p}`), m(`x = 0 \\text{ and } x = ${p}`), m(`x = ${-p * p} \\text{ and } x = ${p * p}`), m(`x = ${3 * p * p}`)],
      });
    },
  },
  {
    skill: "Second derivative of a polynomial",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const f: Term[] = [[r.nonzero(-3, 3), 4], ...cubic(r)];
      const a = r.int(-2, 2);
      return numQ({
        prompt: `If ${m(`f(x) = ${poly(f)}`)}, find ${m(`f''(${a})`)}.`,
        answer: evalPoly(derivPoly(derivPoly(f)), a),
      });
    },
  },
  {
    skill: "Marginal cost",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const fixed = r.int(2, 9) * 100;
      const v = r.int(4, 20);
      const k = r.pick([0.01, 0.02, 0.05]);
      const x = r.int(2, 8) * 50;
      return numQ({
        prompt: `A bakery's cost to make ${m("x")} loaves of bread is ${m(`C(x) = ${fixed} + ${v}x + ${k}x^2`)} dollars. Find ${m(`C'(${x})`)}, the marginal cost in dollars per loaf when ${x} loaves are made.`,
        answer: num(v + 2 * k * x),
        display: `${m(num(v + 2 * k * x))} dollars per loaf: making loaf number ${x + 1} costs about ${m(num(v + 2 * k * x))} dollars.`,
      });
    },
  },
  {
    skill: "Combine derivatives with the sum and constant multiple rules",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 5);
      const [F, G] = [r.nonzero(-8, 8), r.nonzero(-8, 8)];
      const [p, q] = [r.int(2, 6), r.int(2, 6)];
      return numQ({
        prompt: `${m(`f'(${a}) = ${F}`)} and ${m(`g'(${a}) = ${G}`)}. If ${m(`h(x) = ${p}f(x) - ${q}g(x) + x^2`)}, find ${m(`h'(${a})`)}.`,
        answer: p * F - q * G + 2 * a,
      });
    },
  },
  {
    skill: "Rewrite and differentiate (show work)",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 9);
      const b = r.int(2, 6);
      const c = r.int(2, 8);
      return writtenQ({
        prompt: `Find ${m("\\frac{dy}{dx}")} for ${m(`y = ${a}\\sqrt{x} - \\frac{${b}}{x^{2}} + ${c}x^{3}`)}. Rewrite each term as a power of ${m("x")} first and show your steps.`,
        model: `${m(`y = ${a}x^{1/2} - ${b}x^{-2} + ${c}x^{3}`)}, so ${m(`\\frac{dy}{dx} = ${cxPow(a, 2, -1, 2)} + ${2 * b}x^{-3} + ${3 * c}x^{2} = ${a % 2 ? `\\frac{${a}}{2\\sqrt{x}}` : `\\frac{${a / 2}}{\\sqrt{x}}`} + \\frac{${2 * b}}{x^{3}} + ${3 * c}x^{2}`)}.`,
        rubric: "1 point: all terms rewritten correctly as powers. 1 point: all three derivatives correct.",
      });
    },
  },
]);

// ───────────── Lesson 7: Product and quotient rules ─────────────
function fgTable(r: Rng) {
  const a = r.int(-2, 4);
  const [f, fp, g, gp] = [r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6)];
  const text = `${m(`f(${a}) = ${f}`)}, ${m(`f'(${a}) = ${fp}`)}, ${m(`g(${a}) = ${g}`)} and ${m(`g'(${a}) = ${gp}`)}`;
  return { a, f, fp, g, gp, text };
}

const l7 = lessonTemplates("calc.l7", "calc-product-quotient", [
  {
    skill: "Product rule with given values",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const t = fgTable(r);
      return numQ({
        prompt: `Suppose ${t.text}. If ${m("h(x) = f(x)g(x)")}, find ${m(`h'(${t.a})`)}.`,
        answer: t.fp * t.g + t.f * t.gp,
        display: m(`(${t.fp})(${t.g}) + (${t.f})(${t.gp}) = ${t.fp * t.g + t.f * t.gp}`),
      });
    },
  },
  {
    skill: "Quotient rule with given values",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const t = fgTable(r);
      return numQ({
        prompt: `Suppose ${t.text}. If ${m("h(x) = \\frac{f(x)}{g(x)}")}, find ${m(`h'(${t.a})`)}.`,
        answer: fracText(t.g * t.fp - t.f * t.gp, t.g * t.g),
        display: m(`\\frac{(${t.g})(${t.fp}) - (${t.f})(${t.gp})}{(${t.g})^2} = ${frac(t.g * t.fp - t.f * t.gp, t.g * t.g)}`),
      });
    },
  },
  {
    skill: "Product rule with polynomials",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const u: Term[] = [
        [r.nonzero(-4, 4), 1],
        [r.nonzero(-6, 6), 0],
      ];
      const v: Term[] = [
        [1, 2],
        [r.nonzero(-6, 6), 0],
      ];
      const a = r.int(-3, 3);
      return derivAt(`${paren(u)}${paren(v)}`, a, evalPoly(derivPoly(mulPoly(u, v)), a));
    },
  },
  {
    skill: "Quotient rule for a linear over linear function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      for (;;) {
        const [a, b, c, d] = [r.nonzero(-5, 5), r.int(-6, 6), r.nonzero(-4, 4), r.nonzero(-6, 6)];
        if (a * d - b * c === 0) continue;
        const x0 = r.int(-3, 3);
        const den = c * x0 + d;
        if (den === 0) continue;
        return derivAt(`\\frac{${lin(a, b)}}{${lin(c, d)}}`, x0, fracText(a * d - b * c, den * den));
      }
    },
  },
  {
    skill: "Choose the derivative of a quotient",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      for (;;) {
        const [a, b, d] = [r.nonzero(-5, 5), r.nonzero(-6, 6), r.nonzero(-6, 6)];
        const k = a * d - b;
        if (k === 0 || k === -(a * d + b) || a * d + b === 0) continue;
        const den = `(${xm(-d)})^{2}`;
        const over = (n: number, dd: string) => (n < 0 ? `-\\frac{${-n}}{${dd}}` : `\\frac{${n}}{${dd}}`);
        return whichDeriv(r, `\\frac{${lin(a, b)}}{${xm(-d)}}`, over(k, den), [
          over(-k, den),
          `${a}`,
          over(k, xm(-d)),
          over(a * d + b, den),
        ]);
      }
    },
  },
  {
    skill: "Differentiate a product of polynomials",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-4, 4);
      const c = r.nonzero(-6, 6);
      const u: Term[] = [
        [1, 2],
        [a, 0],
      ];
      const v: Term[] = [
        [b, 1],
        [c, 0],
      ];
      const correct = poly(derivPoly(mulPoly(u, v)));
      return whichDeriv(r, `${paren(u)}${paren(v)}`, correct, [
        poly([[2 * b, 1]]),
        poly([
          [3 * b, 2],
          [2 * c, 1],
        ]),
        poly([
          [2 * b, 2],
          [2 * c, 1],
          [a * b, 0],
        ]),
        poly([
          [3 * b, 2],
          [c, 1],
          [a * b, 0],
        ]),
      ]);
    },
  },
  {
    skill: "Product rule with a power of x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const [F, Fp] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
      return numQ({
        prompt: `${m(`f(${a}) = ${F}`)} and ${m(`f'(${a}) = ${Fp}`)}. If ${m("h(x) = x^2 f(x)")}, find ${m(`h'(${a})`)}.`,
        answer: 2 * a * F + a * a * Fp,
      });
    },
  },
  {
    skill: "Quotient rule with x in the denominator",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const [F, Fp] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
      return numQ({
        prompt: `${m(`f(${a}) = ${F}`)} and ${m(`f'(${a}) = ${Fp}`)}. If ${m("h(x) = \\frac{f(x)}{x}")}, find ${m(`h'(${a})`)}.`,
        answer: fracText(a * Fp - F, a * a),
      });
    },
  },
  {
    skill: "Slope of a rational function",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const k = r.int(1, 4);
      const a = r.int(-3, 3);
      // d/dx x/(x^2 + k) = (k - x^2)/(x^2 + k)^2
      return derivAt(`\\frac{x}{x^2 + ${k}}`, a, fracText(k - a * a, (a * a + k) ** 2));
    },
  },
  {
    skill: "Horizontal tangents of a quotient",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const k = r.nonzero(-5, 5);
      const [lo, hi] = [0, 2 * k].sort((a, b) => a - b);
      return mcQ(r, {
        prompt: `At which ${m("x")} values does ${m(`f(x) = \\frac{x^2}{${xm(k)}}`)} have a horizontal tangent line?`,
        correct: m(`x = ${lo} \\text{ and } x = ${hi}`),
        wrong: [m(`x = ${k}`), m("x = 0 \\text{ only}"), m(`x = ${-2 * k} \\text{ and } x = 0`)],
      });
    },
  },
  {
    skill: "Product rule with a square root",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 4);
      const k = r.nonzero(-9, 9);
      // d/dx sqrt(x)(x + k) at x = a^2: (3a^2 + k) / (2a)
      return derivAt(`\\sqrt{x}\\,(${xm(-k)})`, a * a, fracText(3 * a * a + k, 2 * a));
    },
  },
  {
    skill: "Find and fix a quotient rule error",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.int(2, 9);
      return writtenQ({
        prompt: `Riley says the derivative of ${m(`\\frac{x^2 + ${c}}{x}`)} is ${m("\\frac{2x}{1} = 2x")}. Explain Riley's mistake and find the correct derivative in two different ways.`,
        model: `Riley divided the derivatives, but the derivative of a quotient is not the quotient of the derivatives. Quotient rule: ${m(`\\frac{x(2x) - (x^2 + ${c})(1)}{x^2} = \\frac{x^2 - ${c}}{x^2}`)}. Simplifying first: ${m(`x + ${c}x^{-1}`)} has derivative ${m(`1 - \\frac{${c}}{x^2}`)}, which is the same.`,
        rubric: "1 point: names the error (dividing derivatives). 1 point: correct derivative by both methods.",
      });
    },
  },
  {
    skill: "Explain the product rule with area",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const L = r.int(5, 12);
      const W = r.int(3, 9);
      const dL = r.int(1, 4);
      const dW = r.int(1, 3);
      return writtenQ({
        prompt: `A rectangle's length is ${L} cm and growing at ${dL} cm/s. Its width is ${W} cm and growing at ${dW} cm/s. How fast is the area growing at this moment? Explain your answer using a sketch of the growing rectangle.`,
        model: `${m(`A' = L'W + LW' = (${dL})(${W}) + (${L})(${dW}) = ${dL * W + L * dW}`)} cm²/s. In a tiny time, the rectangle gains a strip along the width (${m("L' \\cdot W")}) and a strip along the length (${m("L \\cdot W'")}); the corner piece is too small to matter.`,
        rubric: "1 point: correct rate with units. 1 point: sketch or explanation connecting the two strips to the two product rule terms.",
      });
    },
  },
]);

// ───────────── Lesson 8: Tangent lines and motion ─────────────
const l8 = lessonTemplates("calc.l8", "calc-tangents-motion", [
  {
    skill: "Velocity from position",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const s = cubic(r);
      const t = r.int(0, 4);
      return numQ({
        prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)} meters after ${m("t")} seconds. Find its velocity at ${m(`t = ${t}`)}.`,
        answer: evalPoly(derivPoly(s), t),
        display: `${m(evalPoly(derivPoly(s), t))} m/s`,
      });
    },
  },
  {
    skill: "Acceleration from position",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const s = cubic(r);
      const t = r.int(0, 4);
      return numQ({
        prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)} meters after ${m("t")} seconds. Find its acceleration at ${m(`t = ${t}`)}.`,
        answer: evalPoly(derivPoly(derivPoly(s)), t),
        display: `${m(evalPoly(derivPoly(derivPoly(s)), t))} m/s²`,
      });
    },
  },
  {
    skill: "When is a particle at rest?",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      // v(t) = 3(t - p)(t - q) with p + q even so s has integer coefficients.
      const p = r.int(1, 5);
      return generateRest(r, p, p + 2 * r.int(1, 3));
    },
  },
  {
    skill: "Maximum height of a projectile",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const k = r.int(1, 5);
      const h0 = r.int(0, 60);
      const v0 = 32 * k;
      const hmax = -16 * k * k + v0 * k + h0;
      return numQ({
        prompt: `A ball is thrown upward. Its height after ${m("t")} seconds is ${m(`h(t) = ${poly([[-16, 2], [v0, 1], [h0, 0]], "t")}`)} feet. Find its maximum height.`,
        answer: hmax,
        display: `${m(`h'(t) = -32t + ${v0} = 0`)} at ${m(`t = ${k}`)}, so the maximum height is ${m(hmax)} feet.`,
      });
    },
  },
  {
    skill: "Speeding up or slowing down",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      for (;;) {
        const s = cubic(r);
        const t = r.int(0, 4);
        const v = evalPoly(derivPoly(s), t);
        const a = evalPoly(derivPoly(derivPoly(s)), t);
        if (v === 0 || a === 0) continue;
        const up = v * a > 0;
        return mcQ(r, {
          prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)}. At ${m(`t = ${t}`)}, is it speeding up or slowing down?`,
          correct: up
            ? `Speeding up, because ${m(`v(${t}) = ${v}`)} and ${m(`a(${t}) = ${a}`)} have the same sign`
            : `Slowing down, because ${m(`v(${t}) = ${v}`)} and ${m(`a(${t}) = ${a}`)} have opposite signs`,
          wrong: [
            up
              ? `Slowing down, because ${m(`v(${t}) = ${v}`)} and ${m(`a(${t}) = ${a}`)} have opposite signs`
              : `Speeding up, because ${m(`v(${t}) = ${v}`)} and ${m(`a(${t}) = ${a}`)} have the same sign`,
            a > 0 ? `Speeding up, because ${m(`a(${t}) = ${a}`)} is positive` : `Slowing down, because ${m(`a(${t}) = ${a}`)} is negative`,
            v > 0 ? `Speeding up, because ${m(`v(${t}) = ${v}`)} is positive` : `Slowing down, because ${m(`v(${t}) = ${v}`)} is negative`,
          ],
        });
      }
    },
  },
  {
    skill: "Speed from velocity",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      for (;;) {
        const s = cubic(r);
        const t = r.int(0, 4);
        const v = evalPoly(derivPoly(s), t);
        if (v >= 0) continue;
        return numQ({
          prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)} feet after ${m("t")} seconds. Find its speed at ${m(`t = ${t}`)}.`,
          answer: -v,
          display: `${m(`|v(${t})| = |${v}| = ${-v}`)} ft/s`,
        });
      }
    },
  },
  {
    skill: "Tangent line to a cubic",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const f = cubic(r);
      const a = r.nonzero(-2, 2);
      const y0 = evalPoly(f, a);
      const s = evalPoly(derivPoly(f), a);
      return mcQ(r, {
        prompt: `Which is the equation of the line tangent to ${m(`y = ${poly(f)}`)} at ${m(`x = ${a}`)}?`,
        correct: m(`y = ${lin(s, y0 - s * a)}`),
        wrong: [m(`y = ${lin(s, y0)}`), m(`y = ${lin(y0, s)}`), m(`y = ${lin(s, y0 + s * a)}`), m(`y = ${lin(s + 1, y0 - (s + 1) * a)}`)],
      });
    },
  },
  {
    skill: "Linear approximation of a square root",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 10);
      const d = r.pick([0.1, 0.2, 0.3, -0.1, -0.2, 0.4]);
      const est = a + d / (2 * a);
      return numQ({
        prompt: `Use the tangent line to ${m("y = \\sqrt{x}")} at ${m(`x = ${a * a}`)} to approximate ${m(`\\sqrt{${num(a * a + d)}}`)}. Give at least three decimal places.`,
        answer: num(est),
        display: m(`${a} + \\frac{1}{${2 * a}}(${num(d)}) \\approx ${est.toFixed(4)}`),
        tolerance: 0.0006,
      });
    },
  },
  {
    skill: "Linear approximation from given values",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(1, 9);
      const A = r.int(-20, 40);
      const B = r.nonzero(-8, 8);
      const d = r.pick([0.1, 0.2, 0.5, -0.1, -0.3]);
      return numQ({
        prompt: `A function ${m("g")} has ${m(`g(${a}) = ${A}`)} and ${m(`g'(${a}) = ${B}`)}. Use a linear approximation to estimate ${m(`g(${num(a + d)})`)}.`,
        answer: num(A + B * d),
      });
    },
  },
  {
    skill: "Direction of motion",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      for (;;) {
        const s: Term[] = [
          [r.nonzero(-3, 3), 2],
          [r.int(-12, 12), 1],
          [r.int(-9, 9), 0],
        ];
        const t = r.int(0, 5);
        const v = evalPoly(derivPoly(s), t);
        if (v === 0) continue;
        const pos = evalPoly(s, t);
        const acc = evalPoly(derivPoly(derivPoly(s)), t);
        const dir = v > 0 ? "Moving right" : "Moving left";
        const other = v > 0 ? "Moving left" : "Moving right";
        return mcQ(r, {
          prompt: `A particle moves along a horizontal line with position ${m(`x(t) = ${poly(s, "t")}`)}. Which way is it moving at ${m(`t = ${t}`)}?`,
          correct: `${dir}, because ${m(`v(${t}) = ${v}`)}`,
          wrong: [
            `${other}, because ${m(`x(${t}) = ${pos}`)}`,
            `${other}, because ${m(`a(${t}) = ${acc}`)}`,
            "It is not moving at that instant",
          ],
        });
      }
    },
  },
  {
    skill: "Average velocity versus instantaneous velocity",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const s = cubic(r);
      const T = r.int(2, 4);
      const which = r.pick(["avg", "inst"] as const);
      return numQ({
        prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)}. Find its ${which === "avg" ? `average velocity from ${m("t = 0")} to ${m(`t = ${T}`)}` : `instantaneous velocity at ${m(`t = ${T}`)}`}.`,
        answer: which === "avg" ? fracText(evalPoly(s, T) - evalPoly(s, 0), T) : evalPoly(derivPoly(s), T),
      });
    },
  },
  {
    skill: "Analyze motion along a line (show work)",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const [p, q] = r.pick([
        [1, 3],
        [1, 5],
        [2, 4],
        [3, 5],
        [2, 6],
      ] as const);
      const s: Term[] = [
        [1, 3],
        [(-3 * (p + q)) / 2, 2],
        [3 * p * q, 1],
      ];
      const v = derivPoly(s);
      const mid = (p + q) / 2;
      return writtenQ({
        prompt: `A particle moves with position ${m(`s(t) = ${poly(s, "t")}`)} for ${m("t \\ge 0")}. (a) Find ${m("v(t)")} and ${m("a(t)")}. (b) When is the particle at rest? (c) On what intervals is it moving left? (d) When is it speeding up?`,
        model: `(a) ${m(`v(t) = ${poly(v, "t")} = 3(${xm(p, "t")})(${xm(q, "t")})`)}, ${m(`a(t) = ${poly(derivPoly(v), "t")}`)}. (b) ${m(`t = ${p}`)} and ${m(`t = ${q}`)}. (c) Moving left (${m("v < 0")}) on ${m(`(${p}, ${q})`)}. (d) ${m("a = 0")} at ${m(`t = ${mid}`)}; speeding up when ${m("v")} and ${m("a")} share a sign: on ${m(`(${p}, ${mid})`)} and ${m(`(${q}, \\infty)`)}.`,
        rubric:
          "1 point: correct v(t) and a(t). 1 point: correct rest times and left-moving interval. 1 point: correct speeding-up intervals justified with the signs of v and a.",
        points: 3,
      });
    },
  },
  {
    skill: "Judge a linear approximation",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 9);
      const d = r.pick([0.2, 0.3, 0.5]);
      const est = a + d / (2 * a);
      return writtenQ({
        prompt: `Use the tangent line to ${m("y = \\sqrt{x}")} at ${m(`x = ${a * a}`)} to estimate ${m(`\\sqrt{${num(a * a + d)}}`)}. Is your estimate too high or too low? Explain using the shape of the graph.`,
        model: `${m(`L(x) = ${a} + \\frac{1}{${2 * a}}(x - ${a * a})`)}, so ${m(`\\sqrt{${num(a * a + d)}} \\approx ${est.toFixed(4)}`)}. The estimate is too high: the graph of ${m("\\sqrt{x}")} bends downward (its slopes decrease), so the tangent line lies above the curve.`,
        rubric: "1 point: correct tangent line and estimate. 1 point: says overestimate and explains with the curve bending below the tangent line.",
      });
    },
  },
]);

function generateRest(r: Rng, p: number, q: number) {
  const s: Term[] = [
    [1, 3],
    [(-3 * (p + q)) / 2, 2],
    [3 * p * q, 1],
  ];
  return mcQ(r, {
    prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)}. At what times is it at rest?`,
    correct: m(`t = ${p} \\text{ and } t = ${q}`),
    wrong: [
      m(`t = 0`),
      m(`t = ${(p + q) / 2}`),
      m(`t = ${-q} \\text{ and } t = ${-p}`),
      m(`t = ${3 * p} \\text{ and } t = ${3 * q}`),
    ],
  });
}

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
