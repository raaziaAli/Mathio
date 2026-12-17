import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { frac, fracText, lin, m, paren, plusMinus } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { asc, bin, distinct, evalPoly, fac, facPow, fromRoots, iv, ivm, lead, pm, poly, pt, subst, synth } from "./helpers";

/** End behavior in limit notation. */
function endBehavior(upLeft: boolean, upRight: boolean): string {
  const inf = (up: boolean) => (up ? "\\infty" : "-\\infty");
  return `As ${m("x \\to -\\infty")}, ${m(`f(x) \\to ${inf(upLeft)}`)}; as ${m("x \\to \\infty")}, ${m(`f(x) \\to ${inf(upRight)}`)}.`;
}

const allBehaviors = [endBehavior(true, true), endBehavior(false, false), endBehavior(false, true), endBehavior(true, false)];

/** End behavior of a polynomial with leading coefficient a and degree n. */
function behaviorOf(a: number, n: number): string {
  const upRight = a > 0;
  const upLeft = n % 2 === 0 ? upRight : !upRight;
  return endBehavior(upLeft, upRight);
}

/** Nonzero integers with distinct absolute values, so negating a zero never gives another zero. */
function distinctAbs(r: Rng, n: number, min: number, max: number): number[] {
  return distinct(r, n, min, max).map((v) => v * r.sign());
}

const zeroSet = (zs: number[]) => m(`x = ${asc(zs).join(", ")}`);

/** a·(x - r1)^m1 (x - r2)^m2 ... as LaTeX. */
function factored(a: number, roots: Array<[number, number]>): string {
  return `${lead(a)}${roots.map(([r, k]) => facPow(r, k)).join("")}`;
}

// ───────────── Lesson 5: Polynomial graphs ─────────────
const l5 = lessonTemplates("pc.l5", "pc-polynomial-graphs", [
  {
    skill: "End behavior from the leading term",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const n = r.int(2, 7);
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-9, 9);
      const c = r.nonzero(-9, 9);
      const lower = r.int(1, n - 1);
      // Write the leading term second so students must look for the highest power.
      const f = `${lead(b)}${lower === 1 ? "x" : `x^{${lower}}`} ${a > 0 ? "+" : "-"} ${Math.abs(a) === 1 ? "" : Math.abs(a)}x^{${n}} ${plusMinus(c)}`;
      return mcQ(r, {
        prompt: `Describe the end behavior of ${m(`f(x) = ${f}`)}.`,
        solution: [`The leading term has the highest power: ${m(`${lead(a)}x^{${n}}`)}. It controls the graph when ${m("|x|")} is large.`, `Degree ${m(n)} is ${n % 2 === 0 ? "even, so both ends go the same way" : "odd, so the ends go opposite ways"}. The leading coefficient ${m(a)} is ${a > 0 ? "positive, so the right end goes up" : "negative, so the right end goes down"}.`, behaviorOf(a, n)],
        correct: behaviorOf(a, n),
        wrong: allBehaviors,
      });
    },
  },
  {
    skill: "Leading coefficient of a factored polynomial",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-4, 4);
      const b = r.int(2, 5);
      const c = r.nonzero(-7, 7);
      const z = r.nonzero(-6, 6);
      const k = r.int(2, 3);
      return numQ({
        prompt: `What is the leading coefficient of ${m(`f(x) = ${lead(a)}(${lin(b, c)})${facPow(z, k)}`)}?`,
        solution: [`Multiply the leading terms of the factors: ${m(`${a} \\cdot ${b}x \\cdot x^${k} = ${a * b}x^{${k + 1}}`)}`, `The leading coefficient is ${m(a * b)}.`],
        answer: a * b,
        display: `${m(`${a} \\cdot ${b} = ${a * b}`)} (the leading term is ${m(`${a * b}x^{${k + 1}}`)})`,
      });
    },
  },
  {
    skill: "Degree of a factored polynomial",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const zs = distinct(r, 3, -8, 8);
      const ks = zs.map(() => r.int(1, 4));
      return numQ({
        prompt: `What is the degree of ${m(`f(x) = ${factored(r.pick([1, -1, 2, -3]), zs.map((z, i) => [z, ks[i]]))}`)}?`,
        solution: [`The degree is the sum of the exponents on the ${m("x")}-factors: ${m(`${ks.join(" + ")} = ${ks.reduce((s, k) => s + k, 0)}`)}`],
        answer: ks.reduce((s, k) => s + k, 0),
      });
    },
  },
  {
    skill: "Find the zeros of a factored polynomial",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const zs = distinctAbs(r, 3, 1, 9);
      const a = r.pick([1, -1, 2, -2, 3]);
      return mcQ(r, {
        prompt: `What are the zeros of ${m(`f(x) = ${factored(a, zs.map((z) => [z, 1]))}`)}?`,
        solution: [`A product is 0 exactly when one of its factors is 0, so set each factor equal to 0.`, zs.map((z) => m(`${bin(z)} = 0 \\Rightarrow x = ${z}`)).join(", ")],
        correct: zeroSet(zs),
        wrong: [zeroSet(zs.map((z) => -z)), zeroSet([-zs[0], zs[1], -zs[2]]), zeroSet([zs[0], -zs[1], zs[2]])],
      });
    },
  },
  {
    skill: "Find the multiplicity of a zero",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const zs = distinct(r, 3, -7, 7);
      const ks = distinct(r, 3, 1, 5);
      const i = r.int(0, 2);
      return numQ({
        prompt: `What is the multiplicity of the zero ${m(`x = ${zs[i]}`)} of ${m(`f(x) = ${factored(1, zs.map((z, j) => [z, ks[j]]))}`)}?`,
        solution: [`The multiplicity is the exponent on the factor that produces the zero.`, `${m(`x = ${zs[i]}`)} comes from ${m(facPow(zs[i], ks[i]))}, so the multiplicity is ${m(ks[i])}.`],
        answer: ks[i],
      });
    },
  },
  {
    skill: "Decide whether a graph crosses or touches",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const zs = distinct(r, 2, -7, 7);
      const ks = [r.int(1, 4), r.int(1, 4)];
      const i = r.int(0, 1);
      const crosses = ks[i] % 2 === 1;
      return mcQ(r, {
        prompt: `At ${m(`x = ${zs[i]}`)}, does the graph of ${m(`f(x) = ${factored(r.pick([1, -1, 2]), zs.map((z, j) => [z, ks[j]]))}`)} cross the ${m("x")}-axis or touch it and turn back?`,
        solution: [`${m(`x = ${zs[i]}`)} comes from ${m(facPow(zs[i], ks[i]))}: multiplicity ${m(ks[i])}.`, crosses ? "Odd multiplicity: the factor changes sign at the zero, so the graph crosses the axis." : "Even multiplicity: the factor is never negative, so the graph touches the axis and turns back."],
        correct: crosses ? `It crosses, because the multiplicity ${ks[i]} is odd.` : `It touches and turns back, because the multiplicity ${ks[i]} is even.`,
        wrong: [
          crosses ? `It touches and turns back, because the multiplicity ${ks[i]} is odd.` : `It crosses, because the multiplicity ${ks[i]} is even.`,
          `It does neither: ${m(`x = ${zs[i]}`)} is a vertical asymptote.`,
          crosses ? `It touches and turns back, because ${m(`x = ${zs[i]}`)} is a repeated zero.` : `It crosses, because every zero is an ${m("x")}-intercept.`,
        ],
      });
    },
  },
  {
    skill: "Find the y-intercept of a factored polynomial",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-3, 3);
      const zs = distinct(r, 2, -5, 5, [0]);
      const ks = [r.int(1, 2), 1];
      const y = a * (-zs[0]) ** ks[0] * (-zs[1]) ** ks[1];
      return numQ({
        prompt: `What is the ${m("y")}-intercept of ${m(`f(x) = ${factored(a, zs.map((z, j) => [z, ks[j]]))}`)}? Give the ${m("y")}-value.`,
        solution: [`The ${m("y")}-intercept is ${m("f(0)")}, so substitute ${m("x = 0")} into every factor.`, `${m(`f(0) = ${lead(a)}${zs.map((z, j) => `(${-z})${ks[j] > 1 ? `^${ks[j]}` : ""}`).join("")} = ${y}`)}`],
        answer: y,
        display: `${m(`f(0) = ${y}`)}`,
      });
    },
  },
  {
    skill: "Maximum number of turning points",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const n = r.int(3, 8);
      const coeffs = [r.nonzero(-5, 5), ...Array.from({ length: n }, () => r.int(-6, 6))];
      coeffs[n] = r.nonzero(-9, 9);
      return numQ({
        prompt: `What is the greatest number of turning points the graph of ${m(`f(x) = ${poly(coeffs)}`)} could have?`,
        solution: [`The degree is the highest power: ${m(n)}.`, `A polynomial of degree ${m("n")} has at most ${m("n - 1")} turning points, so at most ${m(n - 1)}.`],
        answer: n - 1,
        display: `${m(n - 1)} (degree ${n}, so at most ${n - 1})`,
      });
    },
  },
  {
    skill: "Write a polynomial from its zeros",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const zs = distinctAbs(r, 3, 1, 8);
      const a = r.pick([1, -1, 2]);
      const neg = zs.map((z) => -z);
      const facs = (vals: number[]) => vals.map((v) => fac(v)).join("");
      return mcQ(r, {
        prompt: `Which polynomial has zeros ${m(asc(zs).join(", "))} and leading coefficient ${m(a)}?`,
        solution: [`A zero at ${m("x = c")} comes from a factor ${m("(x - c)")}: ${zs.map((z) => m(fac(z))).join(", ")}.`, `Multiply by the leading coefficient ${m(a)}: ${m(`f(x) = ${lead(a)}${facs(zs)}`)}`],
        correct: m(`f(x) = ${lead(a)}${facs(zs)}`),
        wrong: [m(`f(x) = ${lead(a)}${facs(neg)}`), m(`f(x) = ${lead(-a)}${facs(zs)}`), m(`f(x) = ${lead(a)}${facs([zs[0], neg[1], zs[2]])}`)],
      });
    },
  },
  {
    skill: "Count distinct x-intercepts",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const zs = distinct(r, 2, -7, 7);
      const c = r.int(1, 9);
      const withQuad = r.next() < 0.6;
      const f = `${facPow(zs[0], 2)}${fac(zs[1])}${withQuad ? `(x^2 + ${c})` : ""}`;
      return numQ({
        prompt: `How many distinct ${m("x")}-intercepts does the graph of ${m(`f(x) = ${f}`)} have?`,
        solution: [`${m(`x = ${zs[0]}`)} and ${m(`x = ${zs[1]}`)} each make a factor 0. The squared factor still gives just one intercept.`, withQuad ? `${m(`x^2 + ${c}`)} is always at least ${m(c)}, so it is never 0.` : "There are no other factors.", `So there are ${m(2)} distinct ${m("x")}-intercepts.`],
        answer: 2,
        display: `${m("2")}: ${m(`x = ${zs[0]}`)} and ${m(`x = ${zs[1]}`)}${withQuad ? `; ${m(`x^2 + ${c}`)} is never zero` : ""}`,
      });
    },
  },
  {
    skill: "End behavior of a factored polynomial",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const a = r.pick([1, -1, 2, -2, -3]);
      const zs = distinct(r, 3, -6, 6);
      const ks = zs.map(() => r.int(1, 3));
      const n = ks.reduce((s, k) => s + k, 0);
      return mcQ(r, {
        prompt: `Describe the end behavior of ${m(`f(x) = ${factored(a, zs.map((z, i) => [z, ks[i]]))}`)}.`,
        solution: [`Multiply the leading terms of the factors. The degree is ${m(`${ks.join(" + ")} = ${n}`)} and the leading coefficient is ${m(a)}: ${m(`${lead(a)}x^{${n}}`)}.`, `Degree ${n} is ${n % 2 === 0 ? "even, so both ends go the same way" : "odd, so the ends go opposite ways"}. ${a > 0 ? "A positive" : "A negative"} leading coefficient sends the right end ${a > 0 ? "up" : "down"}.`, behaviorOf(a, n)],
        correct: behaviorOf(a, n),
        wrong: allBehaviors,
      });
    },
  },
  {
    skill: "Sign of a polynomial between zeros",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const zs = asc(distinct(r, 3, -6, 6));
      const a = r.pick([1, -1, 2]);
      const ks = zs.map(() => r.int(1, 2));
      const roots: Array<[number, number]> = zs.map((z, i) => [z, ks[i]]);
      const t = r.pick([zs[0] - 1, zs[2] + 1, zs[1], zs[0] + 0.5, zs[2] - 0.5].filter((x) => Number.isInteger(x)));
      const v = roots.reduce((acc, [z, k]) => acc * (t - z) ** k, a);
      const correct = v > 0 ? "Positive" : v < 0 ? "Negative" : "Zero";
      return mcQ(r, {
        prompt: `Without multiplying it out, is ${m(`f(${t})`)} positive, negative or zero for ${m(`f(x) = ${factored(a, roots)}`)}?`,
        solution: [`Substitute ${m(`x = ${t}`)} into each factor and track only the signs.`, v === 0 ? `${m(`x = ${t}`)} is a zero of ${m("f")}, so ${m(`f(${t}) = 0`)}.` : `${roots.map(([z, k]) => m(`${facPow(z, k)} \\to ${k > 1 ? `(${t - z})^${k}` : t - z}`)).join(", ")}, and the leading coefficient is ${m(a)}. The product is ${v > 0 ? "positive" : "negative"}.`],
        correct,
        wrong: ["Positive", "Negative", "Zero"],
      });
    },
  },
  {
    skill: "Describe the graph of a polynomial",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const [p, q] = distinct(r, 2, -6, 6, [0]);
      const yInt = -(-p) * (-q) ** 2;
      return writtenQ({
        prompt: `Describe the graph of ${m(`f(x) = -${fac(p)}${facPow(q, 2)}`)}: its end behavior, its ${m("x")}- and ${m("y")}-intercepts, and what happens at each zero. Then sketch it.`,
        model: `Degree 3 with a negative leading coefficient: ${endBehavior(true, false)} Zeros: ${m(`x = ${p}`)} (multiplicity 1, crosses) and ${m(`x = ${q}`)} (multiplicity 2, touches and turns). ${m("y")}-intercept ${m(pt(0, yInt))}.`,
        rubric: "1 point: correct end behavior and intercepts. 1 point: correct crossing or touching behavior at each zero, consistent sketch.",
      });
    },
  },
]);

// ───────────── Lesson 6: Polynomial division ─────────────
const quotientText = (q: number[], rem: number) => `${m(poly(q))}, remainder ${m(rem)}`;

const l6 = lessonTemplates("pc.l6", "pc-polynomial-division", [
  {
    skill: "Use the Remainder Theorem",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const coeffs = [r.nonzero(-3, 3), r.int(-6, 6), r.int(-9, 9), r.int(-12, 12)];
      const c = r.nonzero(-4, 4);
      return numQ({
        prompt: `Find the remainder when ${m(poly(coeffs))} is divided by ${m(bin(c))}.`,
        solution: [`Remainder Theorem: dividing by ${m(bin(c))} leaves the remainder ${m(`p(${c})`)}.`, `${m(`p(${c}) = ${subst(coeffs, c)} = ${evalPoly(coeffs, c)}`)}`],
        answer: evalPoly(coeffs, c),
        display: `${m(`p(${c}) = ${evalPoly(coeffs, c)}`)}`,
      });
    },
  },
  {
    skill: "Remainder with missing terms",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const coeffs = [r.pick([1, 2, -1]), 0, r.int(-6, 6), 0, r.nonzero(-9, 9)];
      if (coeffs[2] === 0) coeffs[3] = r.nonzero(-5, 5);
      const c = r.nonzero(-3, 3);
      return numQ({
        prompt: `Find the remainder when ${m(`p(x) = ${poly(coeffs)}`)} is divided by ${m(bin(c))}.`,
        solution: [`Remainder Theorem: dividing by ${m(bin(c))} leaves the remainder ${m(`p(${c})`)}.`, `${m(`p(${c}) = ${subst(coeffs, c)} = ${evalPoly(coeffs, c)}`)}`],
        answer: evalPoly(coeffs, c),
        display: `${m(`p(${c}) = ${evalPoly(coeffs, c)}`)}`,
      });
    },
  },
  {
    skill: "Divide a quadratic by a linear factor",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [p, s] = distinct(r, 2, -9, 9, [0]);
      const q = p === -s ? s + 1 : s;
      const coeffs = fromRoots([p, q]);
      return mcQ(r, {
        prompt: `Divide: ${m(`(${poly(coeffs)}) \\div (${bin(p)})`)}`,
        solution: [`Factor the quadratic: two numbers that multiply to ${m(p * q)} and add to ${m(-(p + q))} are ${m(-p)} and ${m(-q)}.`, `${m(`${poly(coeffs)} = (${bin(p)})(${bin(q)})`)}`, `Cancel the common factor ${m(`(${bin(p)})`)}: the quotient is ${m(bin(q))}.`],
        correct: m(bin(q)),
        wrong: [m(bin(-q)), m(bin(p)), m(bin(-p)), m(lin(1, p + q))],
      });
    },
  },
  {
    skill: "Divide a cubic with synthetic division",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [c, s, t] = distinct(r, 3, -5, 5);
      const a = r.pick([1, 2, -1]);
      const coeffs = fromRoots([c, s, t], a);
      const right = synth(coeffs, c).q;
      const wrongSign = synth(coeffs, -c).q;
      const flipMid = [right[0], -right[1], right[2]];
      const flipEnd = [right[0], right[1], -right[2]];
      return mcQ(r, {
        prompt: `Divide ${m(poly(coeffs))} by ${m(bin(c))}. The remainder is 0. What is the quotient?`,
        solution: [`Use synthetic division with ${m(c)}, the zero of ${m(bin(c))}, on the coefficients ${m(coeffs.join(",\\ "))}.`, `Bring down, multiply by ${m(c)}, add, and repeat. The bottom row is ${m([...right, 0].join(",\\ "))}.`, `The last entry is the remainder (0). The others are the coefficients of the quotient: ${m(poly(right))}`],
        correct: m(poly(right)),
        wrong: [m(poly(wrongSign)), m(poly(flipMid)), m(poly(flipEnd)), m(poly([right[0], right[1] + 1, right[2]]))],
      });
    },
  },
  {
    skill: "Remainder of a quadratic division",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const b = r.int(-9, 9);
      const c = r.int(-15, 15);
      const d = r.nonzero(-6, 6);
      return numQ({
        prompt: `What is the remainder when ${m(poly([1, b, c]))} is divided by ${m(bin(d))}?`,
        solution: [`Remainder Theorem: the remainder is the value of the polynomial at ${m(`x = ${d}`)}.`, `${m(`${subst([1, b, c], d)} = ${d * d + b * d + c}`)}`],
        answer: d * d + b * d + c,
      });
    },
  },
  {
    skill: "Use the Factor Theorem",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const isFactor = r.next() < 0.5;
      const c = r.nonzero(-4, 4);
      let coeffs: number[];
      if (isFactor) {
        const [s, t] = distinct(r, 2, -6, 6, [c]);
        coeffs = fromRoots([c, s, t]);
      } else {
        coeffs = [1, r.int(-5, 5), r.int(-9, 9), r.nonzero(-12, 12)];
        if (evalPoly(coeffs, c) === 0) coeffs[3] += 1;
      }
      const pc = evalPoly(coeffs, c);
      const yes = `Yes, because ${m(`p(${c}) = 0`)}.`;
      const no = `No, because ${m(`p(${c}) = ${pc}`)}, not 0.`;
      const wrong = [
        isFactor ? `No, because ${m(`p(${-c}) \\ne 0`)}.` : yes,
        `Yes, because ${m(`p(${-c})`)} is what the Factor Theorem checks.`,
        isFactor ? `No, because the constant term is not a multiple of ${m(Math.abs(c))}.` : `Yes, because the remainder is ${m(pc)}.`,
      ];
      return mcQ(r, {
        prompt: `Is ${m(bin(c))} a factor of ${m(`p(x) = ${poly(coeffs)}`)}?`,
        solution: [`Factor Theorem: ${m(bin(c))} is a factor exactly when ${m(`p(${c}) = 0`)}.`, `${m(`p(${c}) = ${subst(coeffs, c)} = ${pc}`)}`, isFactor ? `It is 0, so ${m(bin(c))} is a factor.` : `It is not 0, so ${m(bin(c))} is not a factor.`],
        correct: isFactor ? yes : no,
        wrong,
      });
    },
  },
  {
    skill: "Find a coefficient so a binomial is a factor",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-4, 4);
      const b = r.int(-5, 5);
      const k = r.int(-12, 12);
      const d = -(c ** 3 + b * c * c + k * c);
      const known = c ** 3 + b * c * c + d;
      const p = `${poly([1, b, 0, 0])} + kx${d === 0 ? "" : ` ${plusMinus(d)}`}`;
      return numQ({
        prompt: `For what value of ${m("k")} is ${m(bin(c))} a factor of ${m(p)}?`,
        solution: [`Factor Theorem: ${m(bin(c))} is a factor when the polynomial equals 0 at ${m(`x = ${c}`)}.`, `Substitute ${m(`x = ${c}`)}: the known terms add to ${m(known)}, and ${m("kx")} becomes ${m(`${c === 1 ? "" : c === -1 ? "-" : c}k`)}.`, `${m(`${known} ${c > 0 ? "+" : "-"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}k = 0`)}, so ${m(`k = ${k}`)}`],
        answer: k,
        display: `${m(`p(${c}) = ${known === 0 ? lead(c) : `${known} ${c > 0 ? "+" : "-"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}`}k = 0`)}, so ${m(`k = ${k}`)}`,
      });
    },
  },
  {
    skill: "Find the remaining zeros",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [s, t] = distinctAbs(r, 2, 1, 7);
      const c = r.nonzero(-7, 7, [s, t]);
      const coeffs = fromRoots([c, s, t]);
      return mcQ(r, {
        prompt: `${m(`x = ${c}`)} is a zero of ${m(`p(x) = ${poly(coeffs)}`)}. What are the other zeros?`,
        solution: [`Since ${m(`x = ${c}`)} is a zero, ${m(bin(c))} is a factor. Synthetic division gives the quotient ${m(poly(synth(coeffs, c).q))}.`, `Factor the quotient: ${m(`${poly(synth(coeffs, c).q)} = ${fac(s)}${fac(t)}`)}`, `Set each factor equal to 0: ${m(`x = ${asc([s, t]).join(", ")}`)}`],
        correct: zeroSet([s, t]),
        wrong: [zeroSet([-s, -t]), zeroSet([-s, t]), zeroSet([s, -t]), zeroSet([s + t, s * t])],
      });
    },
  },
  {
    skill: "Synthetic division with a missing term",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const coeffs = [1, 0, r.nonzero(-9, 9), r.int(-9, 9)];
      const c = r.nonzero(-4, 4);
      const { q, r: rem } = synth(coeffs, c);
      const noPlaceholder = synth([1, coeffs[2], coeffs[3]], c);
      const wrongSign = synth(coeffs, -c);
      return mcQ(r, {
        prompt: `Divide ${m(poly(coeffs))} by ${m(bin(c))}.`,
        solution: [`Write a 0 for the missing ${m("x^2")} term: the coefficients are ${m(coeffs.join(",\\ "))}.`, `Synthetic division with ${m(c)} gives the bottom row ${m([...q, rem].join(",\\ "))}.`, `Quotient ${m(poly(q))}, remainder ${m(rem)}.`],
        correct: quotientText(q, rem),
        wrong: [quotientText([0, ...noPlaceholder.q], noPlaceholder.r), quotientText(wrongSign.q, wrongSign.r), quotientText(q, -rem), quotientText(q, rem + c)],
      });
    },
  },
  {
    skill: "Write a quotient with a remainder",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const b = r.int(-8, 8);
      const c = r.int(-12, 12);
      const d = r.nonzero(-5, 5);
      const { q, r: rem0 } = synth([1, b, c], d);
      const rem = rem0 === 0 ? 1 : rem0;
      const cc = rem0 === 0 ? c + 1 : c;
      const tail = (k: number, den: string) => `${k < 0 ? "-" : "+"} \\frac{${Math.abs(k)}}{${den}}`;
      return mcQ(r, {
        prompt: `Write ${m(`\\frac{${poly([1, b, cc])}}{${bin(d)}}`)} in the form quotient plus remainder over divisor.`,
        solution: [`Synthetic division with ${m(d)} gives the quotient ${m(poly(q))} and remainder ${m(rem)}.`, `Write the remainder over the divisor: ${m(`${poly(q)} ${tail(rem, bin(d))}`)}`],
        correct: m(`${poly(q)} ${tail(rem, bin(d))}`),
        wrong: [m(`${poly(q)} ${tail(-rem, bin(d))}`), m(`${poly(q)} ${tail(rem, bin(-d))}`), m(`${poly(q)} ${plusMinus(rem)}`), m(`${poly([1, b - d])} ${tail(rem, bin(d))}`)],
      });
    },
  },
  {
    skill: "Find a coefficient from a remainder",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const c = r.nonzero(-5, 5);
      const k = r.int(-9, 9);
      const d = r.nonzero(-12, 12);
      const R = c * c + k * c + d;
      return numQ({
        prompt: `When ${m(`x^2 + kx ${plusMinus(d)}`)} is divided by ${m(bin(c))}, the remainder is ${m(R)}. Find ${m("k")}.`,
        solution: [`Remainder Theorem: the remainder is the value at ${m(`x = ${c}`)}, so it must equal ${m(R)}.`, `${m(`${c * c} ${c > 0 ? "+" : "-"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}k ${plusMinus(d)} = ${R}`)}`, c === 1 ? `So ${m(`k = ${k}`)}` : `${m(`${c === -1 ? "-" : c}k = ${R - c * c - d}`)}, so ${m(`k = ${k}`)}`],
        answer: k,
        display: `${m(`${paren(c)}^2 + ${c === 1 ? "" : paren(c)}k ${plusMinus(d)} = ${R}`)}, so ${m(`k = ${k}`)}`,
      });
    },
  },
  {
    skill: "Factor a cubic given one factor",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [c, s, t] = distinctAbs(r, 3, 1, 6);
      const coeffs = fromRoots([c, s, t]);
      const f = (vals: number[]) => m(vals.map((v) => fac(v)).join(""));
      return mcQ(r, {
        prompt: `${m(bin(c))} is a factor of ${m(poly(coeffs))}. Factor the polynomial completely.`,
        solution: [`Divide by ${m(bin(c))}. Synthetic division gives the quotient ${m(poly(synth(coeffs, c).q))}.`, `Factor the quadratic: ${m(`${poly(synth(coeffs, c).q)} = ${fac(s)}${fac(t)}`)}`, `So ${m(`${poly(coeffs)} = ${fac(c)}${fac(s)}${fac(t)}`)}`],
        correct: f([c, s, t]),
        wrong: [f([c, -s, -t]), f([-c, s, t]), f([c, -s, t]), f([c, s, -t])],
      });
    },
  },
  {
    skill: "Explain the Remainder Theorem",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const c = r.nonzero(-3, 3);
      const coeffs = [1, r.int(-4, 4), r.int(-6, 6), r.nonzero(-8, 8)];
      const { q, r: rem } = synth(coeffs, c);
      return writtenQ({
        prompt: `Divide ${m(`p(x) = ${poly(coeffs)}`)} by ${m(bin(c))}, then find ${m(`p(${c})`)}. Explain why the two results are connected.`,
        model: `${m(`p(x) = (${bin(c)})(${poly(q)})${rem === 0 ? "" : ` ${plusMinus(rem)}`}`)}, so the remainder is ${m(rem)}, and ${m(`p(${c}) = ${rem}`)}. Substituting ${m(`x = ${c}`)} into ${m(`p(x) = (${bin(c)})q(x) + r`)} makes the first term 0, leaving ${m("p(c) = r")}.`,
        rubric: "1 point: correct quotient and remainder, and matching p(c). 1 point: explains using p(x) = (x - c)q(x) + r.",
      });
    },
  },
]);

// ───────────── Lesson 7: Rational functions ─────────────
const l7 = lessonTemplates("pc.l7", "pc-rational-functions", [
  {
    skill: "Find a vertical asymptote",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-6, 6, [1, -1]);
      let b = r.nonzero(-9, 9);
      const c = r.nonzero(-8, 8);
      if (a * c + b === 0) b += 1; // otherwise x - c cancels and x = c is a hole, not an asymptote
      const zero: [number, number] = [-b, a];
      return mcQ(r, {
        prompt: `What is the vertical asymptote of ${m(`f(x) = \\frac{${lin(a, b)}}{${bin(c)}}`)}?`,
        solution: [`A vertical asymptote is where the denominator is 0 and the numerator is not: ${m(`${bin(c)} = 0`)}, so ${m(`x = ${c}`)}.`, `${m(`x = ${frac(...zero)}`)} makes the numerator 0. That is an ${m("x")}-intercept, not an asymptote.`],
        correct: m(`x = ${c}`),
        wrong: [m(`x = ${-c}`), m(`y = ${a}`), m(`x = ${frac(...zero)}`)],
      });
    },
  },
  {
    skill: "Horizontal asymptote with equal degrees",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.nonzero(-9, 9);
      const b = r.nonzero(-5, 5);
      const num = poly([a, r.int(-6, 6), r.int(-9, 9)]);
      const den = poly([b, r.int(-6, 6), r.nonzero(-9, 9)]);
      return numQ({
        prompt: `The horizontal asymptote of ${m(`f(x) = \\frac{${num}}{${den}}`)} is ${m("y = c")}. Find ${m("c")}.`,
        solution: [`The top and bottom have the same degree (2).`, `For very large ${m("x")} only the leading terms matter: ${m(`\\frac{${lead(a)}x^2}{${lead(b)}x^2} = ${frac(a, b)}`)}.`, `So ${m(`y = ${frac(a, b)}`)}.`],
        answer: fracText(a, b),
        display: m(`y = ${frac(a, b)}`),
      });
    },
  },
  {
    skill: "Classify a horizontal asymptote by degree",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.nonzero(-7, 7, [1, -1]);
      const b = r.nonzero(-5, 5, [1, -1, a]);
      const dn = r.int(1, 3);
      const kind = r.pick(["less", "equal", "greater"] as const);
      const nn = kind === "less" ? dn - 1 : kind === "equal" ? dn : dn + 1;
      const num = poly([a, ...Array(nn).fill(0)].map((x, i) => (i === nn && i > 0 ? r.nonzero(-9, 9) : x)));
      const den = poly([b, ...Array(dn).fill(0)].map((x, i) => (i === dn ? r.nonzero(-9, 9) : x)));
      const options = [m("y = 0"), m(`y = ${frac(a, b)}`), "There is no horizontal asymptote.", m(`y = ${frac(b, a)}`)];
      const correct = kind === "less" ? options[0] : kind === "equal" ? options[1] : options[2];
      return mcQ(r, {
        prompt: `What is the horizontal asymptote of ${m(`f(x) = \\frac{${num}}{${den}}`)}?`,
        solution: [`Compare degrees: the top has degree ${m(nn)} and the bottom has degree ${m(dn)}.`, kind === "less" ? `The bottom grows faster, so ${m("f(x) \\to 0")}: the asymptote is ${m("y = 0")}.` : kind === "equal" ? `The degrees are equal, so divide the leading coefficients: ${m(`y = \\frac{${a}}{${b}} = ${frac(a, b)}`)}.` : "The top grows faster, so the outputs grow without bound and there is no horizontal asymptote."],
        correct,
        wrong: options,
      });
    },
  },
  {
    skill: "Find the domain of a rational function",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [p, q] = distinct(r, 2, -8, 8, [0]);
      const s = p === -q ? q + 1 : q;
      const den = poly(fromRoots([p, s]));
      const n = r.nonzero(1, 9);
      const nz = (zs: number[]) => m(`x \\ne ${asc(zs).join(", ")}`);
      return mcQ(r, {
        prompt: `Which values are excluded from the domain of ${m(`f(x) = \\frac{${n}}{${den}}`)}?`,
        solution: [`The denominator cannot be 0. Factor it: ${m(`${den} = ${fac(p)}${fac(s)}`)}`, `So ${m(`x \\ne ${asc([p, s]).join(", ")}`)}.`],
        correct: nz([p, s]),
        wrong: [nz([-p, -s]), nz([p, -s]), m(`x \\ne ${p * s}`)],
      });
    },
  },
  {
    skill: "Find a hole",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinct(r, 2, -7, 7);
      const num = poly(fromRoots([a, b]));
      return mcQ(r, {
        prompt: `The graph of ${m(`f(x) = \\frac{${num}}{${bin(a)}}`)} has a hole. Where is it?`,
        solution: [`Factor the numerator: ${m(`\\frac{${fac(a)}${fac(b)}}{${bin(a)}}`)}`, `${m(fac(a))} cancels, leaving ${m(`f(x) = ${bin(b)}`)} for ${m(`x \\ne ${a}`)}.`, `The hole is at ${m(`x = ${a}`)}, with ${m(`y = ${a}${pm(-b)} = ${a - b}`)}: ${m(pt(a, a - b))}.`],
        correct: m(pt(a, a - b)),
        wrong: [m(pt(-a, -a - b)), m(pt(a, 0)), m(pt(b, b - a)), m(pt(a, a + b))],
      });
    },
  },
  {
    skill: "Find an x-intercept of a rational function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = r.nonzero(-6, 6);
      const q = r.nonzero(-9, 9);
      let c = r.nonzero(-8, 8);
      if (c * p === -q) c += 1;
      return numQ({
        prompt: `Find the ${m("x")}-intercept of ${m(`f(x) = \\frac{${lin(p, q)}}{${bin(c)}}`)}. Give the ${m("x")}-value.`,
        solution: [`An ${m("x")}-intercept is where the numerator is 0: ${m(`${lin(p, q)} = 0`)}, so ${m(`x = ${frac(-q, p)}`)}.`, "The denominator is not 0 there, so it is a true intercept."],
        answer: fracText(-q, p),
        display: m(`x = ${frac(-q, p)}`),
      });
    },
  },
  {
    skill: "Find the y-intercept of a rational function",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const p = r.nonzero(-6, 6);
      const q = r.nonzero(-9, 9);
      const c = r.nonzero(-8, 8);
      return numQ({
        prompt: `Find the ${m("y")}-intercept of ${m(`f(x) = \\frac{${lin(p, q)}}{${bin(c)}}`)}. Give the ${m("y")}-value.`,
        solution: [`Substitute ${m("x = 0")}: ${m(`f(0) = \\frac{${q}}{${-c}} = ${frac(q, -c)}`)}`],
        answer: fracText(q, -c),
        display: m(`f(0) = \\frac{${q}}{${-c}} = ${frac(q, -c)}`),
      });
    },
  },
  {
    skill: "Count vertical asymptotes after simplifying",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const [a, b, c, d] = distinct(r, 4, -7, 7);
      // Numerator (x - a)(x - b); denominator (x - a) and 1 or 2 more factors.
      const two = r.next() < 0.5;
      const den = two ? [a, c, d] : [a, c];
      return numQ({
        prompt: `How many vertical asymptotes does ${m(`f(x) = \\frac{${fac(a)}${fac(b)}}{${r.shuffle(den).map((z) => fac(z)).join("")}}`)} have?`,
        solution: [`${m(fac(a))} appears in both the top and the bottom, so it cancels: ${m(`x = ${a}`)} is a hole, not an asymptote.`, `The other denominator factors give asymptotes at ${den.filter((z) => z !== a).map((z) => m(`x = ${z}`)).join(" and ")}.`, `Total: ${m(den.length - 1)}.`],
        answer: den.length - 1,
        display: `${m(den.length - 1)}: ${m(fac(a))} cancels, leaving a hole at ${m(`x = ${a}`)}`,
      });
    },
  },
  {
    skill: "Write a rational function from its features",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const c = r.nonzero(-7, 7);
      const k = r.nonzero(-5, 5, [1]);
      const e = r.nonzero(-7, 7, [c, -c]);
      const f = (a: number, top: number, bottom: number) => m(`f(x) = \\frac{${lead(a)}${fac(top)}}{${bin(bottom)}}`);
      return mcQ(r, {
        prompt: `Which function has a vertical asymptote at ${m(`x = ${c}`)}, a horizontal asymptote at ${m(`y = ${k}`)}, and an ${m("x")}-intercept at ${m(e)}?`,
        solution: [`Vertical asymptote at ${m(`x = ${c}`)}: put ${m(bin(c))} in the denominator.`, `${m("x")}-intercept at ${m(e)}: put ${m(fac(e))} in the numerator.`, `Horizontal asymptote ${m(`y = ${k}`)}: the degrees are equal, so the leading coefficients must divide to ${m(k)}. Multiply the top by ${m(k)}.`],
        correct: f(k, e, c),
        wrong: [f(k, c, e), f(k, -e, -c), f(-k, e, c), f(k, e, -c)],
      });
    },
  },
  {
    skill: "Long-run average cost",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const fixed = r.int(5, 40) * 100;
      const v = r.int(2, 30);
      return numQ({
        prompt: `A print shop's average cost per poster for ${m("n")} posters is ${m(`A(n) = \\frac{${fixed} + ${v}n}{n}`)} dollars. What value does the average cost approach as ${m("n")} gets very large?`,
        solution: [`Split the fraction: ${m(`A(n) = \\frac{${fixed}}{n} + ${v}`)}`, `As ${m("n")} grows, ${m(`\\frac{${fixed}}{n} \\to 0`)}, so ${m(`A(n) \\to ${v}`)}: about $${v} per poster. The fixed cost is spread over more and more posters.`],
        answer: v,
        display: `$${v} per poster (horizontal asymptote ${m(`y = ${v}`)})`,
      });
    },
  },
  {
    skill: "Solve an average cost problem",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const v = r.int(2, 20);
      const extra = r.int(1, 10);
      const n = r.int(2, 30) * 10;
      const fixed = n * extra;
      return numQ({
        prompt: `A club pays a one-time setup fee of $${fixed} plus $${v} per T-shirt, so the average cost of ${m("n")} shirts is ${m(`A(n) = \\frac{${fixed} + ${v}n}{n}`)}. How many shirts must the club order for the average cost to be $${v + extra}?`,
        solution: [`Set ${m(`\\frac{${fixed} + ${v}n}{n} = ${v + extra}`)} and multiply both sides by ${m("n")}: ${m(`${fixed} + ${v}n = ${v + extra}n`)}`, `Subtract ${m(`${v}n`)}: ${m(`${fixed} = ${extra === 1 ? "" : extra}n`)}, so ${m(`n = ${n}`)}`],
        answer: n,
        display: `${m(`\\frac{${fixed} + ${v}n}{n} = ${v + extra}`)} gives ${m(`${fixed} = ${extra}n`)}, so ${m(`n = ${n}`)}`,
      });
    },
  },
  {
    skill: "Vertical asymptotes from a difference of squares",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 9);
      const top = r.nonzero(-9, 9, [k, -k]);
      return mcQ(r, {
        prompt: `What are the vertical asymptotes of ${m(`f(x) = \\frac{${bin(top)}}{x^2 - ${k * k}}`)}?`,
        solution: [`Factor the denominator as a difference of squares: ${m(`x^2 - ${k * k} = (x - ${k})(x + ${k})`)}`, `Neither factor cancels with ${m(bin(top))}, so both zeros give asymptotes: ${m(`x = ${k}`)} and ${m(`x = ${-k}`)}.`],
        correct: `${m(`x = ${k}`)} and ${m(`x = ${-k}`)}`,
        wrong: [`${m(`x = ${k}`)} only`, `${m(`x = ${k * k}`)} only`, `${m(`x = ${top}`)}`, `${m(`y = ${k}`)} and ${m(`y = ${-k}`)}`],
      });
    },
  },
  {
    skill: "Explain a hole versus an asymptote",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(2, 8);
      return writtenQ({
        prompt: `Both ${m(`f(x) = \\frac{x^2 - ${a * a}}{x - ${a}}`)} and ${m(`g(x) = \\frac{x + ${a}}{x - ${a}}`)} are not defined at ${m(`x = ${a}`)}. Explain why one graph has a hole there and the other has a vertical asymptote.`,
        model: `${m(`f(x) = \\frac{(x - ${a})(x + ${a})}{x - ${a}} = x + ${a}`)} for ${m(`x \\ne ${a}`)}: the zero factor cancels, so the graph is a line with a hole at ${m(pt(a, 2 * a))}. In ${m("g")}, nothing cancels; near ${m(`x = ${a}`)} the numerator is close to ${m(2 * a)} while the denominator is close to 0, so ${m("|g(x)|")} grows without bound: a vertical asymptote.`,
        rubric: "1 point: factors and cancels f to find the hole. 1 point: explains why g has an asymptote (non-zero numerator over a denominator near 0).",
      });
    },
  },
]);

// ───────────── Lesson 8: Polynomial and rational inequalities ─────────────
const l8 = lessonTemplates("pc.l8", "pc-polynomial-inequalities", [
  {
    skill: "Solve a quadratic inequality (between)",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [a, b] = asc(distinct(r, 2, -9, 9));
      const closed = r.next() < 0.5;
      const op = closed ? "\\le" : "<";
      return mcQ(r, {
        prompt: `Solve ${m(`${fac(a)}${fac(b)} ${op} 0`)}.`,
        solution: [`Critical values: ${m(`x = ${a}`)} and ${m(`x = ${b}`)}.`, `Between them one factor is positive and the other negative, so the product is negative. Outside them both factors have the same sign, so it is positive.`, `We want ${closed ? "negative or 0" : "negative"}: ${m(iv(a, b, closed, closed))}${closed ? ", including the zeros" : ""}.`],
        correct: m(iv(a, b, closed, closed)),
        wrong: [ivm(iv(-Infinity, a, false, closed), iv(b, Infinity, closed)), m(iv(-b, -a, closed, closed)), m(iv(a, b, !closed, !closed))],
      });
    },
  },
  {
    skill: "Solve a quadratic inequality (outside)",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [a, b] = asc(distinct(r, 2, -9, 9));
      const closed = r.next() < 0.5;
      const op = closed ? "\\ge" : ">";
      return mcQ(r, {
        prompt: `Solve ${m(`${fac(a)}${fac(b)} ${op} 0`)}.`,
        solution: [`Critical values: ${m(`x = ${a}`)} and ${m(`x = ${b}`)}.`, `Outside them both factors have the same sign, so the product is positive. Between them it is negative.`, `We want ${closed ? "positive or 0" : "positive"}: ${ivm(iv(-Infinity, a, false, closed), iv(b, Infinity, closed))}.`],
        correct: ivm(iv(-Infinity, a, false, closed), iv(b, Infinity, closed)),
        wrong: [m(iv(a, b, closed, closed)), ivm(iv(-Infinity, -b, false, closed), iv(-a, Infinity, closed)), m(iv(b, Infinity, closed))],
      });
    },
  },
  {
    skill: "Solve an inequality with a perfect square",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const k = r.int(2, 9);
      const outside = r.next() < 0.5;
      const op = outside ? ">" : "\\le";
      const correct = outside ? ivm(iv(-Infinity, -k), iv(k, Infinity)) : m(iv(-k, k, true, true));
      return mcQ(r, {
        prompt: `Solve ${m(`x^2 ${op} ${k * k}`)}.`,
        solution: [`Move everything to one side and factor: ${m(`x^2 - ${k * k} = (x - ${k})(x + ${k})`)}`, `Critical values ${m(-k)} and ${m(k)}. The product is negative between them and positive outside.`, `${outside ? "We want positive" : "We want negative or 0"}: ${correct}. Both ${m(k)} and ${m(-k)} matter, not just ${m(k)}.`],
        correct,
        wrong: [
          outside ? m(iv(k, Infinity)) : m(iv(-Infinity, k, false, true)),
          outside ? m(iv(-k, k)) : ivm(iv(-Infinity, -k, false, true), iv(k, Infinity, true)),
          outside ? m(iv(k * k, Infinity)) : m(iv(-(k * k), k * k, true, true)),
        ],
      });
    },
  },
  {
    skill: "Solve by factoring out x",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const b = r.nonzero(-9, 9);
      const [lo, hi] = asc([0, b]);
      const outside = r.next() < 0.5;
      const op = outside ? "\\ge" : "\\le";
      const inside = m(iv(lo, hi, true, true));
      const out = ivm(iv(-Infinity, lo, false, true), iv(hi, Infinity, true));
      return mcQ(r, {
        prompt: `Solve ${m(`${poly([1, -b, 0])} ${op} 0`)}.`,
        solution: [`Factor out ${m("x")}: ${m(`x${fac(b)} ${op} 0`)}`, `Critical values ${m(lo)} and ${m(hi)}. The product is negative between them and positive outside.`, `Answer: ${outside ? out : inside}`],
        correct: outside ? out : inside,
        wrong: [outside ? inside : out, m(iv(Math.min(-b, 0), Math.max(-b, 0), true, true)), m(outside ? iv(b, Infinity, true) : iv(-Infinity, b, false, true))],
      });
    },
  },
  {
    skill: "Solve a cubic inequality",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b, c] = asc(distinct(r, 3, -8, 8));
      const pos = r.next() < 0.5;
      const op = pos ? ">" : "<";
      const posSet = ivm(iv(a, b), iv(c, Infinity));
      const negSet = ivm(iv(-Infinity, a), iv(b, c));
      const order = r.shuffle([a, b, c]);
      return mcQ(r, {
        prompt: `Solve ${m(`${order.map((z) => fac(z)).join("")} ${op} 0`)}.`,
        solution: [`Critical values: ${m(`${a}, ${b}, ${c}`)}.`, `For ${m(`x > ${c}`)} all three factors are positive. Each time ${m("x")} passes a zero, one factor changes sign, so the signs alternate: positive on ${m(iv(c, Infinity))}, negative on ${m(iv(b, c))}, positive on ${m(iv(a, b))}, negative on ${m(iv(-Infinity, a))}.`, `We want ${pos ? "positive" : "negative"}: ${pos ? posSet : negSet}`],
        correct: pos ? posSet : negSet,
        wrong: [pos ? negSet : posSet, ivm(iv(-c, -b), iv(-a, Infinity)), m(pos ? iv(c, Infinity) : iv(-Infinity, a))],
      });
    },
  },
  {
    skill: "Solve an inequality with a squared factor",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinct(r, 2, -7, 7);
      // (x - a)^2 (x - b) < 0: negative where x < b, except at x = a.
      const correct = a < b ? ivm(iv(-Infinity, a), iv(a, b)) : m(iv(-Infinity, b));
      const alternating = a < b ? m(iv(a, b)) : ivm(iv(-Infinity, b), iv(a, Infinity));
      return mcQ(r, {
        prompt: `Solve ${m(`${facPow(a, 2)}${fac(b)} < 0`)}.`,
        solution: [`${m(facPow(a, 2))} is never negative: it is 0 at ${m(`x = ${a}`)} and positive everywhere else.`, `So the product has the same sign as ${m(bin(b))}, which is negative when ${m(`x < ${b}`)}.`, a < b ? `At ${m(`x = ${a}`)} the product is 0, not negative, so remove it: ${correct}` : `${m(`x = ${a}`)} is not in that interval, so nothing needs removing: ${correct}`],
        correct,
        wrong: [alternating, m(iv(-Infinity, b, false, true)), m(iv(b, Infinity)), a < b ? m(iv(-Infinity, b)) : ivm(iv(-Infinity, b), iv(b, a))],
      });
    },
  },
  {
    skill: "Solve a rational inequality (negative)",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinct(r, 2, -9, 9);
      const [lo, hi] = asc([a, b]);
      return mcQ(r, {
        prompt: `Solve ${m(`\\frac{${bin(a)}}{${bin(b)}} < 0`)}.`,
        solution: [`Critical values: ${m(`x = ${a}`)} (the top is 0) and ${m(`x = ${b}`)} (the bottom is 0).`, "A quotient is negative when the top and bottom have opposite signs, which happens between the critical values.", `Neither endpoint works: 0 is not less than 0, and dividing by 0 is not allowed. Answer: ${m(iv(lo, hi))}`],
        correct: m(iv(lo, hi)),
        wrong: [ivm(iv(-Infinity, lo), iv(hi, Infinity)), m(iv(lo, hi, true, true)), m(iv(Math.min(-a, -b), Math.max(-a, -b)))],
      });
    },
  },
  {
    skill: "Solve a rational inequality (non-negative)",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const [a, b] = distinct(r, 2, -9, 9);
      // Include the numerator zero a, never the denominator zero b.
      const correct = a < b ? ivm(iv(-Infinity, a, false, true), iv(b, Infinity)) : ivm(iv(-Infinity, b), iv(a, Infinity, true));
      const bothClosed = a < b ? ivm(iv(-Infinity, a, false, true), iv(b, Infinity, true)) : ivm(iv(-Infinity, b, false, true), iv(a, Infinity, true));
      const swapped = a < b ? ivm(iv(-Infinity, a), iv(b, Infinity, true)) : ivm(iv(-Infinity, b, false, true), iv(a, Infinity));
      return mcQ(r, {
        prompt: `Solve ${m(`\\frac{${bin(a)}}{${bin(b)}} \\ge 0`)}.`,
        solution: [`Critical values: ${m(`x = ${a}`)} (the numerator is 0) and ${m(`x = ${b}`)} (the denominator is 0).`, "The quotient is positive outside the critical values, where the top and bottom have the same sign.", `Include ${m(`x = ${a}`)}, where the fraction equals 0. Exclude ${m(`x = ${b}`)}, where it is not defined. Answer: ${correct}`],
        correct,
        wrong: [bothClosed, swapped, m(a < b ? iv(a, b, true) : iv(b, a, false, true))],
      });
    },
  },
  {
    skill: "Find critical values",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const [a, b, c] = distinct(r, 3, -9, 9);
      const list = (zs: number[]) => m(asc(zs).join(", "));
      return mcQ(r, {
        prompt: `What are the critical values of ${m(`\\frac{${fac(a)}${fac(b)}}{${bin(c)}} > 0`)}?`,
        solution: ["Critical values are where the numerator is 0 or the denominator is 0.", `Numerator: ${m(`x = ${a}`)} and ${m(`x = ${b}`)}. Denominator: ${m(`x = ${c}`)}.`],
        correct: list([a, b, c]),
        wrong: [list([a, b]), list([-a, -b, -c]), list([c])],
      });
    },
  },
  {
    skill: "Count integer solutions",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b] = asc(distinct(r, 2, -9, 9));
      const closed = b - a < 2 || r.next() < 0.5;
      const count = closed ? b - a + 1 : b - a - 1;
      return numQ({
        prompt: `How many integers satisfy ${m(`${fac(a)}${fac(b)} ${closed ? "\\le" : "<"} 0`)}?`,
        solution: [`The product is ${closed ? "negative or 0" : "negative"} between the zeros: ${m(iv(a, b, closed, closed))}.`, `Count the integers from ${m(closed ? a : a + 1)} to ${m(closed ? b : b - 1)}: ${m(`${closed ? b : b - 1} - ${paren(closed ? a : a + 1)} + 1 = ${count}`)}`],
        answer: count,
        display: `${m(count)}: every integer in ${m(iv(a, b, closed, closed))}`,
      });
    },
  },
  {
    skill: "Find the largest integer solution",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b] = asc(distinct(r, 2, -9, 9));
      return numQ({
        prompt: `What is the largest integer ${m("x")} for which ${m(`-${fac(a)}${fac(b)} > 0`)}?`,
        solution: [`Multiply both sides by ${m("-1")} and reverse the inequality: ${m(`${fac(a)}${fac(b)} < 0`)}.`, `That product is negative between the zeros: ${m(iv(a, b))}.`, `The largest integer less than ${m(b)} is ${m(b - 1)}.`],
        answer: b - 1,
        display: `The solution is ${m(iv(a, b))}, so the largest integer is ${m(b - 1)}.`,
      });
    },
  },
  {
    skill: "Solve an inequality in context",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const a = r.int(1, 5);
      const b = a + r.int(3, 12);
      return mcQ(r, {
        prompt: `A bakery's weekly profit, in hundreds of dollars, is ${m(`P(x) = -${fac(a)}${fac(b)}`)}, where ${m("x")} is the price of a loaf in dollars. For which prices does the bakery make a profit (${m("P(x) > 0")})?`,
        solution: [`${m("P(x) = 0")} at ${m(`x = ${a}`)} and ${m(`x = ${b}`)}.`, `${m("P")} is a downward parabola (its leading coefficient is negative), so it is above 0 between its zeros.`, `At exactly $${a} or $${b} the profit is 0, not positive, so those prices are excluded.`],
        correct: `Prices between $${a} and $${b}, not including either`,
        wrong: [`Prices below $${a} or above $${b}`, `Prices above $${b} only`, `Prices between $${a} and $${b}, including both`],
      });
    },
  },
  {
    skill: "Find the error in a rational inequality",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(1, 8);
      const b = -r.int(1, 8);
      return writtenQ({
        prompt: `To solve ${m(`\\frac{${bin(a)}}{${bin(b)}} > 0`)}, Mia multiplied both sides by ${m(bin(b))} and got ${m(`x > ${a}`)}. Explain what went wrong and give the correct solution.`,
        model: `Multiplying by ${m(bin(b))} flips the inequality when ${m(bin(b))} is negative, so Mia lost the solutions with ${m(`x < ${b}`)}. Critical values ${m(b)} and ${m(a)}: the fraction is positive when both parts have the same sign. Solution: ${ivm(iv(-Infinity, b), iv(a, Infinity))}.`,
        rubric: "1 point: identifies that the sign of x - b is unknown, so multiplying can flip the inequality. 1 point: correct solution set in interval notation.",
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
