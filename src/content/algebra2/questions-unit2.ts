import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { frac, gcd, m, paren, plusMinus } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { evalPoly, fac, fromRoots, lead, poly, polyAdd, polyMul, solutionSet } from "./format";

const P = (cs: number[]) => `(${poly(cs)})`;
const neg = (cs: number[]) => cs.map((c) => -c);
const ints = (xs: number[]) => solutionSet(xs.map((x) => [x, 1] as [number, number]));

/** Synthetic division of a polynomial by (x - c): quotient coefficients and remainder. */
function synth(cs: number[], c: number): { q: number[]; rem: number } {
  const out: number[] = [];
  let acc = 0;
  for (const coef of cs) {
    acc = acc * c + coef;
    out.push(acc);
  }
  const rem = out.pop()!;
  return { q: out, rem };
}

/** Distinct nonzero integers in [-lim, lim] with no two that are opposites. */
function distinctRoots(r: Rng, n: number, lim: number): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const x = r.nonzero(-lim, lim);
    if (!out.includes(x) && !out.includes(-x)) out.push(x);
  }
  return out;
}

/** End behavior described with arrows. */
function ends(left: boolean, right: boolean): string {
  const to = (up: boolean) => (up ? "\\infty" : "-\\infty");
  return `As ${m("x \\to -\\infty")}, ${m(`f(x) \\to ${to(left)}`)}; as ${m("x \\to \\infty")}, ${m(`f(x) \\to ${to(right)}`)}.`;
}
const ALL_ENDS: Array<[boolean, boolean]> = [
  [true, true],
  [false, false],
  [false, true],
  [true, false],
];
function endsQ(r: Rng, prompt: string, a: number, degree: number) {
  const right = a > 0;
  const left = degree % 2 === 0 ? right : !right;
  return mcQ(r, {
    prompt,
    solution: [
      `Only the leading term matters at the ends: degree ${m(degree)} is ${degree % 2 === 0 ? "even, so both ends point the same way" : "odd, so the ends point opposite ways"}.`,
      `The leading coefficient ${m(a)} is ${a > 0 ? "positive, so the right end goes up" : "negative, so the right end goes down"}. ${degree % 2 === 0 ? "The left end matches it." : "The left end does the opposite."}`,
    ],
    correct: ends(left, right),
    wrong: ALL_ENDS.filter(([l, rr]) => l !== left || rr !== right).map(([l, rr]) => ends(l, rr)),
  });
}

/** Substitution shown term by term: substTex([2, 0, -1, 5], -3) -> "2(-3)^3 - 1(-3) + 5". */
function substTex(cs: number[], x: number): string {
  const n = cs.length - 1;
  const parts: string[] = [];
  cs.forEach((c, i) => {
    if (c === 0) return;
    const deg = n - i;
    const body = deg === 0 ? `${Math.abs(c)}` : `${Math.abs(c)}(${x})${deg > 1 ? `^${deg}` : ""}`;
    parts.push(parts.length === 0 ? (c < 0 ? `-${body}` : body) : `${c < 0 ? "-" : "+"} ${body}`);
  });
  return parts.join(" ");
}

/** "x^3: 2 + (-1) = 1; x^2: ..." for adding (sign 1) or subtracting (sign -1) two polynomials. */
function likeTerms(A: number[], B: number[], sign: 1 | -1): string {
  const n = Math.max(A.length, B.length);
  const pa = [...new Array(n - A.length).fill(0), ...A];
  const pb = [...new Array(n - B.length).fill(0), ...B];
  const label = (deg: number) => (deg === 0 ? "constants" : deg === 1 ? "x" : `x^${deg}`);
  return pa
    .map((a, i) => {
      const b = pb[i];
      if (a === 0 && b === 0) return "";
      const deg = n - 1 - i;
      return `${deg === 0 ? label(deg) : m(label(deg))}: ${m(`${a} ${sign > 0 ? "+" : "-"} ${paren(b)} = ${a + sign * b}`)}`;
    })
    .filter(Boolean)
    .join("; ");
}

function randomPoly(r: Rng, degree: number, lim = 9): number[] {
  return [r.nonzero(-lim, lim), ...Array.from({ length: degree }, () => r.int(-lim, lim))];
}

// ───────────── Lesson 5: Polynomial operations and end behavior ─────────────
const l5 = lessonTemplates("a2.l5", "a2-polynomial-operations", [
  {
    skill: "Find the degree of a polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const degs = r.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4);
      const terms = degs.map((d) => poly([r.nonzero(-9, 9), ...new Array(d).fill(0)]));
      const text = terms.reduce((acc, t) => (t.startsWith("-") ? `${acc} - ${t.slice(1)}` : `${acc} + ${t}`));
      return numQ({ solution: [`The degree is the highest exponent on ${m("x")}, wherever that term appears.`, `The exponents are ${m(degs.join(", "))}, so the degree is ${m(Math.max(...degs))}.`],
        prompt: `What is the degree of ${m(text)}?`, answer: Math.max(...degs) });
    },
  },
  {
    skill: "Find the leading coefficient",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const degs = r.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4);
      const top = Math.max(...degs);
      if (degs[0] === top) degs.push(degs.shift()!);
      const coefs = degs.map(() => r.nonzero(-9, 9));
      const terms = degs.map((d, i) => poly([coefs[i], ...new Array(d).fill(0)]));
      const text = terms.reduce((acc, t) => (t.startsWith("-") ? `${acc} - ${t.slice(1)}` : `${acc} + ${t}`));
      return numQ({ solution: [`The leading term has the highest exponent, even if it isn't written first: ${m(terms[degs.indexOf(top)])}.`, `Its coefficient is ${m(coefs[degs.indexOf(top)])}.`],
        prompt: `What is the leading coefficient of ${m(text)}?`, answer: coefs[degs.indexOf(top)] });
    },
  },
  {
    skill: "Add polynomials",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const A = randomPoly(r, 3);
      const B = randomPoly(r, 2);
      B[1] = B[1] || 1;
      B[2] = B[2] || 1;
      const sum = polyAdd(A, B);
      const wrongX = [...sum];
      wrongX[2] = A[2] - B[1];
      return mcQ(r, {
        solution: [`Remove the parentheses and add the coefficients of like terms: ${likeTerms(A, B, 1)}.`, `Result: ${m(poly(sum))}.`],
        prompt: `Simplify ${m(`${P(A)} + ${P(B)}`)}.`,
        correct: m(poly(sum)),
        wrong: [m(poly(polyAdd(A, neg(B)))), m(poly(wrongX)), m(poly(polyAdd(A, [B[0], 0, B[1], B[2]])))],
      });
    },
  },
  {
    skill: "Subtract polynomials",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const A = randomPoly(r, 3);
      const B = [r.nonzero(-9, 9), r.nonzero(-9, 9), r.int(-9, 9), r.nonzero(-9, 9)];
      const onlyFirst = polyAdd(A, [-B[0], B[1], B[2], B[3]]);
      return mcQ(r, {
        solution: [`Subtract every term of the second polynomial (change each of its signs), then combine like terms: ${likeTerms(A, B, -1)}.`, `Result: ${m(poly(polyAdd(A, neg(B))))}.`],
        prompt: `Simplify ${m(`${P(A)} - ${P(B)}`)}.`,
        correct: m(poly(polyAdd(A, neg(B)))),
        wrong: [m(poly(polyAdd(A, B))), m(poly(onlyFirst)), m(poly(polyAdd(B, neg(A))))],
      });
    },
  },
  {
    skill: "Multiply a binomial by a trinomial",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-6, 6);
      const c = r.nonzero(-9, 9);
      return mcQ(r, {
        solution: [`Distribute ${m("x")}: ${m(poly([1, b, c, 0]))}. Distribute ${m(a)}: ${m(poly([a, a * b, a * c]))}.`, `Combine like terms: ${m(poly(polyMul([1, a], [1, b, c])))}.`],
        prompt: `Multiply ${m(`${P([1, a])}${P([1, b, c])}`)}.`,
        correct: m(poly(polyMul([1, a], [1, b, c]))),
        wrong: [m(poly([1, b, c, a])), m(poly(polyMul([1, -a], [1, b, c]))), m(poly([1, a + b, c, a * c]))],
      });
    },
  },
  {
    skill: "Multiply a monomial by a polynomial",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const k = r.nonzero(-6, 6, [1, -1]);
      const j = r.int(1, 3);
      const Q = [r.nonzero(-9, 9), r.nonzero(-9, 9), r.nonzero(-9, 9)];
      const mono = [k, ...new Array(j).fill(0)];
      return mcQ(r, {
        solution: [`Multiply ${m(poly(mono))} by each term: multiply the coefficients and add the exponents.`, `Result: ${m(poly(polyMul(mono, Q)))}.`],
        prompt: `Multiply ${m(`${poly(mono)}${P(Q)}`)}.`,
        correct: m(poly(polyMul(mono, Q))),
        wrong: [
          m(poly(polyMul([k, ...new Array(j - 1).fill(0)], Q))),
          m(poly(polyAdd(polyMul(mono, [Q[0], 0, 0]), [Q[1], Q[2]]))),
          m(poly(polyMul([1, ...new Array(j).fill(0)], Q.map((q, i) => (i === 0 ? q * k : q))))),
        ],
      });
    },
  },
  {
    skill: "Cube a binomial",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-4, 4, [1, -1]);
      return mcQ(r, {
        solution: [`Square first: ${m(`${P([1, a])}^2 = ${poly([1, 2 * a, a * a])}`)}.`, `Multiply by ${m(P([1, a]))} and combine like terms: ${m(poly([1, 3 * a, 3 * a * a, a ** 3]))}.`],
        prompt: `Expand ${m(`${P([1, a])}^3`)}.`,
        correct: m(poly([1, 3 * a, 3 * a * a, a ** 3])),
        wrong: [m(poly([1, 0, 0, a ** 3])), m(poly([1, a, a * a, a ** 3])), m(poly([1, 3 * a, 3 * a, a ** 3]))],
      });
    },
  },
  {
    skill: "Describe end behavior",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const degree = r.int(2, 6);
      const cs = randomPoly(r, degree, 6);
      return endsQ(r, `Which describes the end behavior of ${m(`f(x) = ${poly(cs)}`)}?`, cs[0], degree);
    },
  },
  {
    skill: "Evaluate a polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const cs = randomPoly(r, 3, 6);
      const x = r.nonzero(-3, 3);
      return numQ({ solution: [`Substitute: ${m(`p(${x}) = ${substTex(cs, x)}`)}.`, `Evaluate each term and add: ${m(evalPoly(cs, x))}.`],
        prompt: `Let ${m(`p(x) = ${poly(cs)}`)}. Find ${m(`p(${x})`)}.`, answer: evalPoly(cs, x) });
    },
  },
  {
    skill: "Find one coefficient of a product",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const A = [r.nonzero(-5, 5), r.nonzero(-9, 9)];
      const B = [r.nonzero(-5, 5), r.nonzero(-9, 9), r.nonzero(-9, 9)];
      const prod = polyMul(A, B);
      const which = r.pick([1, 2] as const);
      return numQ({
        solution: [`Only two products give ${m(which === 1 ? "x^2" : "x")}: ${m(`(${A[0]})(${B[which]}) + (${A[1]})(${B[which - 1]})`)}.`, `${m(`${A[0] * B[which]} ${plusMinus(A[1] * B[which - 1])} = ${prod[which]}`)}`],
        prompt: `When ${m(`${P(A)}${P(B)}`)} is written in standard form, what is the coefficient of ${m(which === 1 ? "x^2" : "x")}?`,
        answer: prod[which],
      });
    },
  },
  {
    skill: "Find the volume of a folded box",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const W = r.int(8, 14);
      const L = W + r.int(2, 10);
      const x = r.int(1, Math.floor(W / 2) - 1);
      return numQ({
        solution: [`${m(`V(${x}) = ${x}(${L} - ${2 * x})(${W} - ${2 * x}) = ${x} \\cdot ${L - 2 * x} \\cdot ${W - 2 * x}`)}`, `${m(`= ${x * (L - 2 * x) * (W - 2 * x)}`)} cubic inches.`],
        prompt: `Squares with side ${m("x")} inches are cut from the corners of ${[8, 11, 18].includes(L) ? "an" : "a"} ${L}-inch by ${W}-inch sheet, and the sides are folded up to make an open box with volume ${m(`V(x) = x(${L} - 2x)(${W} - 2x)`)}. Find the volume, in cubic inches, when ${m(`x = ${x}`)}.`,
        answer: x * (L - 2 * x) * (W - 2 * x),
      });
    },
  },
  {
    skill: "Recognize a polynomial",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const notPoly = r.pick(["3x^{-2} + 1", "\\sqrt{x} + 4", "\\frac{5}{x} - x", "2^x + 1", "x^{\\frac{1}{2}} - 3x"]);
      const polys = r.shuffle(["\\frac{x^2}{3} + 1", "\\sqrt{2}x^3 - x", "7", "4x^5 - x^2 + 9", "-x + \\frac{1}{2}", "\\pi x^2"]).slice(0, 3);
      return mcQ(r, {
        solution: [`A polynomial has only whole-number powers of ${m("x")}: no roots or fractional powers of ${m("x")}, no ${m("x")} in a denominator, and no ${m("x")} in an exponent.`, `${m(notPoly)} breaks this rule. Coefficients such as ${m("\\sqrt{2}")}, ${m("\\pi")} or ${m("\\frac{1}{3}")} are allowed.`],
        prompt: "Which expression is NOT a polynomial?",
        correct: m(notPoly),
        wrong: polys.map(m),
      });
    },
  },
  {
    skill: "Explain a subtraction error",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const A = [r.nonzero(-6, 6), r.nonzero(-9, 9), r.nonzero(-9, 9)];
      const B = [r.nonzero(-6, 6), r.nonzero(-9, 9), r.nonzero(-9, 9)];
      const wrong = polyAdd(A, [-B[0], B[1], B[2]]);
      const right = polyAdd(A, neg(B));
      return writtenQ({
        prompt: `Morgan simplified ${m(`${P(A)} - ${P(B)}`)} and got ${m(poly(wrong))}. Explain Morgan's mistake and find the correct answer.`,
        model: `Morgan subtracted only the first term of the second polynomial. The subtraction applies to every term: ${m(`${P(A)} - ${P(B)} = ${poly(A)} ${poly(neg(B)).startsWith("-") ? "- " + poly(neg(B)).slice(1) : "+ " + poly(neg(B))}`)}, which simplifies to ${m(poly(right))}.`,
        rubric: "1 point: explains that every term of the second polynomial must be subtracted. 1 point: correct answer.",
      });
    },
  },
]);

// ───────────── Lesson 6: Polynomial division ─────────────
const l6 = lessonTemplates("a2.l6", "a2-polynomial-division", [
  {
    skill: "Use the remainder theorem",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const cs = randomPoly(r, 3, 6);
      cs[0] = Math.abs(cs[0]);
      const c = r.int(1, 4);
      return numQ({
        solution: [`By the remainder theorem, the remainder is ${m(`p(${c})`)}, so there's no need to divide.`, `${m(`p(${c}) = ${substTex(cs, c)} = ${evalPoly(cs, c)}`)}`],
        prompt: `What is the remainder when ${m(poly(cs))} is divided by ${m(fac(c))}?`,
        answer: evalPoly(cs, c),
      });
    },
  },
  {
    skill: "Divide using synthetic division",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const s = r.nonzero(-5, 5);
      const Q = [1, r.nonzero(-7, 7), r.nonzero(-9, 9)];
      const p = polyMul(Q, [1, -s]);
      return mcQ(r, {
        solution: [`Synthetic division by ${m(s)}, using 0 for any missing term: coefficients ${m(p.join(", "))}.`, `Bring down, multiply by ${m(s)}, add. The bottom row is ${m([...synth(p, s).q, synth(p, s).rem].join(", "))}, so the remainder is 0.`, `Quotient: ${m(poly(synth(p, s).q))}.`],
        prompt: `Divide ${m(poly(p))} by ${m(fac(s))}.`,
        correct: m(poly(Q)),
        wrong: [m(poly(synth(p, -s).q)), m(poly([1, Q[1], -Q[2]])), m(poly([1, -Q[1], Q[2]])), m(poly([1, Q[1], Q[2], 0]))],
      });
    },
  },
  {
    skill: "Find a remainder with missing terms",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const cs = [1, 0, r.nonzero(-6, 6), 0, r.nonzero(-9, 9)];
      if (r.next() < 0.5) cs[3] = r.nonzero(-5, 5);
      const c = r.nonzero(-3, 3);
      return numQ({
        solution: [`By the remainder theorem, the remainder is ${m(`p(${c})`)}.`, `${m(`p(${c}) = ${substTex(cs, c)} = ${evalPoly(cs, c)}`)}`],
        prompt: `Find the remainder when ${m(poly(cs))} is divided by ${m(fac(c))}.`,
        answer: evalPoly(cs, c),
      });
    },
  },
  {
    skill: "Divide a quadratic by a linear factor",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const s = r.nonzero(-9, 9);
      const t = r.nonzero(-9, 9, [s, -s]);
      return mcQ(r, {
        solution: [`Factor: ${m(`${poly(fromRoots([s, t]))} = ${fac(s)}${fac(t)}`)}.`, `Dividing by ${m(fac(s))} leaves ${m(poly([1, -t]))}.`],
        prompt: `Divide ${m(poly(fromRoots([s, t])))} by ${m(fac(s))}.`,
        correct: m(poly([1, -t])),
        wrong: [m(poly([1, t])), m(poly([1, -s])), m(poly([1, s]))],
      });
    },
  },
  {
    skill: "Identify a factor using the factor theorem",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const roots = distinctRoots(r, 3, 6);
      return mcQ(r, {
        solution: [`By the factor theorem, ${m("(x - c)")} is a factor exactly when ${m("p(c) = 0")}.`, `${m(`p(${roots[0]}) = ${substTex(fromRoots(roots), roots[0])} = 0`)}, so ${m(fac(roots[0]))} is a factor. The other choices give nonzero values.`],
        prompt: `Which of these is a factor of ${m(`p(x) = ${poly(fromRoots(roots))}`)}?`,
        correct: m(fac(roots[0])),
        wrong: roots.map((x) => m(fac(-x))),
      });
    },
  },
  {
    skill: "Find k so that a binomial is a factor",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      for (;;) {
        const k = r.nonzero(-6, 6);
        const c = r.nonzero(-3, 3);
        const b = r.int(-8, 8);
        const d = -(c ** 3 + k * c * c + b * c);
        if (d === 0) continue;
        const t = poly([b, d]);
        const tail = t.startsWith("-") ? ` - ${t.slice(1)}` : ` + ${t}`;
        return numQ({
          solution: [`By the factor theorem, ${m(`p(${c}) = 0`)}: ${m(`(${c})^3 + k(${c})^2 ${plusMinus(b)}(${c}) ${plusMinus(d)} = 0`)}.`, `${m(`${c ** 3} + ${c * c === 1 ? "" : c * c}k ${plusMinus(b * c)} ${plusMinus(d)} = 0`)}, ${c * c === 1 ? `so ${m(`k = ${k}`)}` : `so ${m(`${c * c}k = ${k * c * c}`)} and ${m(`k = ${k}`)}`}.`],
        prompt: `For what value of ${m("k")} is ${m(fac(c))} a factor of ${m(`x^3 + kx^2${tail}`)}?`,
          answer: k,
        });
      }
    },
  },
  {
    skill: "Factor completely given one factor",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const [a, b, c] = distinctRoots(r, 3, 6);
      const show = (xs: number[]) => m(xs.map((x) => fac(x)).join(""));
      return mcQ(r, {
        solution: [`Divide by ${m(fac(a))} (synthetic division by ${m(a)}): the quotient is ${m(poly(fromRoots([b, c])))}.`, `Factor the quadratic: ${m(`${fac(b)}${fac(c)}`)}. So the polynomial is ${m(`${fac(a)}${fac(b)}${fac(c)}`)}.`],
        prompt: `Factor ${m(poly(fromRoots([a, b, c])))} completely. One factor is ${m(fac(a))}.`,
        correct: show([a, b, c]),
        wrong: [show([a, -b, -c]), show([a, -b, c]), show([a, b, -c])],
      });
    },
  },
  {
    skill: "Find the quotient's constant term",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const cs = randomPoly(r, 3, 7);
      const c = r.nonzero(-4, 4);
      const { q } = synth(cs, c);
      return numQ({
        solution: [`Coefficients: ${m(cs.join(", "))}. Bring down the first, then multiply by ${m(c)} and add, column by column.`, `Bottom row: ${m([...q, synth(cs, c).rem].join(", "))}. The quotient is ${m(poly(q))}, so its constant term is ${m(q[q.length - 1])}.`],
        prompt: `Use synthetic division to divide ${m(poly(cs))} by ${m(fac(c))}. What is the constant term of the quotient?`,
        answer: q[q.length - 1],
      });
    },
  },
  {
    skill: "Interpret p(c) = 0",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-9, 9);
      return mcQ(r, {
        solution: [`Factor theorem: ${m(`p(${c}) = 0`)} exactly when ${m(fac(c))} is a factor.`, `The remainder when dividing by ${m(fac(c))} is ${m(`p(${c})`)}, which is 0, not ${m(c)}.`],
        prompt: `A polynomial ${m("p(x)")} has ${m(`p(${c}) = 0`)}. Which statement must be true?`,
        correct: `${m(fac(c))} is a factor of ${m("p(x)")}.`,
        wrong: [
          `${m(fac(-c))} is a factor of ${m("p(x)")}.`,
          `${m(`p(0) = ${c}`)}`,
          `The remainder when ${m("p(x)")} is divided by ${m(fac(c))} is ${m(c)}.`,
        ],
      });
    },
  },
  {
    skill: "Find a remainder when dividing by x + c",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const cs = randomPoly(r, 3, 5);
      const c = -r.int(1, 4);
      return numQ({
        solution: [`By the remainder theorem, the remainder is ${m(`p(${c})`)}, so there's no need to divide.`, `${m(`p(${c}) = ${substTex(cs, c)} = ${evalPoly(cs, c)}`)}`],
        prompt: `What is the remainder when ${m(poly(cs))} is divided by ${m(fac(c))}?`,
        answer: evalPoly(cs, c),
      });
    },
  },
  {
    skill: "Divide when a term is missing",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const s = r.nonzero(-5, 5);
      const c = r.nonzero(-9, 9, [s * s]);
      const p = polyMul([1, -s], [1, s, c]); // x^2 coefficient is 0
      return mcQ(r, {
        solution: [`Synthetic division by ${m(s)}, using 0 for any missing term: coefficients ${m(p.join(", "))}.`, `Bring down, multiply by ${m(s)}, add. The bottom row is ${m([...synth(p, s).q, synth(p, s).rem].join(", "))}, so the remainder is 0.`, `Quotient: ${m(poly(synth(p, s).q))}.`],
        prompt: `Divide ${m(poly(p))} by ${m(fac(s))}.`,
        correct: m(poly([1, s, c])),
        wrong: [m(poly([1, -s, c])), m(poly([1, c - s * s, -s * c])), m(poly([1, s, -c])), m(poly([1, -s, -c]))],
      });
    },
  },
  {
    skill: "Connect remainders and function values",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-9, 9);
      const rem = r.nonzero(-20, 20);
      return numQ({
        solution: [`Division means ${m(`p(x) = ${fac(c)}q(x) ${plusMinus(rem)}`)}.`, `At ${m(`x = ${c}`)} the first term is 0, so ${m(`p(${c}) = ${rem}`)}.`],
        prompt: `When ${m("p(x)")} is divided by ${m(fac(c))}, the quotient is ${m("q(x)")} and the remainder is ${m(rem)}. What is ${m(`p(${c})`)}?`,
        answer: rem,
      });
    },
  },
  {
    skill: "Show a factor and factor completely",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const [a, b, c] = distinctRoots(r, 3, 5);
      const cs = fromRoots([a, b, c]);
      const { q } = synth(cs, a);
      return writtenQ({
        prompt: `Show that ${m(fac(a))} is a factor of ${m(`p(x) = ${poly(cs)}`)}. Then factor ${m("p(x)")} completely and list its zeros.`,
        model: `${m(`p(${a}) = 0`)}, so by the factor theorem ${m(fac(a))} is a factor. Dividing gives ${m(`p(x) = ${fac(a)}${P(q)} = ${fac(a)}${fac(b)}${fac(c)}`)}. Zeros: ${m(`${[a, b, c].sort((x, y) => x - y).join(", ")}`)}.`,
        rubric: "1 point: shows p(a) = 0 or a zero remainder. 1 point: correct complete factorization and zeros.",
      });
    },
  },
]);

// ───────────── Lesson 7: Zeros and multiplicity ─────────────
const l7 = lessonTemplates("a2.l7", "a2-polynomial-zeros", [
  {
    skill: "Find the zeros of a factored polynomial",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [p, q, s] = distinctRoots(r, 3, 8);
      const a = r.nonzero(-3, 3);
      return mcQ(r, {
        solution: [`Set each factor equal to zero: ${m(`x = ${p}`)}, ${m(`x = ${q}`)}, ${m(`x = ${s}`)}.`, `The leading coefficient doesn't change the zeros.`],
        prompt: `What are the zeros of ${m(`f(x) = ${lead(a)}${fac(p)}${fac(q)}${fac(s)}`)}?`,
        correct: m(ints([p, q, s])),
        wrong: [m(ints([-p, -q, -s])), m(ints([p, -q, s])), m(ints([-p, q, -s]))],
      });
    },
  },
  {
    skill: "Find the multiplicity of a zero",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const roots = distinctRoots(r, 3, 7);
      const mults = r.shuffle([1, 2, 3]);
      const pick = r.int(0, 2);
      return numQ({
        solution: [`The multiplicity is how many times the factor appears, which is its exponent.`, `${m(fac(roots[pick]))} appears ${m(mults[pick])} time${mults[pick] === 1 ? "" : "s"}, so the multiplicity is ${m(mults[pick])}.`],
        prompt: `What is the multiplicity of the zero ${m(`x = ${roots[pick]}`)} of ${m(`f(x) = ${roots.map((x, i) => fac(x, mults[i])).join("")}`)}?`,
        answer: mults[pick],
      });
    },
  },
  {
    skill: "Find the degree of a factored polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const roots = distinctRoots(r, 3, 7);
      const mults = roots.map(() => r.int(1, 4));
      const j = r.int(0, 3);
      const head = j === 0 ? "" : j === 1 ? "x" : `x^${j}`;
      return numQ({
        solution: [`Add the exponents of all the ${m("x")} factors: ${m(`${[j, ...mults].filter((e) => e > 0).join(" + ")} = ${j + mults.reduce((t, e) => t + e, 0)}`)}.`],
        prompt: `What is the degree of ${m(`f(x) = ${head}${roots.map((x, i) => fac(x, mults[i])).join("")}`)}?`,
        answer: j + mults.reduce((s, x) => s + x, 0),
      });
    },
  },
  {
    skill: "Identify where a graph touches the x-axis",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [p, q, s] = distinctRoots(r, 3, 7);
      const oddPow = r.pick([1, 3]);
      return mcQ(r, {
        solution: [`At a zero of even multiplicity the graph touches the axis and turns. At odd multiplicity it crosses.`, `Only ${m(fac(p, 2))} has an even exponent, so the graph touches at ${m(`x = ${p}`)}.`],
        prompt: `At which ${m("x")}-value does the graph of ${m(`y = ${r.shuffle([fac(p, 2), fac(q), fac(s, oddPow)]).join("")}`)} touch the ${m("x")}-axis and turn around, without crossing?`,
        correct: m(`x = ${p}`),
        wrong: [m(`x = ${q}`), m(`x = ${s}`), m(`x = ${-p}`)],
      });
    },
  },
  {
    skill: "Find the y-intercept of a factored polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const roots = distinctRoots(r, 3, 5);
      const mults = roots.map(() => r.int(1, 2));
      return numQ({
        solution: [`Substitute ${m("x = 0")}: ${m(`${a}${roots.map((x, i) => `(${-x})${mults[i] > 1 ? `^${mults[i]}` : ""}`).join("")}`)}.`, `Multiply: ${m(roots.reduce((acc, x, i) => acc * (-x) ** mults[i], a))}.`],
        prompt: `What is the ${m("y")}-intercept of the graph of ${m(`f(x) = ${lead(a)}${roots.map((x, i) => fac(x, mults[i])).join("")}`)}?`,
        answer: roots.reduce((acc, x, i) => acc * (-x) ** mults[i], a),
      });
    },
  },
  {
    skill: "Write a polynomial from its zeros",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [p, q, s] = distinctRoots(r, 3, 7);
      const a = r.nonzero(-4, 4);
      const show = (xs: number[], aa: number) => m(`f(x) = ${lead(aa)}${xs.map((x) => fac(x)).join("")}`);
      return mcQ(r, {
        solution: [`A zero at ${m("c")} comes from the factor ${m("(x - c)")}: ${m(`${fac(p)}${fac(q)}${fac(s)}`)}.`, `Multiply by the leading coefficient ${m(a)}.`],
        prompt: `Which function has zeros ${m(p)}, ${m(q)} and ${m(s)} and a leading coefficient of ${m(a)}?`,
        correct: show([p, q, s], a),
        wrong: [show([-p, -q, -s], a), show([p, q, s], -a), show([-p, -q, -s], -a)],
      });
    },
  },
  {
    skill: "Find the leading coefficient from a point",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const roots = distinctRoots(r, 3, 4);
      const a = r.nonzero(-3, 3);
      let x0 = r.int(-5, 5);
      while (roots.includes(x0)) x0++;
      const y0 = a * roots.reduce((acc, x) => acc * (x0 - x), 1);
      return numQ({
        solution: [`Substitute the point: ${m(`${y0} = a${roots.map((x) => `(${x0} - ${paren(x)})`).join("")} = ${roots.reduce((acc, x) => acc * (x0 - x), 1)}a`)}.`, `Divide: ${m(`a = ${a}`)}.`],
        prompt: `A cubic function has zeros ${m(roots.join(", "))} and passes through ${m(`(${x0}, ${y0})`)}. Its equation is ${m("f(x) = a(x - r_1)(x - r_2)(x - r_3)")}. What is ${m("a")}?`,
        answer: a,
      });
    },
  },
  {
    skill: "Describe end behavior from factored form",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const roots = distinctRoots(r, 3, 6);
      const mults = roots.map(() => r.int(1, 3));
      const degree = mults.reduce((s, x) => s + x, 0);
      return endsQ(r, `Which describes the end behavior of ${m(`f(x) = ${lead(a)}${roots.map((x, i) => fac(x, mults[i])).join("")}`)}?`, a, degree);
    },
  },
  {
    skill: "Count the x-intercepts",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const roots = distinctRoots(r, r.int(1, 3), 7);
      const mults = roots.map(() => r.int(1, 3));
      const k = r.int(1, 9);
      const parts = r.shuffle([...roots.map((x, i) => fac(x, mults[i])), `(x^2 + ${k})`]);
      return numQ({
        solution: [`Each real zero gives one ${m("x")}-intercept, no matter its multiplicity: ${m(roots.join(", "))}.`, `${m(`x^2 + ${k}`)} is always positive, so it adds no ${m("x")}-intercepts. Total: ${m(roots.length)}.`],
        prompt: `How many ${m("x")}-intercepts does the graph of ${m(`f(x) = ${parts.join("")}`)} have?`,
        answer: roots.length,
      });
    },
  },
  {
    skill: "Find the maximum number of turning points",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const degree = r.int(3, 7);
      return numQ({
        solution: [`A polynomial of degree ${m("n")} has at most ${m("n - 1")} turning points. Here ${m(`n = ${degree}`)}, so at most ${m(degree - 1)}.`],
        prompt: `What is the greatest number of turning points the graph of ${m(`f(x) = ${poly(randomPoly(r, degree, 8))}`)} can have?`,
        answer: degree - 1,
      });
    },
  },
  {
    skill: "Evaluate a factored polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const roots = distinctRoots(r, 3, 5);
      const a = r.nonzero(-2, 2);
      const x = r.int(-4, 4);
      return numQ({
        solution: [`${m(`f(${x}) = ${a}${roots.map((v) => `(${x} - ${paren(v)})`).join("")} = ${a}${roots.map((v) => `(${x - v})`).join("")}`)}`, `Multiply: ${m(a * roots.reduce((acc, v) => acc * (x - v), 1))}.`],
        prompt: `Let ${m(`f(x) = ${lead(a)}${roots.map((v) => fac(v)).join("")}`)}. Find ${m(`f(${x})`)}.`,
        answer: a * roots.reduce((acc, v) => acc * (x - v), 1),
      });
    },
  },
  {
    skill: "Find zeros when a factor has a coefficient",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const b = r.pick([2, 3, 4, 5]);
      let c = r.nonzero(-7, 7);
      while (gcd(b, c) !== 1) c = r.nonzero(-7, 7);
      const s = r.nonzero(-6, 6);
      const set = (xs: Array<[number, number]>) => m(solutionSet(xs));
      return mcQ(r, {
        solution: [`${m(`${poly([b, -c])} = 0`)} gives ${m(`${b}x = ${c}`)}, so ${m(`x = ${frac(c, b)}`)}.`, `${m(`${poly([1, -s])} = 0`)} gives ${m(`x = ${s}`)}.`],
        prompt: `What are the zeros of ${m(`f(x) = ${P([b, -c])}${fac(s)}`)}?`,
        correct: set([
          [c, b],
          [s, 1],
        ]),
        wrong: [
          set([
            [c, 1],
            [s, 1],
          ]),
          set([
            [-c, b],
            [-s, 1],
          ]),
          set([
            [b, c],
            [s, 1],
          ]),
          set([
            [c, b],
            [-s, 1],
          ]),
        ],
      });
    },
  },
  {
    skill: "Sketch a polynomial from its features",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const [p, q] = distinctRoots(r, 2, 5);
      const a = r.pick([1, -1]);
      const f = `${lead(a)}${fac(p, 2)}${fac(q)}`;
      const yInt = a * p * p * -q;
      return writtenQ({
        prompt: `Describe the graph of ${m(`f(x) = ${f}`)}: give its zeros and what happens at each, its ${m("y")}-intercept, and its end behavior. Then sketch it.`,
        model: `Zeros: ${m(p)} (multiplicity 2, the graph touches and turns) and ${m(q)} (multiplicity 1, the graph crosses). ${m("y")}-intercept: ${m(`f(0) = ${yInt}`)}. Degree 3 with leading coefficient ${m(a)}: ${ends(a < 0, a > 0)}`,
        rubric: "1 point: zeros with correct touch/cross behavior. 1 point: correct y-intercept and end behavior, consistent sketch.",
      });
    },
  },
]);

// ───────────── Lesson 8: Solving polynomial equations ─────────────
const l8 = lessonTemplates("a2.l8", "a2-polynomial-equations", [
  {
    skill: "Solve by factoring out x",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 9);
      return mcQ(r, {
        solution: [`Move everything to one side and factor. Don't divide by ${m("x")}, or you lose ${m("x = 0")}: ${m(`x^3 - ${k * k}x = x(x^2 - ${k * k}) = x${fac(k)}${fac(-k)}`)}.`, `Set each factor to zero: ${m(`x = 0, ${k}, ${-k}`)}.`],
        prompt: `Solve ${m(`x^3 = ${k * k}x`)}.`,
        correct: m(ints([0, k, -k])),
        wrong: [m(ints([k, -k])), m(ints([0, k])), m(ints([0, k * k, -k * k]))],
      });
    },
  },
  {
    skill: "Solve by factoring out a greatest common factor",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(2, 5);
      const b = r.nonzero(-12, 12, [a, -a]);
      return mcQ(r, {
        solution: [`Factor out ${m("x^2")}: ${m(`x^2(${poly([a, b])}) = 0`)}.`, `${m("x^2 = 0")} gives ${m("x = 0")}, and ${m(`${poly([a, b])} = 0`)} gives ${m(`x = ${frac(-b, a)}`)}.`],
        prompt: `Solve ${m(`${poly([a, b, 0, 0])} = 0`)}.`,
        correct: m(
          solutionSet([
            [0, 1],
            [-b, a],
          ]),
        ),
        wrong: [
          m(
            solutionSet([
              [0, 1],
              [b, a],
            ]),
          ),
          m(solutionSet([[-b, a]])),
          m(
            solutionSet([
              [0, 1],
              [-a, b],
            ]),
          ),
        ],
      });
    },
  },
  {
    skill: "Factor by grouping",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-7, 7);
      const d = r.nonzero(-9, 9, [c * c, -c * c]);
      return mcQ(r, {
        solution: [`Group the first two and last two terms: ${m(`(${poly([1, c, 0, 0])}) + (${poly([d, c * d])})`)}.`, `Factor each group: ${m(`x^2${fac(-c)} ${plusMinus(d)}${fac(-c)} = ${P([1, 0, d])}${fac(-c)}`)}.`],
        prompt: `Factor ${m(poly([1, c, d, c * d]))} by grouping.`,
        correct: m(`${P([1, 0, d])}${fac(-c)}`),
        wrong: [m(`${P([1, 0, -d])}${fac(-c)}`), m(`${P([1, 0, d])}${fac(c)}`), m(`${P([1, 0, -d])}${fac(c)}`)],
      });
    },
  },
  {
    skill: "Solve a cubic by grouping",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const k = r.int(1, 7);
      const c = r.nonzero(-8, 8, [k, -k]);
      return numQ({
        solution: [`Group: ${m(`x^2${fac(-c)} - ${k * k}${fac(-c)} = ${P([1, 0, -k * k])}${fac(-c)}`)}.`, `${m(`${fac(k)}${fac(-k)}${fac(-c)} = 0`)}, so ${m(`x = ${k}, ${-k}, ${-c}`)}. The largest is ${m(Math.max(k, -c))}.`],
        prompt: `Solve ${m(`${poly([1, c, -k * k, -c * k * k])} = 0`)}. Enter the largest solution.`,
        answer: Math.max(k, -c),
      });
    },
  },
  {
    skill: "Solve an equation in quadratic form",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const p = r.int(1, 6);
      const q = r.int(1, 6);
      const qq = q === p ? p + 1 : q;
      return numQ({
        solution: [`Let ${m("u = x^2")}: ${m(`u^2 - ${p * p + qq * qq}u + ${p * p * qq * qq} = (u - ${p * p})(u - ${qq * qq}) = 0`)}.`, `${m(`x^2 = ${p * p}`)} or ${m(`x^2 = ${qq * qq}`)}, so ${m(`x = \\pm ${p}`)} or ${m(`x = \\pm ${qq}`)}. The largest is ${m(Math.max(p, qq))}.`],
        prompt: `Solve ${m(`${poly([1, 0, -(p * p + qq * qq), 0, p * p * qq * qq])} = 0`)}. Enter the largest solution.`,
        answer: Math.max(p, qq),
      });
    },
  },
  {
    skill: "Factor a difference of cubes",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const b = r.pick([1, 1, 2, 3]);
      let k = r.int(1, 5);
      while (gcd(b, k) !== 1) k = r.int(1, 5); // no common factor left over
      return mcQ(r, {
        solution: [`Write it as a difference of cubes: ${m(`(${poly([b, 0])})^3 - ${k}^3`)}. Use ${m("a^3 - b^3 = (a - b)(a^2 + ab + b^2)")}.`, `With ${m(`a = ${poly([b, 0])}`)} and ${m(`b = ${k}`)}: ${m(`${P([b, -k])}${P([b * b, b * k, k * k])}`)}.`],
        prompt: `Factor ${m(poly([b ** 3, 0, 0, -(k ** 3)]))}.`,
        correct: m(`${P([b, -k])}${P([b * b, b * k, k * k])}`),
        wrong: [m(`${P([b, -k])}${P([b * b, -b * k, k * k])}`), m(`${P([b, k])}${P([b * b, -b * k, k * k])}`), m(`${P([b, -k])}${P([b * b, 0, k * k])}`)],
      });
    },
  },
  {
    skill: "Factor a sum of cubes",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const b = r.pick([1, 1, 2, 3]);
      let k = r.int(1, 5);
      while (gcd(b, k) !== 1) k = r.int(1, 5); // no common factor left over
      return mcQ(r, {
        solution: [`Write it as a sum of cubes: ${m(`(${poly([b, 0])})^3 + ${k}^3`)}. Use ${m("a^3 + b^3 = (a + b)(a^2 - ab + b^2)")}.`, `With ${m(`a = ${poly([b, 0])}`)} and ${m(`b = ${k}`)}: ${m(`${P([b, k])}${P([b * b, -b * k, k * k])}`)}.`],
        prompt: `Factor ${m(poly([b ** 3, 0, 0, k ** 3]))}.`,
        correct: m(`${P([b, k])}${P([b * b, -b * k, k * k])}`),
        wrong: [m(`${P([b, k])}${P([b * b, b * k, k * k])}`), m(`${P([b, -k])}${P([b * b, b * k, k * k])}`), m(`${P([b, k])}${P([b * b, 0, k * k])}`)],
      });
    },
  },
  {
    skill: "Solve a cubic equation with a cube root",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const x = r.nonzero(-5, 5);
      const a = r.int(1, 4);
      const c = r.int(-20, 20);
      const lhs = c === 0 ? poly([a, 0, 0, 0]) : poly([a, 0, 0, c]);
      return numQ({
        solution: [...(c !== 0 ? [`Undo the constant: ${m(`${lead(a)}x^3 = ${a * x ** 3}`)}.`] : []), ...(a > 1 ? [`Divide by ${m(a)}: ${m(`x^3 = ${x ** 3}`)}.`] : []), `Take the cube root: ${m(`x = \\sqrt[3]{${x ** 3}} = ${x}`)}.`],
        prompt: `Solve ${m(`${lhs} = ${a * x ** 3 + c}`)}. Enter the real solution.`,
        answer: x,
      });
    },
  },
  {
    skill: "Solve a volume problem",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const s = r.int(2, 8);
      const d = r.int(1, 6);
      return numQ({
        solution: [`Volume is base area times height: ${m(`x^2(x + ${d}) = ${s * s * (s + d)}`)}.`, `Try whole numbers: ${m(`${s}^2(${s} + ${d}) = ${s * s} \\cdot ${s + d} = ${s * s * (s + d)}`)}. The volume grows as ${m("x")} grows, so ${m(`x = ${s}`)} is the only positive solution.`],
        prompt: `A box has a square base with side ${m("x")} centimeters and a height ${d} centimeters greater than the side of the base. Its volume is ${s * s * (s + d)} cubic centimeters. Find ${m("x")}.`,
        answer: s,
      });
    },
  },
  {
    skill: "Find real and imaginary solutions",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      let p = r.int(1, 6);
      let q = r.int(1, 6);
      if (p === 1 && q === 1) p = q = 2;
      const ii = (n: number) => (n === 1 ? "i" : `${n}i`);
      // Every distractor must be a different solution set from the answer, not just a different string.
      const wrong =
        p === q
          ? [m(`x = \\pm ${p}`), m(`x = \\pm ${ii(q)}`), m(`x = \\pm ${p * p}, \\pm ${ii(q * q)}`)]
          : [m(`x = \\pm ${p}, \\pm ${q}`), m(`x = \\pm ${p}`), m(`x = \\pm ${ii(p)}, \\pm ${q}`), m(`x = \\pm ${ii(q)}`)];
      return mcQ(r, {
        solution: [`Let ${m("u = x^2")}: ${m(`(u - ${p * p})(u + ${q * q}) = 0`)}.`, `${m(`x^2 = ${p * p}`)} gives ${m(`x = \\pm ${p}`)}. ${m(`x^2 = -${q * q}`)} gives ${m(`x = \\pm ${ii(q)}`)}.`],
        prompt: `Solve ${m(`${poly([1, 0, q * q - p * p, 0, -p * p * q * q])} = 0`)}, including any imaginary solutions.`,
        correct: m(`x = \\pm ${p}, \\pm ${ii(q)}`),
        wrong,
      });
    },
  },
  {
    skill: "Factor a difference of fourth powers completely",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const k = r.int(1, 5);
      return mcQ(r, {
        solution: [`Difference of squares: ${m(`(x^2 - ${k * k})(x^2 + ${k * k})`)}.`, `Factor again: ${m(`x^2 - ${k * k} = ${fac(k)}${fac(-k)}`)}. ${m(`x^2 + ${k * k}`)} has no real factors.`],
        prompt: `Factor ${m(poly([1, 0, 0, 0, -(k ** 4)]))} completely.`,
        correct: m(`${fac(k)}${fac(-k)}${P([1, 0, k * k])}`),
        wrong: [m(`${fac(k, 2)}${fac(-k, 2)}`), m(`${fac(k)}${fac(-k)}${P([1, 0, -k * k])}`), m(`${P([1, 0, k * k])}^2`)],
      });
    },
  },
  {
    skill: "Factor out a GCF, then factor the trinomial",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.pick([2, 3, 4, -2]);
      const p = r.nonzero(-7, 7);
      const q = r.nonzero(-7, 7, [p, -p]);
      const cs = polyMul([a, 0], fromRoots([p, q]));
      return mcQ(r, {
        solution: [`Factor out the GCF ${m(`${a}x`)}: ${m(`${a}x(${poly(fromRoots([p, q]))})`)}.`, `Factor the trinomial: ${m(`${a}x${fac(p)}${fac(q)}`)}.`],
        prompt: `Factor ${m(poly(cs))} completely.`,
        correct: m(`${a}x${fac(p)}${fac(q)}`),
        wrong: [m(`${a}x${fac(-p)}${fac(-q)}`), m(`x${fac(p)}${fac(q)}`), m(`${a}${fac(p)}${fac(q)}`)],
      });
    },
  },
  {
    skill: "Explain why dividing by x loses a solution",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(1, 4);
      const k = r.int(2, 7);
      return writtenQ({
        prompt: `To solve ${m(`${poly([a, 0, 0, 0])} = ${a * k * k}x`)}, Casey divided both sides by ${m(`${lead(a)}x`)} and got ${m(`x = \\pm ${k}`)}. Is Casey's work complete? Explain, and give all the solutions.`,
        model: `No. Dividing by ${m("x")} assumes ${m("x \\ne 0")}, so it loses the solution ${m("x = 0")}. Instead: ${m(`${poly([a, 0, -a * k * k, 0])} = 0`)}, so ${m(`${lead(a)}x${fac(k)}${fac(-k)} = 0`)} and ${m(`x = 0, ${k}, ${-k}`)}.`,
        rubric: "1 point: explains that dividing by x loses x = 0. 1 point: all three solutions found by factoring.",
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
