import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, lin, m, num } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { derivPoly, evalPoly, fracSteps, mulPoly, plusExpr, poly, pr, sgn, subst, type Term, xm } from "./helpers";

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
function derivAt(fx: string, a: number, answer: number | string, solution: string[], display?: string) {
  return numQ({ prompt: `If ${m(`f(x) = ${fx}`)}, find ${m(`f'(${a})`)}.`, answer, display, solution });
}

/** Standard multiple choice derivative question, phrased so tests can check it. */
function whichDeriv(r: Rng, fx: string, correct: string, wrong: string[], solution: string[]) {
  return mcQ(r, {
    solution,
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

/** Binomial coefficient. */
function binom(n: number, k: number): number {
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - i + 1)) / i;
  return out;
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
      return derivAt(poly(f), a, evalPoly(derivPoly(f), a),
      [
        `The difference quotient simplifies to ${m(`\\frac{f(x + h) - f(x)}{h} = ${f[0][0] * 2}x ${st(f[0][0], "h")} ${st(f[1][0])}`)}.`,
        `Let ${m("h \\to 0")}: ${m(`f'(x) = ${poly(derivPoly(f))}`)}.`,
        `Substitute: ${m(`f'(${a}) = ${subst(derivPoly(f), a)} = ${evalPoly(derivPoly(f), a)}`)}.`,
      ],
      );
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
        solution: [
          `Expand ${m("f(x + h)")} and subtract ${m("f(x)")}: everything without an ${m("h")} cancels, leaving ${m(`${2 * p}xh ${st(p, "h^2")} ${st(q, "h")}`)}.`,
          `Divide every term by ${m("h")}: ${m(correct)}.`,
          "Do not let h go to 0 yet: the question asks for the difference quotient itself, not its limit.",
        ],
        correct: m(correct),
        wrong: [m(lin(2 * p, q)), m(`${2 * p}x + h ${sgn(q)}`), m(`${coef(p)} ${hTerm(p)} ${sgn(q)}`), m(`${2 * p}x ${hTerm(2 * p)} ${sgn(q)}`)],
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
      ],
      [
        `For ${m("f(x) = ax^2 + bx + c")}, the definition gives ${m("f'(x) = 2ax + b")} (the ${m("h")} terms vanish as ${m("h \\to 0")}).`,
        `Here ${m(`f'(x) = 2(${p})x ${st(q)} = ${poly(derivPoly(f))}`)}. The constant ${m(c)} only shifts the graph up or down, so it does not change any slope.`,
      ],
      );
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
        solution: [
          `This is ${m(`\\lim_{h \\to 0} \\frac{f(${a} + h) - f(${a})}{h}`)} for ${m(`f(x) = x^{${n}}`)}, which is ${m(`f'(${a})`)}.`,
          `Expand: ${m(`(${a} + h)^{${n}} - ${pr(a ** n)} = ${poly(Array.from({ length: n }, (_, i) => [binom(n, i + 1) * a ** (n - i - 1), i + 1] as Term), "h")}`)}.`,
          `Divide by ${m("h")} and let ${m("h \\to 0")}: the terms with ${m("h")} vanish and only the constant term ${m(n * a ** (n - 1))} is left. That is the limit.`,
        ],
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
        solution: [
          `Substituting ${m("h = 0")} gives ${m("\\frac{0}{0}")}. Multiply the top and bottom by ${m(`\\sqrt{${a * a} + h} + ${a}`)}.`,
          `The numerator becomes ${m(`(${a * a} + h) - ${a * a} = h`)}, which cancels: ${m(`\\frac{1}{\\sqrt{${a * a} + h} + ${a}}`)}.`,
          `Let ${m("h \\to 0")}: ${m(`\\frac{1}{${a} + ${a}} = \\frac{1}{${2 * a}}`)}. This is the slope of ${m("\\sqrt{x}")} at ${m(`x = ${a * a}`)}.`,
        ],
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
        solution: [
          `Point: ${m(`f(${a}) = ${subst(f, a)} = ${y0}`)}.`,
          `Slope: ${m(`f'(x) = ${poly(derivPoly(f))}`)}, so ${m(`f'(${a}) = ${s}`)}.`,
          `Point-slope form: ${m(`y ${sgn(-y0)} = ${s}(${xm(a)})`)}, which simplifies to ${m(`y = ${lin(s, y0 - s * a)}`)}.`,
        ],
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
        solution: [
          `The tangent line at ${m(`x = ${a}`)} is ${m(`y = ${A} + ${pr(B)}(${xm(a)})`)}.`,
          `Substitute ${m(`x = ${num(a + d)}`)}: ${m(`${A} + ${pr(B)}(${num(d)}) = ${num(A + B * d)}`)}.`,
        ],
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
        solution: [
          `${m(`\\frac{f(${a} + h) - f(${a})}{h} = \\frac{1}{h}\\left(\\frac{${k}}{${a} + h} - \\frac{${k}}{${pr(a)}}\\right)`)}.`,
          `Combine over a common denominator: ${m(`\\frac{1}{h} \\cdot \\frac{${k}(${a}) - ${k}(${a} + h)}{${pr(a)}(${a} + h)} = \\frac{-${k}}{${pr(a)}(${a} + h)}`)}.`,
          `Let ${m("h \\to 0")}: ${m(`\\frac{-${k}}{${a * a}} = ${frac(-k, a * a)}`)}.`,
        ],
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
        solution: [
          `${m(`f(${a} + h) - f(${a}) = ${2 * a + q === 0 ? "" : `${2 * a + q}h + `}h^2`)}, so the quotient is ${m(2 * a + q === 0 ? "h" : `${2 * a + q} + h`)}.`,
          `With ${m(`h = ${h}`)}: ${m(num(2 * a + q + h))}. (As ${m("h \\to 0")} this approaches ${m(`f'(${a}) = ${2 * a + q}`)}.)`,
        ],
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
        solution: [
          `${m(`|${xm(c)}|`)} has a sharp corner where ${m(`${xm(c)} = 0`)}, at ${m(`x = ${c}`)}. Multiplying by ${m(k)} and adding ${m(d)} does not move the corner sideways.`,
          "At a corner the slopes from the left and the right are different, so the function is continuous there but has no derivative.",
        ],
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
        solution: [
          which === "value"
            ? `The tangent line touches the graph at ${m(`x = ${a}`)}, so ${m(`f(${a})`)} equals the line's height there: ${m(`${s}(${a}) ${sgn(b)} = ${s * a + b}`)}.`
            : `The slope of the tangent line at ${m(`x = ${a}`)} is ${m(`f'(${a})`)}, so ${m(`f'(${a}) = ${s}`)}.`,
"A tangent line shares both the point and the slope of the graph where it touches: its height gives the function value, and its slope gives the derivative."
        ],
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
      ],
      [
        `Use the power rule ${m("\\frac{d}{dx}x^n = nx^{n - 1}")} on each term.`,
        `${m(`f'(x) = 3(${a})x^{2} + 2(${b})x + ${pr(c)} = ${poly(derivPoly(f))}`)}.`,
        d === 0 ? "Each term's exponent drops by 1, and its old exponent becomes a factor in front." : `The constant ${m(d)} has derivative 0.`,
      ],
      );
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
      return derivAt(poly(f), a, evalPoly(derivPoly(f), a),
      [
        `Power rule on each term: ${m(`f'(x) = ${poly(derivPoly(f))}`)}.`,
        `Substitute: ${m(`f'(${a}) = ${subst(derivPoly(f), a)} = ${evalPoly(derivPoly(f), a)}`)}.`,
      ],
      );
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
      return derivAt(c < 0 ? `-${fx}` : fx, a, fracText(-c * n, a ** (n + 1)),
      [
        `Rewrite as a power: ${m(`f(x) = ${cxPow(c, 1, -n, 1)}`)}.`,
        `Power rule: ${m(`f'(x) = ${pr(c)}(${-n})x^{${-n - 1}} = ${cxPow(-c * n, 1, -n - 1, 1)} = \\frac{${-c * n}}{x^{${n + 1}}}`)}.`,
        `Substitute: ${m(`f'(${a}) = \\frac{${-c * n}}{${pr(a)}^{${n + 1}}} = ${frac(-c * n, a ** (n + 1))}`)}.`,
      ],
      );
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
      return derivAt(`${cc}\\sqrt{x}`, a * a, fracText(c, 2 * a),
      [
        `Rewrite: ${m(`f(x) = ${cxPow(c, 1, 1, 2)}`)}.`,
        `Power rule: ${m(`f'(x) = ${cxPow(c, 2, -1, 2)} = ${c % 2 ? `\\frac{${c}}{2\\sqrt{x}}` : `\\frac{${c / 2}}{\\sqrt{x}}`}`)}.`,
        `Substitute: ${m(`f'(${a * a}) = \\frac{${c}}{2\\sqrt{${a * a}}} = ${fracSteps(c, 2 * a)}`)}.`,
      ],
      );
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
      ],
      [
        `Rewrite as a power: ${m(`f(x) = ${c}x^{-${n}}`)}.`,
        `Power rule: bring down ${m(-n)} and subtract 1 from the exponent: ${m(`f'(x) = ${-c * n}x^{-${n + 1}} = -\\frac{${c * n}}{x^{${n + 1}}}`)}.`,
        "Subtracting 1 from a negative exponent makes it more negative, so the power of x in the denominator goes up.",
      ],
      );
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
      ],
      [
        `Rewrite the radical as a power: ${m(`f(x) = ${xPow(p, q)}`)}.`,
        `Power rule: ${m(`f'(x) = ${frac(p, q)}x^{${frac(p, q)} - 1} = ${cxPow(p, q, p - q, q)}`)}.`,
      ],
      );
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
      return derivAt(`\\frac{${poly(top)}}{x}`, x0, 2 * a * x0 + b,
      [
        `Divide each term by ${m("x")}: ${m(`f(x) = ${poly([[a, 2], [b, 1]])}`)} (for ${m("x \\ne 0")}).`,
        `Power rule: ${m(`f'(x) = ${lin(2 * a, b)}`)}.`,
        `Substitute: ${m(`f'(${x0}) = ${2 * a}(${x0}) ${sgn(b)} = ${2 * a * x0 + b}`)}.`,
      ],
      );
    },
  },
  {
    skill: "Expand a product before differentiating",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [a, b] = [r.nonzero(-7, 7), r.nonzero(-7, 7)];
      const x0 = r.int(-4, 4);
      return derivAt(`(${xm(-a)})(${xm(-b)})`, x0, 2 * x0 + a + b,
      [
        `Expand: ${m(`f(x) = ${poly([[1, 2], [a + b, 1], [a * b, 0]])}`)}.`,
        `Power rule: ${m(`f'(x) = ${lin(2, a + b)}`)}.`,
        `Substitute: ${m(`f'(${x0}) = 2(${x0}) ${sgn(a + b)} = ${2 * x0 + a + b}`)}.`,
      ],
      );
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
        solution: [
          `A horizontal tangent has slope 0. ${m(`f'(x) = 3x^2 - ${3 * p * p}`)}.`,
          `Solve ${m(`3x^2 - ${3 * p * p} = 0`)}: ${m(`x^2 = ${p * p}`)}, so ${m(`x = ${-p}`)} or ${m(`x = ${p}`)}.`,
        ],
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
        solution: [
          `First derivative: ${m(`f'(x) = ${poly(derivPoly(f))}`)}.`,
          `Differentiate again: ${m(`f''(x) = ${poly(derivPoly(derivPoly(f)))}`)}.`,
          `Substitute: ${m(`f''(${a}) = ${subst(derivPoly(derivPoly(f)), a)} = ${evalPoly(derivPoly(derivPoly(f)), a)}`)}.`,
        ],
        answer: evalPoly(derivPoly(derivPoly(f)), a),
      });
    },
  },
  {
    skill: "Marginal cost",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      // Realistic bakery numbers: marginal cost stays between $1 and $7 a loaf.
      const fixed = r.int(4, 20) * 10;
      const v = r.int(1, 3);
      const k = r.pick([0.001, 0.002, 0.004]);
      const x = r.int(1, 8) * 50;
      return numQ({
        prompt: `A bakery's cost to make ${m("x")} loaves of bread is ${m(`C(x) = ${fixed} + ${v}x + ${k}x^2`)} dollars. Find ${m(`C'(${x})`)}, the marginal cost in dollars per loaf when ${x} loaves are made.`,
        solution: [
          `${m(`C'(x) = ${v} + ${num(2 * k)}x`)} (the fixed cost ${m(fixed)} has derivative 0).`,
          `${m(`C'(${x}) = ${v} + ${num(2 * k)}(${x}) = ${num(v + 2 * k * x)}`)} dollars per loaf.`,
          "Marginal cost estimates the cost of making one more loaf at this production level.",
        ],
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
        solution: [
          `By the sum and constant multiple rules, ${m(`h'(x) = ${p}f'(x) - ${q}g'(x) + 2x`)}.`,
          `${m(`h'(${a}) = ${p}(${F}) - ${q}(${G}) + 2(${a}) = ${p * F - q * G + 2 * a}`)}.`,
        ],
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
        solution: [
          `Product rule: ${m("h'(x) = f'(x)g(x) + f(x)g'(x)")}.`,
          `${m(`h'(${t.a}) = (${t.fp})(${t.g}) + (${t.f})(${t.gp}) = ${t.fp * t.g + t.f * t.gp}`)}.`,
        ],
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
        solution: [
          `Quotient rule: ${m("h'(x) = \\frac{g(x)f'(x) - f(x)g'(x)}{[g(x)]^2}")}.`,
          `${m(`h'(${t.a}) = \\frac{(${t.g})(${t.fp}) - (${t.f})(${t.gp})}{(${t.g})^2} = ${fracSteps(t.g * t.fp - t.f * t.gp, t.g * t.g)}`)}.`,
        ],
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
      return derivAt(`${paren(u)}${paren(v)}`, a, evalPoly(derivPoly(mulPoly(u, v)), a),
      [
        `Product rule: ${m(`f'(x) = (${u[0][0]})${paren(v)} + ${paren(u)}(2x)`)}.`,
        `Substitute ${m(`x = ${a}`)}: ${m(`(${u[0][0]})(${evalPoly(v, a)}) + (${evalPoly(u, a)})(${2 * a}) = ${evalPoly(derivPoly(mulPoly(u, v)), a)}`)}.`,
      ],
      );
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
        return derivAt(`\\frac{${lin(a, b)}}{${lin(c, d)}}`, x0, fracText(a * d - b * c, den * den),
        [
          `Quotient rule: ${m(`f'(x) = \\frac{(${lin(c, d)})(${a}) - (${lin(a, b)})(${c})}{(${lin(c, d)})^2}`)}.`,
          `The ${m("x")} terms cancel in the numerator, leaving ${m(`(${a})(${d}) - (${b})(${c}) = ${a * d - b * c}`)}: ${m(`f'(x) = \\frac{${a * d - b * c}}{(${lin(c, d)})^2}`)}.`,
          `Substitute ${m(`x = ${x0}`)}: ${m(`\\frac{${a * d - b * c}}{(${den})^2} = ${frac(a * d - b * c, den * den)}`)}.`,
        ],
        );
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
        ],
        [
          `Quotient rule with top ${m(lin(a, b))} and bottom ${m(xm(-d))}: ${m(`f'(x) = \\frac{(${xm(-d)})(${a}) - (${lin(a, b)})(1)}{(${xm(-d)})^2}`)}.`,
          `The numerator simplifies to ${m(`${a * d} ${sgn(-b)} = ${k}`)}, so ${m(`f'(x) = ${over(k, den)}`)}.`,
          "Order matters: bottom times derivative of top, minus top times derivative of bottom.",
        ],
        );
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
      ],
      [
        `Product rule: ${m(`f'(x) = (2x)${paren(v)} + ${paren(u)}(${b})`)}.`,
        `Expand and combine like terms: ${m(`${poly([[2 * b, 2], [2 * c, 1]])} ${plusExpr(poly([[b, 2], [a * b, 0]]))} = ${correct}`)}.`,
      ],
      );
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
        solution: [
          `Product rule: ${m("h'(x) = 2x \\cdot f(x) + x^2 f'(x)")}.`,
          `${m(`h'(${a}) = 2(${a})(${F}) + (${a})^2(${Fp}) = ${2 * a * F + a * a * Fp}`)}.`,
        ],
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
        solution: [
          `Quotient rule: ${m("h'(x) = \\frac{x f'(x) - f(x) \\cdot 1}{x^2}")}.`,
          `${m(`h'(${a}) = \\frac{(${a})(${Fp}) - (${F})}{(${a})^2} = ${frac(a * Fp - F, a * a)}`)}.`,
        ],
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
      return derivAt(`\\frac{x}{x^2 + ${k}}`, a, fracText(k - a * a, (a * a + k) ** 2),
      [
        `Quotient rule: ${m(`f'(x) = \\frac{(x^2 + ${k})(1) - x(2x)}{(x^2 + ${k})^2} = \\frac{${k} - x^2}{(x^2 + ${k})^2}`)}.`,
        `Substitute ${m(`x = ${a}`)}: ${m(`\\frac{${k} - ${a * a}}{(${a * a} + ${k})^2} = ${frac(k - a * a, (a * a + k) ** 2)}`)}.`,
      ],
      );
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
        solution: [
          `Quotient rule: ${m(`f'(x) = \\frac{(${xm(k)})(2x) - x^2(1)}{(${xm(k)})^2} = \\frac{x^2 ${sgn(-2 * k)}x}{(${xm(k)})^2} = \\frac{x(${xm(2 * k)})}{(${xm(k)})^2}`)}.`,
          `The slope is 0 when the numerator is 0: ${m("x = 0")} or ${m(`x = ${2 * k}`)}. (At ${m(`x = ${k}`)} the function is not defined.)`,
        ],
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
      return derivAt(`\\sqrt{x}\\,(${xm(-k)})`, a * a, fracText(3 * a * a + k, 2 * a),
      [
        `Product rule with ${m("\\sqrt{x}")} and ${m(xm(-k))}: ${m(`f'(x) = \\frac{1}{2\\sqrt{x}}(${xm(-k)}) + \\sqrt{x}`)}.`,
        `Substitute ${m(`x = ${a * a}`)}: ${m(`\\frac{1}{${2 * a}}(${a * a + k}) + ${a} = ${frac(3 * a * a + k, 2 * a)}`)}.`,
      ],
      );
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
        solution: [
          `Velocity is the derivative of position: ${m(`v(t) = ${poly(derivPoly(s), "t")}`)}.`,
          `${m(`v(${t}) = ${subst(derivPoly(s), t, "t")} = ${evalPoly(derivPoly(s), t)}`)} m/s.`,
        ],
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
        solution: [
          `${m(`v(t) = ${poly(derivPoly(s), "t")}`)}, and acceleration is its derivative: ${m(`a(t) = ${poly(derivPoly(derivPoly(s)), "t")}`)}.`,
          `${m(`a(${t}) = ${evalPoly(derivPoly(derivPoly(s)), t)}`)} m/s².`,
        ],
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
        solution: [
          `At the highest point the velocity is 0: ${m(`h'(t) = -32t + ${v0} = 0`)}, so ${m(`t = ${k}`)}.`,
          `${m(`h(${k}) = -16(${k})^2 + ${v0}(${k}) ${sgn(h0)} = ${hmax}`)} feet.`,
        ],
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
          solution: [
            `${m(`v(t) = ${poly(derivPoly(s), "t")}`)}, so ${m(`v(${t}) = ${v}`)}.`,
            `${m(`a(t) = ${poly(derivPoly(derivPoly(s)), "t")}`)}, so ${m(`a(${t}) = ${a}`)}.`,
            `Speeding up means ${m("v")} and ${m("a")} have the same sign; slowing down means opposite signs. Here they have ${up ? "the same sign" : "opposite signs"}. The sign of ${m("a")} alone is not enough.`,
          ],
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
          solution: [
            `${m(`v(t) = ${poly(derivPoly(s), "t")}`)}, so ${m(`v(${t}) = ${v}`)} ft/s.`,
            `Speed is the absolute value of velocity: ${m(-v)} ft/s. The negative velocity only tells us the direction.`,
          ],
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
        solution: [
          `Point: ${m(`y(${a}) = ${y0}`)}. Slope: ${m(`y' = ${poly(derivPoly(f))}`)}, so the slope at ${m(`x = ${a}`)} is ${m(s)}.`,
          `Point-slope form: ${m(`y ${sgn(-y0)} = ${s}(${xm(a)})`)}, which simplifies to ${m(`y = ${lin(s, y0 - s * a)}`)}.`,
        ],
        correct: m(`y = ${lin(s, y0 - s * a)}`),
        wrong: [m(`y = ${lin(s, y0)}`), m(`y = ${lin(y0, s)}`), m(`y = ${lin(s, y0 + s * a)}`), m(`y = ${lin(s + 1, y0 - (s + 1) * a)}`), m(`x = ${a}`), m(`y = ${lin(-s - 2, y0 + (s + 2) * a)}`)],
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
        solution: [
          `At ${m(`x = ${a * a}`)}: ${m(`y = ${a}`)} and the slope is ${m(`\\frac{1}{2\\sqrt{${a * a}}} = \\frac{1}{${2 * a}}`)}.`,
          `Tangent line: ${m(`L(x) = ${a} + \\frac{1}{${2 * a}}(x - ${a * a})`)}.`,
          `${m(`L(${num(a * a + d)}) = ${a} + \\frac{${num(d)}}{${2 * a}} \\approx ${est.toFixed(4)}`)}.`,
        ],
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
        solution: [
          `Near ${m(`x = ${a}`)}, ${m(`g(x) \\approx ${A} + ${pr(B)}(${xm(a)})`)}.`,
          `${m(`g(${num(a + d)}) \\approx ${A} + ${pr(B)}(${num(d)}) = ${num(A + B * d)}`)}.`,
        ],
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
          solution: [
            `${m(`v(t) = ${poly(derivPoly(s), "t")}`)}, so ${m(`v(${t}) = ${v}`)}.`,
            `The sign of the velocity gives the direction: ${v > 0 ? "positive means moving right" : "negative means moving left"}. The position and the acceleration do not tell you the direction.`,
          ],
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
    skill: "Average or instantaneous velocity",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const s = cubic(r);
      const T = r.int(2, 4);
      const which = r.pick(["avg", "inst"] as const);
      return numQ({
        prompt: `A particle's position is ${m(`s(t) = ${poly(s, "t")}`)}. Find its ${which === "avg" ? `average velocity from ${m("t = 0")} to ${m(`t = ${T}`)}` : `instantaneous velocity at ${m(`t = ${T}`)}`}.`,
        solution: [
          which === "avg"
            ? `Average velocity: ${m(`\\frac{s(${T}) - s(0)}{${T} - 0} = \\frac{${evalPoly(s, T)} - ${pr(evalPoly(s, 0))}}{${T}} = ${frac(evalPoly(s, T) - evalPoly(s, 0), T)}`)}.`
            : `Instantaneous velocity is the derivative: ${m(`v(t) = ${poly(derivPoly(s), "t")}`)}.`,
          which === "avg"
            ? "This uses only the two positions, like the slope of a secant line."
            : `${m(`v(${T}) = ${evalPoly(derivPoly(s), T)}`)}. This is the slope of the tangent line at ${m(`t = ${T}`)}.`,
        ],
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
    solution: [
      `At rest means the velocity is 0. ${m(`v(t) = s'(t) = ${poly(derivPoly(s), "t")}`)}.`,
      `Factor: ${m(`v(t) = 3(${poly([[1, 2], [-(p + q), 1], [p * q, 0]], "t")}) = 3(${xm(p, "t")})(${xm(q, "t")})`)}.`,
      `So ${m("v(t) = 0")} at ${m(`t = ${p}`)} and ${m(`t = ${q}`)}.`,
    ],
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
