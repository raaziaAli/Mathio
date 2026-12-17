import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { coef, frac, fracText, m, money, paren } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { cases, d, distinctInts, DNE, INF, n, NEG_INF, poly, polyAt, polyMul, ratio, table, xMinus } from "./helpers";

/** A linear factor for products: factor(3) -> "(x - 3)", factor(0) -> "x". */
const factor = (r: number) => (r === 0 ? "x" : `(${xMinus(r)})`);

/**
 * For limits that are infinite, "does not exist" is technically also true (an infinite limit is one way a limit fails
 * to exist), so the "does not exist" choice is worded to mean the two sides disagree.
 */
const SIDES_DIFFER = "The limit does not exist because the left and right behavior differ";

/** Infinite-limit answer as a choice: sign 1 -> "\(\infty\)", -1 -> "\(-\infty\)". */
const inf = (sign: number) => m(sign > 0 ? INF : NEG_INF);

const CLASS = {
  removable: "Removable discontinuity (a hole)",
  jump: "Jump discontinuity",
  infinite: "Infinite discontinuity (a vertical asymptote)",
  continuous: "Continuous there",
} as const;

/** A random linear or quadratic expression with small integer coefficients. */
function smallPoly(r: Rng): number[] {
  return r.pick([1, 2]) === 1 ? [r.nonzero(-4, 4), r.int(-9, 9)] : [r.nonzero(-2, 2), r.int(-4, 4), r.int(-6, 6)];
}

/** Values of a function near x = a that approach L: L + k·dx + q·dx². */
function nearTable(a: number, L: number, k: number, q: number) {
  const dxs = [-0.1, -0.01, -0.001, 0.001, 0.01, 0.1];
  return { xs: dxs.map((dx) => n(a + dx)), ys: dxs.map((dx) => n(L + k * dx + q * dx * dx)) };
}

// ───────────── Lesson 1: Getting Close (limits from tables and graphs) ─────────────
const l1 = lessonTemplates("apc.l1", "apc-limits-intro", [
  {
    skill: "Estimate a limit from a table",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-4, 5);
      const L = r.int(-9, 9);
      const t = nearTable(a, L, r.nonzero(-6, 6), r.int(-3, 3));
      return numQ({
        prompt: `The table shows values of a function \\(f\\) near \\(x = ${a}\\). Estimate \\(\\lim_{x \\to ${a}} f(x)\\).${d(table("x", t.xs, "f(x)", t.ys))}`,
        solution: [
          `Read the table toward ${m(`x = ${a}`)} from the left: ${m(t.ys.slice(0, 3).join(", "))}. These values approach ${m(L)}.`,
          `Read it from the right, moving toward ${a}: ${m(t.ys.slice(3).reverse().join(", "))}. These also approach ${m(L)}.`,
          `Both sides approach the same number, so ${m(`\\lim_{x \\to ${a}} f(x) = ${L}`)}.`,
        ],
        answer: L,
      });
    },
  },
  {
    skill: "Find a left-hand limit of a piecewise function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 4);
      const p1 = smallPoly(r);
      const p2 = smallPoly(r);
      return numQ({
        prompt: `Let ${d(cases("f(x)", [[poly(p1), `x < ${a}`], [poly(p2), `x \\ge ${a}`]]))} Find \\(\\lim_{x \\to ${a}^-} f(x)\\).`,
        solution: [
          `A left-hand limit only uses \\(x\\)-values less than ${m(a)}, so use the top piece, ${m(poly(p1))}.`,
          `That piece is a polynomial, so substitute ${m(`x = ${a}`)}: ${m(`${polyAt(p1, a)}`)}.`,
          `The other piece does not matter for a left-hand limit.`,
        ],
        answer: polyAt(p1, a),
      });
    },
  },
  {
    skill: "Find a right-hand limit of a piecewise function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 4);
      const p1 = smallPoly(r);
      const p2 = smallPoly(r);
      return numQ({
        prompt: `Let ${d(cases("g(x)", [[poly(p1), `x \\le ${a}`], [poly(p2), `x > ${a}`]]))} Find \\(\\lim_{x \\to ${a}^+} g(x)\\).`,
        solution: [
          `A right-hand limit only uses \\(x\\)-values greater than ${m(a)}, so use the bottom piece, ${m(poly(p2))}.`,
          `That piece is a polynomial, so substitute ${m(`x = ${a}`)}: ${m(`${polyAt(p2, a)}`)}.`,
        ],
        answer: polyAt(p2, a),
      });
    },
  },
  {
    skill: "Decide whether a two-sided limit exists",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-3, 4);
      const p1 = smallPoly(r);
      const left = polyAt(p1, a);
      const match = r.next() < 0.5;
      const slope = r.nonzero(-4, 4);
      const right = match ? left : left + r.nonzero(-5, 5);
      const p2 = [slope, right - slope * a];
      const c = r.pick([left, right].map((v) => v + r.nonzero(1, 6)));
      return mcQ(r, {
        prompt: `Let ${d(cases("f(x)", [[poly(p1), `x < ${a}`], [`${c}`, `x = ${a}`], [poly(p2), `x > ${a}`]]))} What is \\(\\lim_{x \\to ${a}} f(x)\\)?`,
        solution: [
          `Left of ${m(a)}: substitute into ${m(poly(p1))} to get ${m(left)}.`,
          `Right of ${m(a)}: substitute into ${m(poly(p2))} to get ${m(right)}.`,
          match ? `The one-sided limits are equal, so the limit is ${m(left)}. The value ${m(`f(${a}) = ${c}`)} does not change the limit.` : `The one-sided limits are different (${m(left)} and ${m(right)}), so the two-sided limit does not exist.`,
        ],
        correct: match ? m(left) : DNE,
        wrong: [m(c), DNE, m(left), m(right), m(left + right)],
      });
    },
  },
  {
    skill: "Tell a limit from a function value",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.int(-5, 5);
      const L = r.int(-6, 8);
      const c = r.nonzero(-6, 8, [L]);
      return mcQ(r, {
        prompt: `The graph of \\(f\\) is a smooth curve with an open circle at \\((${a}, ${L})\\) and a filled dot at \\((${a}, ${c})\\). What is \\(\\lim_{x \\to ${a}} f(x)\\)?`,
        solution: [
          `A limit asks what height the graph approaches as \\(x\\) gets close to ${m(a)}. The curve heads toward the open circle at height ${m(L)}.`,
          `The filled dot only says ${m(`f(${a}) = ${c}`)}, the value at the point, which does not affect the limit.`,
        ],
        correct: m(L),
        wrong: [m(c), DNE, m(a), m(L + c)],
      });
    },
  },
  {
    skill: "Use one-sided values in a table",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-3, 6);
      const L1 = r.int(-8, 8);
      const L2 = r.next() < 0.5 ? L1 : L1 + r.nonzero(-4, 4);
      const left = nearTable(a, L1, r.nonzero(-5, 5), 0);
      const right = nearTable(a, L2, r.nonzero(-5, 5), 0);
      const xs = [...left.xs.slice(0, 3), ...right.xs.slice(3)];
      const ys = [...left.ys.slice(0, 3), ...right.ys.slice(3)];
      return mcQ(r, {
        prompt: `The table shows values of \\(h(x)\\) near \\(x = ${a}\\). Based on the table, what is \\(\\lim_{x \\to ${a}} h(x)\\)?${d(table("x", xs, "h(x)", ys))}`,
        solution: [
          `From the left (${m(xs.slice(0, 3).join(", "))}), the values approach ${m(L1)}.`,
          `From the right, the values approach ${m(L2)}.`,
          L1 === L2 ? `Both sides approach ${m(L1)}, so the limit is ${m(L1)}.` : `The two sides approach different numbers, so the limit does not exist.`,
        ],
        correct: L1 === L2 ? m(L1) : DNE,
        wrong: [DNE, m(L1), m(L2), m(n((L1 + L2) / 2)), m(L1 + 1), m(L1 - 1)],
      });
    },
  },
  {
    skill: "Combine one-sided limits and a function value",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-4, 6);
      const p = r.int(-8, 8);
      const q = r.int(-8, 8);
      const v = r.int(-8, 8);
      const k = r.int(2, 4);
      const useLeft = r.next() < 0.5;
      return numQ({
        prompt: `For a function \\(f\\), \\(\\lim_{x \\to ${a}^-} f(x) = ${p}\\), \\(\\lim_{x \\to ${a}^+} f(x) = ${q}\\) and \\(f(${a}) = ${v}\\). Compute \\(${k}\\lim_{x \\to ${a}^${useLeft ? "-" : "+"}} f(x) + f(${a})\\).`,
        solution: [
          `The ${useLeft ? "left" : "right"}-hand limit is given: ${m(useLeft ? p : q)}. Notice that \\(f(${a})\\) is a separate piece of information.`,
          `Compute: ${m(`${k} \\cdot ${paren(useLeft ? p : q)} + ${paren(v)} = ${k * (useLeft ? p : q) + v}`)}`,
        ],
        answer: k * (useLeft ? p : q) + v,
      });
    },
  },
  {
    skill: "One-sided limits of a step function",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const first = r.int(3, 8);
      const extra = r.int(2, 5);
      const hrs = r.int(2, 5);
      const left = r.next() < 0.5;
      const value = first + extra * (left ? hrs - 1 : hrs);
      return numQ({
        prompt: `A parking garage charges ${money(first)} for the first hour (or any part of it) and ${money(extra)} for each additional hour or part of an hour. Let \\(C(t)\\) be the cost in dollars to park for \\(t\\) hours. Find \\(\\lim_{t \\to ${hrs}^${left ? "-" : "+"}} C(t)\\).`,
        solution: [
          left ? `Just before ${hrs} hours you have started ${hrs} hours: the first hour plus ${hrs - 1} additional ${hrs - 1 === 1 ? "hour" : "hours"}.` : `Just after ${hrs} hours you have started hour ${hrs + 1}: the first hour plus ${hrs} additional hours.`,
          `Cost: ${money(first)} + ${left ? hrs - 1 : hrs} × ${money(extra)} = ${money(value)}.`,
        ],
        answer: value,
        display: `${money(value)}`,
      });
    },
  },
  {
    skill: "Read one-sided limit notation",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const L = r.nonzero(-9, 9, [a, -a]);
      const side = r.pick(["left", "right"] as const);
      const s = side === "left" ? "-" : "+";
      const o = side === "left" ? "+" : "-";
      return mcQ(r, {
        prompt: `Which statement means "as \\(x\\) approaches ${a} from the ${side}, \\(f(x)\\) approaches ${L}"?`,
        solution: [
          `The number that \\(x\\) approaches goes under "lim", and the value \\(f(x)\\) approaches goes after the equals sign.`,
          `"From the ${side}" is written with a ${s === "-" ? "minus" : "plus"} sign as an exponent: ${m(`x \\to ${a}^${s}`)}.`,
        ],
        correct: m(`\\lim_{x \\to ${a}^${s}} f(x) = ${L}`),
        wrong: [
          m(`\\lim_{x \\to ${a}^${o}} f(x) = ${L}`),
          m(`\\lim_{x \\to ${L}^${s}} f(x) = ${a}`),
          m(`f(${a}) = ${L}`),
        ],
      });
    },
  },
  {
    skill: "Know what a limit statement guarantees",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-5, 5);
      const L = r.nonzero(-9, 9);
      return mcQ(r, {
        prompt: `If \\(\\lim_{x \\to ${a}} f(x) = ${L}\\), which statement must be true?`,
        solution: [
          `A two-sided limit exists exactly when both one-sided limits exist and are equal, so both one-sided limits equal ${m(L)}.`,
          `A limit says nothing about the value at ${m(a)}: \\(f(${a})\\) could be different from ${m(L)} or not defined, so \\(f\\) need not be continuous there.`,
        ],
        correct: `Both one-sided limits of \\(f\\) at \\(x = ${a}\\) equal ${L}`,
        wrong: [`\\(f(${a}) = ${L}\\)`, `\\(f(${a})\\) is defined`, `\\(f\\) is continuous at \\(x = ${a}\\)`],
      });
    },
  },
  {
    skill: "Sketch a graph from limit information",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = r.int(-3, 4);
      const p = r.int(-4, 5);
      const q = r.nonzero(-4, 5, [p]);
      const c = r.int(-4, 5);
      return writtenQ({
        prompt: `Sketch the graph of a function \\(f\\) with \\(\\lim_{x \\to ${a}^-} f(x) = ${p}\\), \\(\\lim_{x \\to ${a}^+} f(x) = ${q}\\) and \\(f(${a}) = ${c}\\). Then explain whether \\(\\lim_{x \\to ${a}} f(x)\\) exists.`,
        model: `The graph approaches an open circle at \\((${a}, ${p})\\) from the left and leaves from an open circle at \\((${a}, ${q})\\) on the right, with a filled dot at \\((${a}, ${c})\\)${c === p || c === q ? " (the dot may fill one of the circles)" : ""}. The limit does not exist because the one-sided limits, ${p} and ${q}, are not equal.`,
        rubric: "1 pt: graph shows both one-sided limits and the point. 1 pt: says the limit does not exist because the one-sided limits differ.",
      });
    },
  },
  {
    skill: "Explain a limit where the function is not defined",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = r.nonzero(-5, 5);
      const b = r.nonzero(-6, 6, [-a]);
      // f(x) = (x - a)(x + b) / (x - a), limit a + b
      const num = polyMul([1, -a], [1, b]);
      const L = a + b;
      const t = nearTable(a, L, 1, 0);
      return writtenQ({
        prompt: `Let \\(f(x) = \\frac{${poly(num)}}{${xMinus(a)}}\\). Use the table to estimate \\(\\lim_{x \\to ${a}} f(x)\\). Then explain why the limit can exist even though \\(f(${a})\\) is not defined.${d(table("x", t.xs, "f(x)", t.ys))}`,
        model: `The values approach ${L} from both sides, so \\(\\lim_{x \\to ${a}} f(x) = ${L}\\). A limit only uses values of \\(x\\) near ${a}, not at ${a}. For \\(x \\ne ${a}\\), \\(f(x) = ${xMinus(-b)}\\), so the graph is a line with a hole at \\((${a}, ${L})\\).`,
        rubric: "1 pt: limit is " + L + ". 1 pt: explains that a limit depends on values near the point, not the value at it.",
      });
    },
  },
]);

// ───────────── Lesson 2: Fill the Hole (limits algebraically) ─────────────
const l2 = lessonTemplates("apc.l2", "apc-limit-algebra", [
  {
    skill: "Limit of a polynomial by substitution",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-3, 3);
      const p = [r.nonzero(-3, 3), r.int(-5, 5), r.int(-9, 9), r.int(-9, 9)];
      return numQ({
        prompt: `Find \\(\\lim_{x \\to ${a}} (${poly(p)})\\).`,
        solution: [
          `Polynomials are continuous everywhere, so the limit equals the value: substitute ${m(`x = ${a}`)}.`,
          `${m(`${poly(p).replace(/x/g, `(${a})`)} = ${polyAt(p, a)}`)}`,
        ],
        answer: polyAt(p, a),
      });
    },
  },
  {
    skill: "Use limit properties",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-5, 5);
      const p = r.nonzero(-7, 7);
      const q = r.nonzero(-7, 7);
      const kind = r.int(0, 3);
      const c = r.int(2, 5);
      const given = `Suppose \\(\\lim_{x \\to ${a}} f(x) = ${p}\\) and \\(\\lim_{x \\to ${a}} g(x) = ${q}\\). Compute`;
      if (kind === 0) {
        return numQ({
          prompt: `${given} \\(\\lim_{x \\to ${a}} [${c}f(x) - g(x)]\\).`,
          solution: [
            `Limit laws let you take the limit of each part: ${m(`${c} \\cdot ${paren(p)} - ${paren(q)}`)}`,
            `${m(`= ${c * p - q}`)}`,
          ],
          answer: c * p - q,
        });
      }
      if (kind === 1) {
        return numQ({
          prompt: `${given} \\(\\lim_{x \\to ${a}} [f(x)g(x) + ${c}]\\).`,
          solution: [
            `The limit of a product is the product of the limits: ${m(`${paren(p)} \\cdot ${paren(q)} + ${c}`)}`,
            `${m(`= ${p * q + c}`)}`,
          ],
          answer: p * q + c,
        });
      }
      if (kind === 2) {
        return numQ({
          prompt: `${given} \\(\\lim_{x \\to ${a}} \\frac{f(x) + ${c}}{g(x)}\\).`,
          solution: [
            `The limit of a quotient is the quotient of the limits, since the denominator's limit is ${m(q)}, not 0.`,
            `${m(`\\frac{${p} + ${c}}{${q}} = ${ratio(p + c, q)}`)}`,
          ],
          answer: fracText(p + c, q),
        });
      }
      return numQ({
        prompt: `${given} \\(\\lim_{x \\to ${a}} [f(x)]^2\\).`,
        solution: [
          `The limit of a power is the power of the limit: ${m(`${paren(p)}^2 = ${p * p}`)}`,
        ],
        answer: p * p,
      });
    },
  },
  {
    skill: "Factor and cancel a 0/0 limit",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [r1, r2] = distinctInts(r, 2, -6, 6);
      const k = r.pick([1, 1, 2, -1, 3]);
      const num = polyMul([k], polyMul([1, -r1], [1, -r2]));
      return numQ({
        prompt: `Find \\(\\lim_{x \\to ${r1}} \\frac{${poly(num)}}{${xMinus(r1)}}\\).`,
        solution: [
          `Substituting ${m(`x = ${r1}`)} gives ${m("\\frac{0}{0}")}, so simplify first.`,
          `Factor the numerator: ${m(`${k === 1 ? "" : k === -1 ? "-" : k}${factor(r1)}${factor(r2)}`)}.`,
          `Cancel ${m(factor(r1))} (allowed because \\(x \\ne ${r1}\\) in a limit), leaving ${m(`${k === 1 ? "" : k === -1 ? "-" : k}${factor(r2)}`)}.`,
          `Substitute ${m(`x = ${r1}`)}: ${m(`${k === 1 ? "" : k === -1 ? "-" : `${k} \\cdot `}(${r1}${r2 === 0 ? "" : ` ${r2 > 0 ? "-" : "+"} ${Math.abs(r2)}`}) = ${k * (r1 - r2)}`)}.`,
        ],
        answer: k * (r1 - r2),
      });
    },
  },
  {
    skill: "Factor numerator and denominator",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = distinctInts(r, 3, -6, 6);
      const top = polyMul([1, -a], [1, -b]);
      const bot = polyMul([1, -a], [1, -c]);
      return numQ({
        prompt: `Find \\(\\lim_{x \\to ${a}} \\frac{${poly(top)}}{${poly(bot)}}\\).`,
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}. Factor both: ${m(`\\frac{${factor(a)}${factor(b)}}{${factor(a)}${factor(c)}}`)}.`,
          `Cancel the common factor: ${m(`\\frac{${xMinus(b)}}{${xMinus(c)}}`)}.`,
          `Substitute ${m(`x = ${a}`)}: ${m(`${ratio(a - b, a - c)}`)}.`,
        ],
        answer: fracText(a - b, a - c),
      });
    },
  },
  {
    skill: "Rationalize to find a limit",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const k = r.int(1, 6);
      const c = r.int(-4, 10);
      const a = k * k - c;
      return numQ({
        prompt: `Find \\(\\lim_{x \\to ${a}} \\frac{\\sqrt{${xMinus(-c)}} - ${k}}{${xMinus(a)}}\\).`,
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}. Multiply top and bottom by the conjugate ${m(`\\sqrt{${xMinus(-c)}} + ${k}`)}.`,
          `The numerator becomes ${m(`(${xMinus(-c)}) - ${k * k} = ${xMinus(a)}`)}, which cancels with the denominator, leaving ${m(`\\frac{1}{\\sqrt{${xMinus(-c)}} + ${k}}`)}.`,
          `Substitute ${m(`x = ${a}`)}: ${m(`\\frac{1}{${k} + ${k}} = \\frac{1}{${2 * k}}`)}.`,
        ],
        answer: fracText(1, 2 * k),
      });
    },
  },
  {
    skill: "Use the limit of sin(x)/x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, 2, 9);
      return numQ({
        prompt: `Find \\(\\lim_{x \\to 0} \\frac{\\sin(${a}x)}{${b}x}\\).`,
        solution: [
          `Make the angle and the denominator match: ${m(`\\frac{\\sin(${a}x)}{${b}x} = \\frac{${a}}{${b}} \\cdot \\frac{\\sin(${a}x)}{${a}x}`)}.`,
          `As ${m("x \\to 0")}, ${m(`${a}x \\to 0`)}, so ${m(`\\frac{\\sin(${a}x)}{${a}x} \\to 1`)}.`,
          `The limit is ${m(frac(a, b))}.`,
        ],
        answer: fracText(a, b),
      });
    },
  },
  {
    skill: "Trig limit with tangent and sine",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, 2, 9);
      return numQ({
        prompt: `Find \\(\\lim_{x \\to 0} \\frac{\\tan(${a}x)}{\\sin(${b}x)}\\).`,
        solution: [
          `Write ${m(`\\tan(${a}x) = \\frac{\\sin(${a}x)}{\\cos(${a}x)}`)}, then regroup: ${m(`\\frac{\\sin(${a}x)}{${a}x} \\cdot \\frac{${b}x}{\\sin(${b}x)} \\cdot \\frac{1}{\\cos(${a}x)} \\cdot \\frac{${a}}{${b}}`)}.`,
          `Each sine ratio approaches 1 and ${m("\\cos 0 = 1")}, so the limit is ${m(frac(a, b))}.`,
        ],
        answer: fracText(a, b),
      });
    },
  },
  {
    skill: "Factor a difference of powers",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const pow = r.pick([3, 3, 4]);
      const top = [1, ...new Array(pow - 1).fill(0), -(a ** pow)];
      return numQ({
        prompt: `Find \\(\\lim_{x \\to ${a}} \\frac{${poly(top)}}{${xMinus(a)}}\\).`,
        solution: [
          `Substituting gives ${m("\\frac{0}{0}")}. Factor the difference of powers: ${m(`${poly(top)} = ${factor(a)}(${poly(pow === 3 ? [1, a, a * a] : [1, a, a * a, a ** 3])})`)}.`,
          `Cancel ${m(factor(a))} and substitute ${m(`x = ${a}`)}: ${m(`${pow} \\cdot ${paren(a)}^${pow - 1} = ${pow * a ** (pow - 1)}`)}.`,
        ],
        answer: pow * a ** (pow - 1),
      });
    },
  },
  {
    skill: "Simplify a complex fraction to find a limit",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const one = (k: number) => (k === 1 ? "1" : `\\frac{1}{${k}}`);
      const tail = a > 0 ? `- ${one(a)}` : `+ ${one(-a)}`;
      return numQ({
        prompt: `Find \\(\\lim_{x \\to ${a}} \\frac{\\frac{1}{x} ${tail}}{${xMinus(a)}}\\).`,
        solution: [
          `Combine the top over a common denominator: ${m(`\\frac{1}{x} ${tail} = \\frac{${a} - x}{${coef(a, "x")}}`)}.`,
          `Since ${m(`${a} - x = -(${xMinus(a)})`)}, the expression simplifies to ${m(`\\frac{-1}{${coef(a, "x")}}`)} for \\(x \\ne ${a}\\).`,
          `Substitute ${m(`x = ${a}`)}: ${m(`\\frac{-1}{${paren(a)}^2} = ${frac(-1, a * a)}`)}.`,
        ],
        answer: fracText(-1, a * a),
      });
    },
  },
  {
    skill: "Limits of the form nonzero over zero",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-5, 5);
      const c = r.nonzero(-9, 9);
      const pow = r.pick([1, 2]);
      const side = r.pick(["-", "+", ""] as const);
      const denom = pow === 1 ? xMinus(a) : `(${xMinus(a)})^2`;
      let correct: string;
      if (pow === 2) correct = inf(Math.sign(c));
      else if (side === "") correct = SIDES_DIFFER;
      else correct = inf(Math.sign(c) * (side === "+" ? 1 : -1));
      return mcQ(r, {
        prompt: `Find \\(\\lim_{x \\to ${a}${side ? `^${side}` : ""}} \\frac{${c}}{${denom}}\\).`,
        solution: [
          pow === 2 ? `${m(`(${xMinus(a)})^2`)} is a tiny positive number on both sides of ${m(a)}.` : side === "" ? `${m(xMinus(a))} is a tiny negative number on the left of ${m(a)} and a tiny positive number on the right.` : `For \\(x\\) just ${side === "+" ? "right" : "left"} of ${m(a)}, ${m(xMinus(a))} is a tiny ${side === "+" ? "positive" : "negative"} number.`,
          pow === 2 || side !== "" ? `${m(c)} divided by a tiny ${pow === 2 || side === "+" ? "positive" : "negative"} number is a huge ${c * (pow === 2 || side === "+" ? 1 : -1) > 0 ? "positive" : "negative"} number, so the limit is ${m(c * (pow === 2 || side === "+" ? 1 : -1) > 0 ? INF : NEG_INF)}.` : `So the quotient goes to ${m(c > 0 ? NEG_INF : INF)} on the left and ${m(c > 0 ? INF : NEG_INF)} on the right. The sides differ, so the limit does not exist.`,
        ],
        correct,
        wrong: [m(INF), m(NEG_INF), SIDES_DIFFER, m(0)],
      });
    },
  },
  {
    skill: "Use the squeeze theorem",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-4, 4);
      const L = r.int(-8, 8);
      const s = r.int(-3, 3);
      // g = L + s(x - a) - (x - a)^2, h = L + s(x - a) + (x - a)^2
      const g = [-1, 2 * a + s, -a * a - s * a + L];
      const h = [1, -2 * a + s, a * a - s * a + L];
      return numQ({
        prompt: `For all \\(x\\) near ${a}, \\(${poly(g)} \\le f(x) \\le ${poly(h)}\\). Use the squeeze theorem to compute \\(\\lim_{x \\to ${a}} f(x)\\).`,
        solution: [
          `Evaluate both bounds at ${m(`x = ${a}`)}: each gives ${m(L)} (they are polynomials, so substitute).`,
          `\\(f\\) is squeezed between two functions that both approach ${m(L)}, so ${m(`\\lim_{x \\to ${a}} f(x) = ${L}`)}.`,
        ],
        answer: L,
      });
    },
  },
  {
    skill: "Explain an algebraic limit",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const [r1, r2] = distinctInts(r, 2, -6, 6);
      const num = polyMul([1, -r1], [1, -r2]);
      return writtenQ({
        prompt: `Find \\(\\lim_{x \\to ${r1}} \\frac{${poly(num)}}{${xMinus(r1)}}\\). Show your work and explain why canceling a factor does not change the limit.`,
        model: `Substitution gives \\(\\frac{0}{0}\\). Factor: \\(\\frac{${factor(r1)}${factor(r2)}}{${xMinus(r1)}} = ${xMinus(r2)}\\) for \\(x \\ne ${r1}\\). The two functions agree everywhere except at \\(x = ${r1}\\), and a limit ignores the value at that point, so the limit is \\(${r2 === 0 ? r1 : `${r1} ${r2 > 0 ? "-" : "+"} ${Math.abs(r2)} = ${r1 - r2}`}\\).`,
        rubric: "1 pt: factors and simplifies correctly to get " + (r1 - r2) + ". 1 pt: explains that the functions agree for x near but not equal to " + r1 + ".",
      });
    },
  },
]);

// ───────────── Lesson 3: No Lifting the Pencil (continuity and the IVT) ─────────────
const l3 = lessonTemplates("apc.l3", "apc-continuity", [
  {
    skill: "Find a constant that makes a function continuous",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.int(-3, 4);
      const mm = r.nonzero(-5, 5);
      const p = r.int(-6, 6);
      const k = c * c + p - mm * c;
      return numQ({
        prompt: `Find the value of \\(k\\) that makes \\(f\\) continuous at \\(x = ${c}\\). ${d(cases("f(x)", [[mm === 1 ? "x + k" : mm === -1 ? "-x + k" : `${mm}x + k`, `x < ${c}`], [poly([1, 0, p]), `x \\ge ${c}`]]))}`,
        solution: [
          `For continuity, the left piece must reach the same height as the right piece at ${m(`x = ${c}`)}.`,
          `Right piece at ${m(c)}: ${m(`${paren(c)}^2 ${p >= 0 ? "+" : "-"} ${Math.abs(p)} = ${c * c + p}`)}. Left piece at ${m(c)}: ${m(`${mm} \\cdot ${paren(c)} + k = ${mm * c} + k`)}.`,
          `Set them equal: ${m(`${mm * c} + k = ${c * c + p}`)}, so ${m(`k = ${k}`)}.`,
        ],
        answer: k,
      });
    },
  },
  {
    skill: "Find a coefficient that makes a function continuous",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-3, 3);
      const k = r.nonzero(-4, 4);
      const q = r.int(-6, 6);
      const mm = r.nonzero(-5, 5);
      const b = k * c * c - q - mm * c;
      const left = q === 0 ? "kx^2" : `kx^2 ${q > 0 ? "-" : "+"} ${Math.abs(q)}`;
      return numQ({
        prompt: `Find the value of \\(k\\) that makes \\(g\\) continuous at \\(x = ${c}\\). ${d(cases("g(x)", [[left, `x \\le ${c}`], [poly([mm, b]), `x > ${c}`]]))}`,
        solution: [
          `Left piece at ${m(c)}: ${m(`k \\cdot ${paren(c)}^2${q === 0 ? "" : ` ${q > 0 ? "-" : "+"} ${Math.abs(q)}`} = ${coef(c * c, "k")}${q === 0 ? "" : ` ${q > 0 ? "-" : "+"} ${Math.abs(q)}`}`)}.`,
          `Right piece at ${m(c)}: ${m(`${mm} \\cdot ${paren(c)}${b === 0 ? "" : ` ${b > 0 ? "+" : "-"} ${Math.abs(b)}`} = ${mm * c + b}`)}.`,
          c * c === 1 ? `Set them equal and solve: ${m(`k = ${k}`)}.` : `Set them equal and solve: ${m(`${c * c}k = ${mm * c + b + q}`)}, so ${m(`k = ${k}`)}.`,
        ],
        answer: k,
      });
    },
  },
  {
    skill: "Classify a discontinuity of a rational function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b, p] = distinctInts(r, 3, -5, 5);
      const top = polyMul([1, -a], [1, -p]);
      const bot = polyMul([1, -a], [1, -b]);
      const atHole = r.next() < 0.5;
      return mcQ(r, {
        prompt: `Let \\(f(x) = \\frac{${poly(top)}}{${poly(bot)}}\\). What happens at \\(x = ${atHole ? a : b}\\)?`,
        solution: [
          `Factor: ${m(`f(x) = \\frac{${factor(a)}${factor(p)}}{${factor(a)}${factor(b)}}`)}.`,
          atHole ? `At ${m(`x = ${a}`)} the factor ${m(factor(a))} cancels, so the limit exists (${m(frac(a - p, a - b))}) but \\(f(${a})\\) is not defined: a hole.` : `At ${m(`x = ${b}`)} the denominator is 0 but the numerator is not, so \\(f\\) grows without bound: a vertical asymptote.`,
        ],
        correct: atHole ? CLASS.removable : CLASS.infinite,
        wrong: [CLASS.removable, CLASS.infinite, CLASS.jump, CLASS.continuous],
      });
    },
  },
  {
    skill: "Classify a discontinuity of a piecewise function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.int(-3, 3);
      const p1 = smallPoly(r);
      const v = polyAt(p1, c);
      const kind = r.pick(["jump", "continuous", "removable"] as const);
      const slope = r.nonzero(-4, 4);
      const right = kind === "jump" ? v + r.nonzero(-5, 5) : v;
      const p2 = [slope, right - slope * c];
      const rows: Array<[string, string]> =
        kind === "removable"
          ? [[poly(p1), `x < ${c}`], [`${v + r.nonzero(-5, 5)}`, `x = ${c}`], [poly(p2), `x > ${c}`]]
          : [[poly(p1), `x < ${c}`], [poly(p2), `x \\ge ${c}`]];
      return mcQ(r, {
        prompt: `Describe the behavior of \\(f\\) at \\(x = ${c}\\). ${d(cases("f(x)", rows))}`,
        solution: [
          `Left limit: substitute ${m(c)} into ${m(poly(p1))} to get ${m(v)}. Right limit: substitute into ${m(poly(p2))} to get ${m(right)}.`,
          kind === "jump" ? `The one-sided limits differ, so there is a jump.` : kind === "continuous" ? `The one-sided limits agree and equal \\(f(${c}) = ${v}\\), so \\(f\\) is continuous.` : `The limit is ${m(v)}, but \\(f(${c}) = ${rows[1][0]}\\). The limit exists but does not equal the value: a removable discontinuity.`,
        ],
        correct: CLASS[kind],
        wrong: [CLASS.removable, CLASS.infinite, CLASS.jump, CLASS.continuous],
      });
    },
  },
  {
    skill: "Remove a removable discontinuity",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, -6, 6);
      const k = r.pick([1, 1, 2, -2, 3]);
      const top = polyMul([k], polyMul([1, -a], [1, -b]));
      return numQ({
        prompt: `The function \\(f(x) = \\frac{${poly(top)}}{${xMinus(a)}}\\) is not defined at \\(x = ${a}\\). What value should \\(f(${a})\\) be given so that \\(f\\) is continuous at \\(x = ${a}\\)?`,
        solution: [
          `Factor and cancel: ${m(`\\frac{${k === 1 ? "" : k === -1 ? "-" : k}${factor(a)}${factor(b)}}{${xMinus(a)}} = ${k === 1 ? "" : k === -1 ? "-" : k}${factor(b)}`)} for \\(x \\ne ${a}\\).`,
          `The limit as ${m(`x \\to ${a}`)} is ${m(k * (a - b))}. Defining \\(f(${a})\\) as the limit makes \\(f\\) continuous there.`,
        ],
        answer: k * (a - b),
      });
    },
  },
  {
    skill: "Apply the Intermediate Value Theorem",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, -4, 6).sort((x, y) => x - y);
      const lo = r.int(-9, 2);
      const hi = lo + r.int(5, 12);
      const [fa, fb] = r.next() < 0.5 ? [lo, hi] : [hi, lo];
      const inside = r.int(lo + 1, hi - 1);
      return mcQ(r, {
        prompt: `\\(f\\) is continuous on \\([${a}, ${b}]\\), \\(f(${a}) = ${fa}\\) and \\(f(${b}) = ${fb}\\). For which value \\(N\\) does the Intermediate Value Theorem guarantee \\(f(c) = N\\) for some \\(c\\) in \\((${a}, ${b})\\)?`,
        solution: [
          `The IVT says a continuous function takes every value between \\(f(${a}) = ${fa}\\) and \\(f(${b}) = ${fb}\\).`,
          `Only ${m(inside)} is between ${m(lo)} and ${m(hi)}. The others are outside, so they might never be reached.`,
        ],
        correct: m(inside),
        wrong: [m(hi + r.int(1, 4)), m(lo - r.int(1, 4)), m(hi + r.int(5, 9)), m(lo - r.int(5, 9))],
      });
    },
  },
  {
    skill: "Locate a zero with the IVT",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const change = r.int(0, 3);
      const sign = r.sign();
      const ys = [0, 1, 2, 3, 4].map((i) => (i <= change ? sign : -sign) * r.int(1, 9));
      return mcQ(r, {
        prompt: `\\(f\\) is continuous, and the table gives some of its values. On which interval must \\(f\\) have a zero?${d(table("x", [0, 1, 2, 3, 4], "f(x)", ys))}`,
        solution: [
          `Look for consecutive values with opposite signs: ${m(`f(${change}) = ${ys[change]}`)} and ${m(`f(${change + 1}) = ${ys[change + 1]}`)}.`,
          `\\(f\\) is continuous and 0 is between these values, so by the IVT \\(f\\) has a zero in ${m(`(${change}, ${change + 1})`)}. No other pair changes sign.`,
        ],
        correct: m(`(${change}, ${change + 1})`),
        wrong: [0, 1, 2, 3].filter((i) => i !== change).map((i) => m(`(${i}, ${i + 1})`)),
      });
    },
  },
  {
    skill: "Find the location of a hole",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = distinctInts(r, 3, -6, 6);
      const top = polyMul([1, -a], [1, -b]);
      const bot = polyMul([1, -a], [1, -c]);
      return numQ({
        prompt: `The graph of \\(f(x) = \\frac{${poly(top)}}{${poly(bot)}}\\) has a hole at \\(x = ${a}\\). Find the \\(y\\)-coordinate of the hole.`,
        solution: [
          `Factor: ${m(`\\frac{${factor(a)}${factor(b)}}{${factor(a)}${factor(c)}}`)}. The hole is where the common factor cancels.`,
          `After canceling, ${m(`\\frac{${xMinus(b)}}{${xMinus(c)}}`)}. Substitute ${m(`x = ${a}`)}: ${m(`${ratio(a - b, a - c)}`)}.`,
        ],
        answer: fracText(a - b, a - c),
      });
    },
  },
  {
    skill: "Identify which continuity condition fails",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-5, 5);
      const L = r.int(-6, 6);
      const kind = r.int(0, 2);
      const conds = {
        undef: `\\(f(${a})\\) is not defined`,
        dne: `\\(\\lim_{x \\to ${a}} f(x)\\) does not exist`,
        neq: `\\(\\lim_{x \\to ${a}} f(x) \\ne f(${a})\\)`,
        ok: `\\(f\\) is continuous at \\(x = ${a}\\)`,
      };
      let info: string;
      let correct: string;
      if (kind === 0) {
        info = `\\(\\lim_{x \\to ${a}} f(x) = ${L}\\) and \\(f(${a}) = ${L + r.nonzero(-4, 4)}\\)`;
        correct = conds.neq;
      } else if (kind === 1) {
        info = `\\(\\lim_{x \\to ${a}^-} f(x) = ${L}\\), \\(\\lim_{x \\to ${a}^+} f(x) = ${L + r.nonzero(-4, 4)}\\) and \\(f(${a}) = ${L}\\)`;
        correct = conds.dne;
      } else {
        info = `\\(\\lim_{x \\to ${a}} f(x) = ${L}\\), but \\(x = ${a}\\) is not in the domain of \\(f\\)`;
        correct = conds.undef;
      }
      return mcQ(r, {
        prompt: `For a function \\(f\\), ${info}. Why is \\(f\\) not continuous at \\(x = ${a}\\)?`,
        solution: [
          `Continuity needs all three: \\(f(${a})\\) is defined, the limit exists, and they are equal.`,
          kind === 0 ? `The limit exists and \\(f(${a})\\) is defined, but they are different numbers.` : kind === 1 ? `The one-sided limits differ, so the limit does not exist.` : `\\(${a}\\) is not in the domain, so \\(f(${a})\\) is not defined.`,
        ],
        correct,
        wrong: Object.values(conds),
      });
    },
  },
  {
    skill: "Make a trig quotient continuous",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 9);
      const b = r.pick([1, 1, 2, 3]);
      const den = b === 1 ? "x" : `${b}x`;
      return numQ({
        prompt: `Find the value of \\(k\\) that makes \\(f\\) continuous at \\(x = 0\\). ${d(cases("f(x)", [[`\\frac{\\sin(${a}x)}{${den}}`, "x \\ne 0"], ["k", "x = 0"]]))}`,
        solution: [
          `For continuity, \\(k\\) must equal ${m(`\\lim_{x \\to 0} \\frac{\\sin(${a}x)}{${den}}`)}.`,
          `Rewrite: ${m(`${b === 1 ? a : `\\frac{${a}}{${b}}`} \\cdot \\frac{\\sin(${a}x)}{${a}x} \\to ${b === 1 ? a : `\\frac{${a}}{${b}}`} \\cdot 1`)}, so ${m(`k = ${frac(a, b)}`)}.`,
        ],
        answer: fracText(a, b),
      });
    },
  },
  {
    skill: "Justify a conclusion with the IVT",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(-2, 2);
      const b = a + r.int(1, 3);
      // p(x) = s(x^3 + ex) + f with e >= 1 is monotonic, so choosing f between the endpoint values forces a sign change.
      const e = r.int(1, 5);
      const g = (x: number) => x ** 3 + e * x;
      const f = r.int(-g(b) + 1, -g(a) - 1);
      const s = r.sign();
      const p = [s, 0, s * e, s * f];
      const fa = polyAt(p, a);
      const fb = polyAt(p, b);
      return writtenQ({
        prompt: `Let \\(p(x) = ${poly(p)}\\). Use the Intermediate Value Theorem to explain whether \\(p\\) must have a zero between \\(x = ${a}\\) and \\(x = ${b}\\).`,
        model:
          fa * fb < 0
            ? `\\(p\\) is a polynomial, so it is continuous on \\([${a}, ${b}]\\). \\(p(${a}) = ${fa}\\) and \\(p(${b}) = ${fb}\\) have opposite signs, so 0 is between them. By the IVT, \\(p(c) = 0\\) for some \\(c\\) in \\((${a}, ${b})\\).`
            : `\\(p(${a}) = ${fa}\\) and \\(p(${b}) = ${fb}\\) do not have opposite signs, so the IVT does not guarantee a zero on \\((${a}, ${b})\\).`,
        rubric: "1 pt: evaluates p at both endpoints and compares with 0. 1 pt: states that p is continuous on the closed interval before applying the IVT.",
      });
    },
  },
  {
    skill: "Check the three conditions for continuity",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const c = r.int(-3, 3);
      const p1 = smallPoly(r);
      const v = polyAt(p1, c);
      const slope = r.nonzero(-4, 4);
      const right = r.next() < 0.5 ? v : v + r.nonzero(-5, 5);
      const p2 = [slope, right - slope * c];
      const ok = right === v;
      return writtenQ({
        prompt: `Is \\(f\\) continuous at \\(x = ${c}\\)? Check all three conditions for continuity. ${d(cases("f(x)", [[poly(p1), `x \\le ${c}`], [poly(p2), `x > ${c}`]]))}`,
        model: `(1) \\(f(${c}) = ${v}\\) is defined. (2) Left limit ${v}, right limit ${right}${ok ? `, so \\(\\lim_{x \\to ${c}} f(x) = ${v}\\)` : ", so the limit does not exist"}. ${ok ? `(3) The limit equals \\(f(${c})\\), so \\(f\\) is continuous at \\(x = ${c}\\).` : "Condition 2 fails, so \\(f\\) is not continuous there (a jump discontinuity)."}`,
        rubric: "1 pt: computes f(c) and both one-sided limits. 1 pt: correct conclusion tied to the three conditions.",
      });
    },
  },
]);

// ───────────── Lesson 4: The Long Run (limits involving infinity) ─────────────
const l4 = lessonTemplates("apc.l4", "apc-limits-infinity", [
  {
    skill: "Limit at infinity with equal degrees",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const deg = r.pick([2, 3]);
      const a = r.nonzero(-9, 9);
      const dd = r.nonzero(-6, 6);
      const top = [a, ...Array.from({ length: deg }, () => r.int(-8, 8))];
      const bot = [dd, ...new Array(deg - 1).fill(0), r.nonzero(1, 9)];
      return numQ({
        prompt: `Find \\(\\lim_{x \\to \\infty} \\frac{${poly(top)}}{${poly(bot)}}\\).`,
        solution: [
          `Divide every term by ${m(`x^${deg}`)}, the highest power in the denominator.`,
          `As ${m("x \\to \\infty")}, every term except the leading ones goes to 0, leaving ${m(`${ratio(a, dd)}`)}.`,
        ],
        answer: fracText(a, dd),
      });
    },
  },
  {
    skill: "Compare degrees to find a limit at infinity",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const topDeg = r.int(1, 3);
      const botDeg = r.int(1, 3);
      const a = r.nonzero(-7, 7);
      const dd = r.nonzero(-5, 5, [a]);
      const top = [a, ...Array.from({ length: topDeg }, () => r.int(-6, 6))];
      const bot = [dd, ...Array.from({ length: botDeg }, () => r.int(-6, 6))];
      const correct = topDeg < botDeg ? m(0) : topDeg === botDeg ? m(frac(a, dd)) : inf(Math.sign(a * dd));
      return mcQ(r, {
        prompt: `Find \\(\\lim_{x \\to \\infty} \\frac{${poly(top)}}{${poly(bot)}}\\).`,
        solution: [
          `Compare degrees: the numerator has degree ${topDeg} and the denominator has degree ${botDeg}.`,
          topDeg < botDeg ? `The denominator grows faster, so the fraction goes to 0.` : topDeg === botDeg ? `Equal degrees: the limit is the ratio of leading coefficients, ${m(`${ratio(a, dd)}`)}.` : `The numerator grows faster. The fraction behaves like ${m(`\\frac{${a}}{${dd}}x${topDeg - botDeg === 1 ? "" : `^${topDeg - botDeg}`}`)}, which goes to ${m(a * dd > 0 ? INF : NEG_INF)}.`,
        ],
        correct,
        wrong: [m(0), m(frac(a, dd)), m(INF), m(NEG_INF)],
      });
    },
  },
  {
    skill: "Limit at negative infinity",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const k = r.int(1, 3);
      const a = r.nonzero(-6, 6);
      const dd = r.nonzero(-5, 5, [a]);
      const top = [a, ...Array.from({ length: k + 1 }, () => r.int(-5, 5))];
      const bot = [dd, ...new Array(k - 1).fill(0), r.int(1, 9)];
      // degree k + 1 over degree k: behaves like (a/dd)x, so at -infinity the sign flips.
      return mcQ(r, {
        prompt: `Find \\(\\lim_{x \\to -\\infty} \\frac{${poly(top)}}{${poly(bot)}}\\).`,
        solution: [
          `The numerator's degree is one more than the denominator's, so for large ${m("|x|")} the fraction behaves like ${m(`\\frac{${a}}{${dd}}x`)}.`,
          `As ${m("x \\to -\\infty")}, ${m(`\\frac{${a}}{${dd}}x`)} goes to ${m(-a * dd > 0 ? INF : NEG_INF)} because ${m(`\\frac{${a}}{${dd}}`)} is ${a * dd > 0 ? "positive" : "negative"} and \\(x\\) is negative.`,
        ],
        correct: inf(-Math.sign(a * dd)),
        wrong: [m(INF), m(NEG_INF), m(0), m(frac(a, dd))],
      });
    },
  },
  {
    skill: "Find vertical asymptotes",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b, p] = distinctInts(r, 3, -6, 6);
      const hole = r.next() < 0.5;
      const top = hole ? [1, -a] : [1, -p];
      const bot = polyMul([1, -a], [1, -b]);
      return mcQ(r, {
        prompt: `What are the vertical asymptotes of \\(f(x) = \\frac{${poly(top)}}{${poly(bot)}}\\)?`,
        solution: [
          `Factor the denominator: ${m(`${factor(a)}${factor(b)}`)}. It is 0 at ${m(`x = ${a}`)} and ${m(`x = ${b}`)}.`,
          hole ? `The factor ${m(factor(a))} cancels with the numerator, so ${m(`x = ${a}`)} is a hole. Only ${m(`x = ${b}`)} is a vertical asymptote.` : `The numerator ${m(xMinus(p))} is not 0 at either value, so both are vertical asymptotes.`,
        ],
        correct: hole ? `\\(x = ${b}\\) only` : `\\(x = ${a}\\) and \\(x = ${b}\\)`,
        wrong: [`\\(x = ${a}\\) only`, `\\(x = ${b}\\) only`, `\\(x = ${a}\\) and \\(x = ${b}\\)`, `\\(x = ${hole ? a : p}\\) and \\(x = ${b}\\) and \\(y = 0\\)`],
      });
    },
  },
  {
    skill: "Find a horizontal asymptote",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const topDeg = r.int(1, 3);
      const a = r.nonzero(-8, 8);
      const dd = r.nonzero(-4, 4, [a]);
      const e = r.int(1, 9);
      const top = [a, ...Array.from({ length: topDeg - 1 }, () => r.int(-5, 5)), r.nonzero(-9, 9)];
      const bot = [dd, 0, e];
      const correct = topDeg < 2 ? m("y = 0") : topDeg === 2 ? m(`y = ${frac(a, dd)}`) : "There is no horizontal asymptote";
      return mcQ(r, {
        prompt: `What is the horizontal asymptote of \\(f(x) = \\frac{${poly(top)}}{${poly(bot)}}\\)?`,
        solution: [
          `Compare the degree of the numerator (${topDeg}) with the denominator (2).`,
          topDeg < 2 ? `Smaller on top: the function approaches 0, so ${m("y = 0")}.` : topDeg === 2 ? `Equal degrees: ${m(`y = ${ratio(a, dd)}`)}.` : `Larger on top: the function grows without bound, so there is no horizontal asymptote.`,
        ],
        correct,
        wrong: [m("y = 0"), m(`y = ${frac(a, dd)}`), "There is no horizontal asymptote", m(`y = ${frac(top[top.length - 1], e)}`)],
      });
    },
  },
  {
    skill: "Find a one-sided infinite limit",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(-5, 5);
      const p = r.nonzero(-6, 6, [-a]);
      const side = r.sign();
      return mcQ(r, {
        prompt: `Find \\(\\lim_{x \\to ${a}^${side > 0 ? "+" : "-"}} \\frac{${xMinus(-p)}}{${xMinus(a)}}\\).`,
        solution: [
          `At ${m(`x = ${a}`)} the numerator is ${m(a + p)}, which is ${a + p > 0 ? "positive" : "negative"}.`,
          `For \\(x\\) just ${side > 0 ? "right" : "left"} of ${m(a)}, the denominator ${m(xMinus(a))} is a tiny ${side > 0 ? "positive" : "negative"} number.`,
          `A ${a + p > 0 ? "positive" : "negative"} number over a tiny ${side > 0 ? "positive" : "negative"} number grows without bound in the ${(a + p) * side > 0 ? "positive" : "negative"} direction.`,
        ],
        correct: inf(Math.sign(a + p) * side),
        wrong: [m(INF), m(NEG_INF), m(1), m(0)],
      });
    },
  },
  {
    skill: "Limit at infinity with a square root",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 6);
      const b = r.nonzero(-5, 5, [a]);
      const c = r.int(1, 9);
      const e = r.int(-9, 9);
      return numQ({
        prompt: `Find \\(\\lim_{x \\to \\infty} \\frac{\\sqrt{${a * a}x^2 + ${c}}}{${poly([b, e])}}\\).`,
        solution: [
          `For \\(x > 0\\), ${m(`\\sqrt{${a * a}x^2 + ${c}} = x\\sqrt{${a * a} + \\frac{${c}}{x^2}}`)}.`,
          `Divide top and bottom by \\(x\\): ${m(`\\frac{\\sqrt{${a * a} + \\frac{${c}}{x^2}}}{${b} + \\frac{${e}}{x}} \\to ${ratio(a, b)}`)}.`,
        ],
        answer: fracText(a, b),
      });
    },
  },
  {
    skill: "Limit at infinity with exponentials",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-8, 8);
      const b = r.nonzero(-5, 5, [a]);
      const c = r.nonzero(-9, 9);
      const e = r.int(1, 9);
      if (r.next() < 0.5) {
        return numQ({
          prompt: `Find \\(\\lim_{x \\to \\infty} \\frac{${coef(a, "e^x")} ${c > 0 ? "+" : "-"} ${Math.abs(c)}}{${coef(b, "e^x")} + ${e}}\\).`,
          solution: [
            `Divide top and bottom by ${m("e^x")}: ${m(`\\frac{${a} ${c > 0 ? "+" : "-"} \\frac{${Math.abs(c)}}{e^x}}{${b} + \\frac{${e}}{e^x}}`)}.`,
            `As ${m("x \\to \\infty")}, ${m("e^x \\to \\infty")}, so the small fractions go to 0, leaving ${m(`${ratio(a, b)}`)}.`,
          ],
          answer: fracText(a, b),
        });
      }
      return numQ({
        prompt: `Find \\(\\lim_{x \\to \\infty} \\left(${c} + ${coef(e, "e^{-x}")}\\right)\\).`,
        solution: [
          `${m(`e^{-x} = \\frac{1}{e^x}`)}, and ${m("e^x \\to \\infty")}, so ${m(`${coef(e, "e^{-x}")} \\to 0`)}.`,
          `The limit is ${m(c)}.`,
        ],
        answer: c,
      });
    },
  },
  {
    skill: "Compare rates of growth",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const ranks = [
        r.pick(["500\\ln x", "1000\\ln x", "200\\ln x"]),
        r.pick(["100\\sqrt{x}", "300\\sqrt{x}", "50\\sqrt[3]{x}"]),
        r.pick(["20x^2", "50x^3", "10x^4"]),
        r.pick(["0.01e^x", "0.001 \\cdot 2^x", "0.1 \\cdot 3^x"]),
      ];
      const fastest = r.next() < 0.6;
      return mcQ(r, {
        prompt: `Which function grows ${fastest ? "fastest" : "slowest"} as \\(x \\to \\infty\\)?`,
        solution: [
          `As ${m("x \\to \\infty")}, logarithms grow slowest, then roots and powers, then exponentials fastest. Constant multipliers do not change this order.`,
          `So the ${fastest ? "fastest" : "slowest"} is ${m(fastest ? ranks[3] : ranks[0])}.`,
        ],
        correct: m(fastest ? ranks[3] : ranks[0]),
        wrong: ranks.map((x) => m(x)),
      });
    },
  },
  {
    skill: "Long-run average cost",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const setup = r.pick([150, 200, 250, 300, 400, 500]);
      const per = r.pick([3, 4, 4.5, 5, 6, 7.5, 8, 12]);
      const item = r.pick(["shirts", "mugs", "yearbooks", "hoodies"]);
      return numQ({
        prompt: `A printer charges a ${money(setup)} setup fee plus ${money(per)} for each of the club's ${item}. The average cost per item for \\(n\\) items is \\(A(n) = \\frac{${setup} + ${per}n}{n}\\). Find \\(\\lim_{n \\to \\infty} A(n)\\) in dollars.`,
        solution: [
          `Split the fraction: ${m(`A(n) = \\frac{${setup}}{n} + ${per}`)}.`,
          `As ${m("n \\to \\infty")}, ${m(`\\frac{${setup}}{n} \\to 0`)}, so the average cost approaches ${money(per)}: the setup fee is spread over more and more items.`,
        ],
        answer: per,
        display: money(per),
      });
    },
  },
  {
    skill: "Exponentials versus powers",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 9);
      const kind = r.int(0, 3);
      const exprs = [
        [`\\frac{x^${k}}{e^x}`, m(0)],
        [`\\frac{e^x}{x^${k}}`, m(INF)],
        [`\\frac{\\ln x}{x}`, m(0)],
        [`\\frac{${k}x}{\\ln x}`, m(INF)],
      ] as const;
      const [e, correct] = exprs[kind];
      return mcQ(r, {
        prompt: `Find \\(\\lim_{x \\to \\infty} ${e}\\).`,
        solution: [
          `Exponentials eventually grow faster than any power of \\(x\\), and powers of \\(x\\) grow faster than ${m("\\ln x")}.`,
          `So the faster-growing function decides: ${kind === 0 || kind === 2 ? "the denominator wins and the fraction goes to 0" : "the numerator wins and the fraction grows without bound"}.`,
        ],
        correct,
        wrong: [m(0), m(INF), m(1), m(k)],
      });
    },
  },
  {
    skill: "Find and justify all asymptotes",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const [a, b] = distinctInts(r, 2, -5, 5, [0]); // b = 0 would cancel the x in the numerator and leave no asymptote
      const c = r.nonzero(-4, 4);
      const top = polyMul([c, 0], [1, -a]);
      const bot = polyMul([1, -a], [1, -b]);
      return writtenQ({
        prompt: `Find all vertical and horizontal asymptotes of \\(f(x) = \\frac{${poly(top)}}{${poly(bot)}}\\). Justify each answer with a limit.`,
        model: `\\(f(x) = \\frac{${coef(c, "x")}${factor(a)}}{${factor(a)}${factor(b)}}\\). At \\(x = ${a}\\) the factor cancels, so there is a hole, not an asymptote. For \\(x \\ne ${a}\\), \\(f(x) = \\frac{${coef(c, "x")}}{${xMinus(b)}}\\). At \\(x = ${b}\\) the numerator is \\(${c * b}\\), so \\(\\lim_{x \\to ${b}^-} f(x) = ${c * b > 0 ? NEG_INF : INF}\\) and \\(\\lim_{x \\to ${b}^+} f(x) = ${c * b > 0 ? INF : NEG_INF}\\), so \\(x = ${b}\\) is a vertical asymptote. \\(\\lim_{x \\to \\pm\\infty} f(x) = ${c}\\) (equal degrees), so \\(y = ${c}\\) is a horizontal asymptote.`,
        rubric: "1 pt: vertical asymptote x = " + b + " only, noting the hole at x = " + a + ". 1 pt: horizontal asymptote y = " + c + " justified with a limit at infinity.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];
