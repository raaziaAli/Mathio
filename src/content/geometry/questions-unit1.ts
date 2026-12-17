import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { lin, m, num, paren } from "@/lib/questions/format";
import { linearSteps } from "@/lib/questions/steps";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import { gridFigure, intersectingLinesFigure, raysFigure, segmentFigure, transversalFigure, triangleFigure, zigzagFigure } from "./figures";
import { angleExpr, equalSteps, evalStep, pt, rootSteps, rootTex, solved, sumSteps, triangleFromAngles } from "./util";

// ───────────── Lesson 1: Segments, midpoints and distance ─────────────

/** Random x and two linear expressions a·x + b with positive values at x. */
function twoPieces(r: Rng) {
  const x = r.int(2, 9);
  const a1 = r.int(2, 5);
  const a2 = r.int(1, 4);
  const b1 = r.int(-5, 9);
  const b2 = r.int(-5, 9);
  const v1 = a1 * x + b1;
  const v2 = a2 * x + b2;
  return { x, a1, b1, a2, b2, v1, v2 };
}

const l1 = lessonTemplates("geo.l1", "geo-distance-midpoint", [
  {
    skill: "Segment addition: solve for x",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      let p = twoPieces(r);
      while (p.v1 < 3 || p.v2 < 3) p = twoPieces(r);
      const total = p.v1 + p.v2;
      return numQ({
        solution: sumSteps("Segment addition says the two pieces add to the whole, AB + BC = AC", p.a1, p.b1, p.a2, p.b2, total),
        prompt: `Point ${m("B")} is between ${m("A")} and ${m("C")}. ${m(`AB = ${lin(p.a1, p.b1)}`)}, ${m(`BC = ${lin(p.a2, p.b2)}`)} and ${m(`AC = ${total}`)}. Find ${m("x")}.`,
        answer: p.x,
        display: solved("Segment addition", `(${lin(p.a1, p.b1)}) + (${lin(p.a2, p.b2)}) = ${total}`, p.x),
        figure: segmentFigure({ names: ["A", "B", "C"], at: [0, p.v1 / total, 1], above: [lin(p.a1, p.b1), lin(p.a2, p.b2)], below: `AC = ${total}` }),
      });
    },
  },
  {
    skill: "Segment addition: find a length",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      let p = twoPieces(r);
      while (p.v1 < 3 || p.v2 < 3) p = twoPieces(r);
      const total = p.v1 + p.v2;
      return numQ({
        solution: [...sumSteps("Segment addition: JK + KL = JL", p.a1, p.b1, p.a2, p.b2, total), evalStep("KL", p.a2, p.b2, p.x)],
        prompt: `Points ${m("J")}, ${m("K")} and ${m("L")} lie on a line in that order. ${m(`JK = ${lin(p.a1, p.b1)}`)}, ${m(`KL = ${lin(p.a2, p.b2)}`)} and ${m(`JL = ${total}`)}. Find ${m("KL")}.`,
        answer: p.v2,
        display: `${m(`x = ${p.x}`)}, so ${m(`KL = ${p.v2}`)}`,
        figure: segmentFigure({ names: ["J", "K", "L"], at: [0, p.v1 / total, 1], above: [lin(p.a1, p.b1), lin(p.a2, p.b2)], below: `JL = ${total}` }),
      });
    },
  },
  {
    skill: "Midpoint of a segment: find the whole length",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(2, 10);
      const a = r.int(2, 7);
      const c = r.int(1, 6);
      const ca = c === a ? c + 1 : c;
      const b = r.int(-6, 8);
      const half = a * x + b < 4 ? a * x + 6 : a * x + b;
      const bb = half - a * x;
      const d = half - ca * x;
      return numQ({
        solution: [...equalSteps("A midpoint splits a segment into two equal parts (AM = MB)", a, bb, ca, d), evalStep("AM", a, bb, x), `The whole segment is twice one half: ${m(`AB = 2(${half}) = ${2 * half}`)}`],
        prompt: `${m("M")} is the midpoint of ${m("\\overline{AB}")}. ${m(`AM = ${lin(a, bb)}`)} and ${m(`MB = ${lin(ca, d)}`)}. Find ${m("AB")}.`,
        answer: 2 * half,
        display: `${m(`x = ${x}`)}, ${m(`AM = MB = ${half}`)}, so ${m(`AB = ${2 * half}`)}`,
        figure: segmentFigure({ names: ["A", "M", "B"], at: [0, 0.5, 1], above: [lin(a, bb), lin(ca, d)], tickPairs: [0, 1] }),
      });
    },
  },
  {
    skill: "Midpoint formula",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const x1 = r.int(-9, 9);
      const y1 = r.int(-9, 9);
      const x2 = r.int(-9, 9);
      const y2 = r.nonzero(-9, 9, [y1]);
      const h = (n: number) => num(n / 2);
      return mcQ(r, {
        solution: [`Average the x-coordinates: ${m(`\\frac{${x1} + ${paren(x2)}}{2} = ${h(x1 + x2)}`)}`, `Average the y-coordinates: ${m(`\\frac{${y1} + ${paren(y2)}}{2} = ${h(y1 + y2)}`)}`, `The midpoint is ${pt(h(x1 + x2), h(y1 + y2))}.`],
        prompt: `Find the midpoint of the segment with endpoints ${pt(x1, y1)} and ${pt(x2, y2)}.`,
        correct: pt(h(x1 + x2), h(y1 + y2)),
        explain: "average the x-coordinates and average the y-coordinates",
        wrong: [pt(h(x2 - x1), h(y2 - y1)), pt(x1 + x2, y1 + y2), pt(h(y1 + y2), h(x1 + x2)), pt(h(x1 + y1), h(x2 + y2))],
      });
    },
  },
  {
    skill: "Find an endpoint from the midpoint",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const ax = r.int(-8, 8);
      const ay = r.int(-8, 8);
      const mx = r.int(-6, 6);
      const my = r.nonzero(-6, 6, [ay]);
      return mcQ(r, {
        solution: [`The midpoint is halfway, so ${m("B")} is as far past ${m("M")} as ${m("M")} is past ${m("A")}.`, `x: ${m("A")} to ${m("M")} changes by ${m(`${mx} - ${paren(ax)} = ${mx - ax}`)}, so ${m(`x_B = ${mx} + ${paren(mx - ax)} = ${2 * mx - ax}`)}`, `y: ${m("A")} to ${m("M")} changes by ${m(`${my} - ${paren(ay)} = ${my - ay}`)}, so ${m(`y_B = ${my} + ${paren(my - ay)} = ${2 * my - ay}`)}`, `Check: the midpoint of ${pt(ax, ay)} and ${pt(2 * mx - ax, 2 * my - ay)} is ${pt(mx, my)}.`],
        prompt: `${m("M")}${pt(mx, my)} is the midpoint of ${m("\\overline{AB}")}, and ${m("A")} is at ${pt(ax, ay)}. Find the coordinates of ${m("B")}.`,
        correct: pt(2 * mx - ax, 2 * my - ay),
        explain: `B is as far past M as M is past A: ${m(`(2(${mx}) - ${ax < 0 ? `(${ax})` : ax}, 2(${my}) - ${ay < 0 ? `(${ay})` : ay})`)}`,
        wrong: [pt(num((ax + mx) / 2), num((ay + my) / 2)), pt(mx - ax, my - ay), pt(2 * ax - mx, 2 * ay - my), pt(mx + ax, my + ay)],
      });
    },
  },
  {
    skill: "Midpoint on a number line",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(-15, 5);
      const b = r.int(a + 3, 20);
      return numQ({
        solution: [`The midpoint is the average of the endpoints: ${m(`\\frac{${a} + ${paren(b)}}{2} = \\frac{${a + b}}{2} = ${num((a + b) / 2)}`)}`, `Check: ${m(num((a + b) / 2))} is ${m(num((b - a) / 2))} units from each endpoint.`],
        prompt: `On a number line, point ${m("P")} is at ${m(a)} and point ${m("Q")} is at ${m(b)}. What is the coordinate of the midpoint of ${m("\\overline{PQ}")}?`,
        answer: num((a + b) / 2),
        display: `Average the coordinates: ${m(`\\frac{${a} + ${b < 0 ? `(${b})` : b}}{2} = ${num((a + b) / 2)}`)}`,
      });
    },
  },
  {
    skill: "Horizontal and vertical distance on a grid",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const horiz = r.next() < 0.5;
      const c = r.int(-6, 6);
      const p = r.int(-7, 0);
      const q = r.int(p + 2, 7);
      const A: [number, number] = horiz ? [p, c] : [c, p];
      const B: [number, number] = horiz ? [q, c] : [c, q];
      return numQ({
        solution: [`The points have the same ${horiz ? "y" : "x"}-coordinate, so the segment is ${horiz ? "horizontal" : "vertical"}.`, `Subtract the other coordinates: ${m(`${q} - ${paren(p)} = ${q - p}`)}`],
        prompt: `Find the distance between ${m("A")}${pt(A[0], A[1])} and ${m("B")}${pt(B[0], B[1])}.`,
        answer: q - p,
        display: `Count along the grid line: ${m(`${q} - ${p < 0 ? `(${p})` : p} = ${q - p}`)}`,
        figure: gridFigure({ points: [{ p: A, label: "A" }, { p: B, label: "B" }], segments: [[A, B]] }),
      });
    },
  },
  {
    skill: "Distance formula (whole-number answer)",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 6, 10],
        [9, 12, 15],
        [8, 15, 17],
        [12, 5, 13],
        [4, 3, 5],
      ] as const);
      const x1 = r.int(-8, 8);
      const y1 = r.int(-8, 8);
      const x2 = x1 + r.sign() * a;
      const y2 = y1 + r.sign() * b;
      return numQ({
        solution: [`Horizontal change: ${m(`|${x2} - ${paren(x1)}| = ${a}`)}. Vertical change: ${m(`|${y2} - ${paren(y1)}| = ${b}`)}`, `These are the legs of a right triangle, so ${m(`d = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${c}`)}`],
        prompt: `Find the distance between ${pt(x1, y1)} and ${pt(x2, y2)}.`,
        answer: c,
        display: `${m(`\\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}} = ${c}`)}`,
      });
    },
  },
  {
    skill: "Distance formula (round to the nearest tenth)",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      let dx = 0;
      let dy = 0;
      do {
        dx = r.int(1, 9);
        dy = r.int(1, 9);
      } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy)));
      const x1 = r.int(-6, 6);
      const y1 = r.int(-6, 6);
      const x2 = x1 + r.sign() * dx;
      const y2 = y1 + r.sign() * dy;
      const d = Math.round(Math.hypot(dx, dy) * 10) / 10;
      return numQ({
        solution: [`Horizontal change: ${m(dx)}. Vertical change: ${m(dy)}`, `${m(`d = \\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${dx * dx + dy * dy}} \\approx ${Math.hypot(dx, dy).toFixed(3)}`)}`, `Round to the nearest tenth: ${m(d.toFixed(1))}`],
        prompt: `Find the distance between ${pt(x1, y1)} and ${pt(x2, y2)}. Round to the nearest tenth.`,
        answer: d.toFixed(1),
        display: `${m(`\\sqrt{${dx * dx + dy * dy}} \\approx ${d.toFixed(1)}`)}`,
        tolerance: 0.051,
      });
    },
  },
  {
    skill: "Distance in simplest radical form",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      let dx = 0;
      let dy = 0;
      do {
        dx = r.int(1, 8);
        dy = r.int(1, 8);
      } while (dx === dy || Number.isInteger(Math.sqrt(dx * dx + dy * dy)));
      const x1 = r.int(-5, 5);
      const y1 = r.int(-5, 5);
      const x2 = x1 + r.sign() * dx;
      const y2 = y1 + r.sign() * dy;
      const n = dx * dx + dy * dy;
      return mcQ(r, {
        solution: [`Horizontal change: ${m(dx)}. Vertical change: ${m(dy)}`, `${m(`d = \\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${n}}`)}`, ...rootSteps(n)],
        prompt: `Find the exact distance between ${pt(x1, y1)} and ${pt(x2, y2)}. Write it in simplest radical form.`,
        correct: m(rootTex(n)),
        explain: m(`\\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${n}}${rootTex(n) === `\\sqrt{${n}}` ? "" : ` = ${rootTex(n)}`}`),
        wrong: [m(`${dx + dy}`), m(rootTex(dx + dy)), m(rootTex(Math.abs(dx * dx - dy * dy))), m(`${n}`)],
      });
    },
  },
  {
    skill: "Perimeter of a figure on the coordinate plane",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [4, 3, 5],
        [6, 8, 10],
        [8, 6, 10],
      ] as const);
      const x0 = r.int(-7, 7 - a);
      const y0 = r.int(-7, 7 - b);
      const A: [number, number] = [x0, y0];
      const B: [number, number] = [x0 + a, y0];
      const C: [number, number] = [x0, y0 + b];
      return numQ({
        solution: [`${m("\\overline{AB}")} is horizontal: ${m(`AB = ${a}`)}. ${m("\\overline{AC}")} is vertical: ${m(`AC = ${b}`)}`, `${m("\\overline{BC}")} is the hypotenuse of a right triangle: ${m(`BC = \\sqrt{${a}^2 + ${b}^2} = ${c}`)}`, `Perimeter: ${m(`${a} + ${b} + ${c} = ${a + b + c}`)}`],
        prompt: `Find the perimeter of triangle ${m("ABC")} with ${m("A")}${pt(...A)}, ${m("B")}${pt(...B)} and ${m("C")}${pt(...C)}.`,
        answer: a + b + c,
        display: `${m(`${a} + ${b} + ${c} = ${a + b + c}`)}`,
        figure: gridFigure({ polygons: [{ pts: [A, B, C], labels: ["A", "B", "C"], shaded: true }] }),
      });
    },
  },
  {
    skill: "Partition a segment in a given ratio",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const k = r.int(1, 3);
      const parts = k + 1;
      const ax = r.int(-8, 2);
      const ay = r.int(-8, 2);
      const bx = ax + parts * r.int(1, 4) * r.sign();
      const by = ay + parts * r.int(1, 3);
      const at = (t: number) => pt(num(ax + (bx - ax) * t), num(ay + (by - ay) * t));
      return mcQ(r, {
        solution: [`${m(`AP : PB = 1 : ${k}`)} cuts the segment into ${m(parts)} equal parts, and ${m("P")} is after the first one: ${m(`\\tfrac{1}{${parts}}`)} of the way from ${m("A")}.`, `The change from ${m("A")} to ${m("B")} is ${m(`(${bx - ax}, ${by - ay})`)}; ${m(`\\tfrac{1}{${parts}}`)} of it is ${m(`(${num((bx - ax) / parts)}, ${num((by - ay) / parts)})`)}`, `Add it to ${m("A")}: ${at(1 / parts)}`],
        prompt: `Point ${m("P")} is on ${m("\\overline{AB}")} with ${m("A")}${pt(ax, ay)} and ${m("B")}${pt(bx, by)}, so that ${m(`AP : PB = 1 : ${k}`)}. Find the coordinates of ${m("P")}.`,
        correct: at(1 / parts),
        explain: `${m("P")} is ${m(`\\tfrac{1}{${parts}}`)} of the way from ${m("A")} to ${m("B")}`,
        wrong: [at(k / parts), at(-1 / parts), at(0.5), at(1 + 1 / parts), pt(num(ay + (by - ay) / parts), num(ax + (bx - ax) / parts))],
      });
    },
  },
  {
    skill: "Explain a midpoint mistake",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const x1 = r.int(-8, 0);
      const y1 = r.int(1, 8);
      const x2 = r.int(2, 9);
      const y2 = r.int(-8, -1);
      return writtenQ({
        prompt: `Devon found the midpoint of ${pt(x1, y1)} and ${pt(x2, y2)} by computing ${m(`\\left(\\frac{${x2} - ${x1 < 0 ? `(${x1})` : x1}}{2}, \\frac{${y2} - ${y1}}{2}\\right)`)}. Explain Devon's mistake and find the correct midpoint.`,
        model: `Devon subtracted the coordinates, which finds half the change, not the middle. The midpoint averages the coordinates: ${pt(num((x1 + x2) / 2), num((y1 + y2) / 2))}.`,
        rubric: "1 pt: explains that the coordinates must be added (averaged), not subtracted. 1 pt: correct midpoint.",
      });
    },
  },
  {
    skill: "Connect the distance formula to the Pythagorean Theorem",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
      ] as const);
      const x1 = r.int(-6, 2);
      const y1 = r.int(-6, 2);
      return writtenQ({
        prompt: `Find the distance between ${pt(x1, y1)} and ${pt(x1 + a, y1 + b)} by drawing a right triangle. Label the legs, and explain how your work matches the distance formula.`,
        model: `The legs are ${m(a)} (horizontal) and ${m(b)} (vertical). By the Pythagorean Theorem, ${m(`d^2 = ${a}^2 + ${b}^2 = ${c * c}`)}, so ${m(`d = ${c}`)}. The distance formula does the same thing: the horizontal change ${m("|x_2 - x_1|")} and the vertical change ${m("|y_2 - y_1|")} are the legs.`,
        rubric: "1 pt: correct legs and distance. 1 pt: explains that the coordinate differences are the legs of a right triangle.",
      });
    },
  },
]);

// ───────────── Lesson 2: Angle pairs ─────────────

/** Two expressions a·x + b and c·x + d that are equal at x (a ≠ c), both equal to `value`. */
function equalExprs(r: Rng, value: number, x: number) {
  const a = r.int(2, 6);
  let c = r.int(1, 5);
  if (c === a) c = a + 1;
  return { a, b: value - a * x, c, d: value - c * x };
}

/** Two expressions whose values at x add to `total`; returns the expressions and their values. */
function sumExprs(r: Rng, total: number, x: number) {
  const v1 = r.int(Math.round(total * 0.2), Math.round(total * 0.75));
  const v2 = total - v1;
  const a = r.int(2, 5);
  const c = r.int(1, 4);
  return { a, b: v1 - a * x, c, d: v2 - c * x, v1, v2 };
}

const l2 = lessonTemplates("geo.l2", "geo-angle-pairs", [
  {
    skill: "Find a complement",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(5, 85);
      return numQ({ prompt: `Find the measure of the complement of a ${m(`${a}^\\circ`)} angle.`, answer: 90 - a, display: m(`${90 - a}^\\circ`), solution: [`Complementary angles add to 90°.`, m(`90 - ${a} = ${90 - a}^\\circ`)] });
    },
  },
  {
    skill: "Find a supplement",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(5, 175);
      return numQ({ prompt: `Find the measure of the supplement of a ${m(`${a}^\\circ`)} angle.`, answer: 180 - a, display: m(`${180 - a}^\\circ`), solution: [`Supplementary angles add to 180°.`, m(`180 - ${a} = ${180 - a}^\\circ`)] });
    },
  },
  {
    skill: "Vertical angles: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const v = r.int(30, 150);
      const x = r.int(3, 18);
      const e = equalExprs(r, v, x);
      const L1 = angleExpr(e.a, e.b);
      const L2 = angleExpr(e.c, e.d);
      return numQ({
        solution: equalSteps("Vertical angles are congruent", e.a, e.b, e.c, e.d),
        prompt: `Two lines intersect. A pair of vertical angles measure ${m(L1)} and ${m(L2)}. Find ${m("x")}.`,
        answer: x,
        display: solved("Vertical angles are congruent", `${lin(e.a, e.b)} = ${lin(e.c, e.d)}`, x),
        figure: intersectingLinesFigure(v, [plainAngle(e.a, e.b), "", plainAngle(e.c, e.d), ""]),
      });
    },
  },
  {
    skill: "Linear pair: find an angle measure",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(4, 20);
      const s = sumExprs(r, 180, x);
      return numQ({
        solution: [...sumSteps("The angles of a linear pair add to 180°", s.a, s.b, s.c, s.d, 180), evalStep("\\text{first angle}", s.a, s.b, x, true)],
        prompt: `Two angles form a linear pair. One measures ${m(angleExpr(s.a, s.b))} and the other measures ${m(angleExpr(s.c, s.d))}. Find the measure of the first angle.`,
        answer: s.v1,
        display: `${m(`x = ${x}`)}, so the angle is ${m(`${s.v1}^\\circ`)}`,
        figure: intersectingLinesFigure(s.v1, [plainAngle(s.a, s.b), plainAngle(s.c, s.d), "", ""]),
      });
    },
  },
  {
    skill: "Angle addition postulate",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(3, 15);
      const total = r.int(9, 16) * 10;
      const s = sumExprs(r, total, x);
      return numQ({
        solution: [...sumSteps("Angle addition: m∠ABD + m∠DBC = m∠ABC", s.a, s.b, s.c, s.d, total), evalStep("m\\angle ABD", s.a, s.b, x, true)],
        prompt: `Point ${m("D")} is in the interior of ${m("\\angle ABC")}. ${m(`m\\angle ABD = ${angleExpr(s.a, s.b)}`)}, ${m(`m\\angle DBC = ${angleExpr(s.c, s.d)}`)} and ${m(`m\\angle ABC = ${total}^\\circ`)}. Find ${m("m\\angle ABD")}.`,
        answer: s.v1,
        display: `${m(`x = ${x}`)}, so ${m(`m\\angle ABD = ${s.v1}^\\circ`)}`,
        figure: raysFigure([15, 15 + Math.min(0.72, Math.max(0.28, s.v2 / total)) * 150, 165], ["B", "C", "D", "A"], [plainAngle(s.c, s.d), plainAngle(s.a, s.b)]),
      });
    },
  },
  {
    skill: "Angle bisector: find the whole angle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const half = r.int(15, 80);
      const x = r.int(3, 14);
      const e = equalExprs(r, half, x);
      return numQ({
        solution: [...equalSteps("A bisector splits the angle into two congruent angles", e.a, e.b, e.c, e.d), evalStep("m\\angle ABD", e.a, e.b, x, true), `The whole angle is twice that: ${m(`m\\angle ABC = 2(${half}) = ${2 * half}^\\circ`)}`],
        prompt: `${m("\\overrightarrow{BD}")} bisects ${m("\\angle ABC")}. ${m(`m\\angle ABD = ${angleExpr(e.a, e.b)}`)} and ${m(`m\\angle DBC = ${angleExpr(e.c, e.d)}`)}. Find ${m("m\\angle ABC")}.`,
        answer: 2 * half,
        display: `${m(`x = ${x}`)}, each half is ${m(`${half}^\\circ`)}, so ${m(`m\\angle ABC = ${2 * half}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Identify vertical angles and linear pairs",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const theta = r.int(35, 145);
      const i = r.int(1, 4);
      const vertical = r.next() < 0.5;
      const j = vertical ? ((i + 1) % 4) + 1 : (i % 4) + 1;
      return mcQ(r, {
        solution: vertical ? ["Vertical angles are the two angles across from each other where two lines cross.", `${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are across from each other, so they are vertical angles (and congruent).`] : ["A linear pair is two angles side by side whose outer sides form a straight line.", `${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} share a side and together make a straight line, so they form a linear pair (and add to 180°).`],
        prompt: `Two lines intersect as shown. How are ${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} related?`,
        correct: vertical ? "They are vertical angles." : "They form a linear pair.",
        explain: vertical ? "they are opposite each other where the lines cross" : "they are next to each other and their outer sides form a line",
        wrong: vertical
          ? ["They form a linear pair.", "They are complementary angles.", "They are corresponding angles."]
          : ["They are vertical angles.", "They are complementary angles.", "They are corresponding angles."],
        figure: intersectingLinesFigure(theta),
      });
    },
  },
  {
    skill: "Complementary angles: find an angle measure",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(3, 12);
      const s = sumExprs(r, 90, x);
      return numQ({
        solution: [...sumSteps("Complementary angles add to 90°", s.a, s.b, s.c, s.d, 90), evalStep("\\text{first}", s.a, s.b, x, true), evalStep("\\text{second}", s.c, s.d, x, true), `The larger angle is ${m(`${Math.max(s.v1, s.v2)}^\\circ`)}.`],
        prompt: `Two angles are complementary. They measure ${m(angleExpr(s.a, s.b))} and ${m(angleExpr(s.c, s.d))}. Find the measure of the larger angle.`,
        answer: Math.max(s.v1, s.v2),
        display: `${m(`x = ${x}`)}; the angles are ${m(`${s.v1}^\\circ`)} and ${m(`${s.v2}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Supplement as a multiple of the complement",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const k = r.pick([3, 4, 6, 7, 10]);
      const x = (90 * k - 180) / (k - 1);
      return numQ({
        solution: [`Call the angle ${m("x")}. Its complement is ${m("90 - x")} and its supplement is ${m("180 - x")}.`, `Write the sentence as an equation: ${m(`180 - x = ${k}(90 - x)`)}`, `Distribute: ${m(`180 - x = ${90 * k} - ${k}x`)}`, `Add ${m(`${k}x`)} and subtract 180 on both sides: ${m(`${k - 1}x = ${90 * k - 180}`)}`, `Divide by ${m(k - 1)}: ${m(`x = ${x}^\\circ`)}`, `Check: complement ${m(90 - x)}, supplement ${m(180 - x)}, and ${m(`${k} \\cdot ${90 - x} = ${180 - x}`)}.`],
        prompt: `The supplement of an angle is ${k} times its complement. Find the measure of the angle.`,
        answer: x,
        display: `${m(`180 - x = ${k}(90 - x)`)}, so ${m(`x = ${x}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Classify an angle",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["acute", "right", "obtuse", "straight"] as const);
      const a = kind === "acute" ? r.int(5, 85) : kind === "right" ? 90 : kind === "obtuse" ? r.int(95, 175) : 180;
      const names = { acute: "acute", right: "right", obtuse: "obtuse", straight: "straight" };
      return mcQ(r, {
        solution: ["Acute: less than 90°. Right: exactly 90°. Obtuse: between 90° and 180°. Straight: exactly 180°.", `${m(`${a}^\\circ`)} is ${names[kind]}.`],
        prompt: `How do you classify an angle that measures ${m(`${a}^\\circ`)}?`,
        correct: names[kind],
        wrong: Object.values(names).filter((n) => n !== names[kind]),
      });
    },
  },
  {
    skill: "Adjacent angles that form a right angle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(3, 12);
      const s = sumExprs(r, 90, x);
      return numQ({
        solution: sumSteps("The two angles fill the right angle, so they add to 90°", s.a, s.b, s.c, s.d, 90),
        prompt: `${m("\\angle PQR")} is a right angle, and ${m("S")} is in its interior. ${m(`m\\angle PQS = ${angleExpr(s.a, s.b)}`)} and ${m(`m\\angle SQR = ${angleExpr(s.c, s.d)}`)}. Find ${m("x")}.`,
        answer: x,
        display: solved("The two angles make up the right angle", `(${lin(s.a, s.b)}) + (${lin(s.c, s.d)}) = 90`, x),
        figure: raysFigure([20, 20 + Math.min(0.62, Math.max(0.38, s.v2 / 90)) * 90, 110], ["Q", "R", "S", "P"], [plainAngle(s.c, s.d), plainAngle(s.a, s.b)]),
      });
    },
  },
  {
    skill: "Explain why vertical angles are congruent",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(25, 155);
      return writtenQ({
        prompt: `Two lines intersect, forming ${m("\\angle 1")}, ${m("\\angle 2")}, ${m("\\angle 3")} and ${m("\\angle 4")} in order around the point. ${m(`m\\angle 1 = ${a}^\\circ`)}. Find ${m("m\\angle 3")}, and explain why ${m("\\angle 1 \\cong \\angle 3")} for any measure of ${m("\\angle 1")}.`,
        model: `${m(`m\\angle 2 = 180 - ${a} = ${180 - a}^\\circ`)} (linear pair), so ${m(`m\\angle 3 = 180 - ${180 - a} = ${a}^\\circ`)}. In general ${m("\\angle 1 + \\angle 2 = 180")} and ${m("\\angle 3 + \\angle 2 = 180")}, so ${m("\\angle 1 = \\angle 3")}: both are ${m("180 - m\\angle 2")}.`,
        rubric: "1 pt: correct measure using linear pairs. 1 pt: general argument that both angles are supplementary to the same angle.",
      });
    },
  },
]);

/** Angle expression as plain text for figures: "(3x + 5)°". */
function plainAngle(a: number, b: number): string {
  return `(${lin(a, b)})°`;
}

// ───────────── Lesson 3: Parallel lines and transversals ─────────────

type Rel = "corresponding" | "alternate interior" | "alternate exterior" | "same-side interior" | "vertical";
const PAIRS: Record<Rel, Array<[number, number]>> = {
  corresponding: [
    [1, 5],
    [2, 6],
    [3, 7],
    [4, 8],
  ],
  "alternate interior": [
    [3, 6],
    [4, 5],
  ],
  "alternate exterior": [
    [1, 8],
    [2, 7],
  ],
  "same-side interior": [
    [3, 5],
    [4, 6],
  ],
  vertical: [
    [1, 4],
    [2, 3],
    [5, 8],
    [6, 7],
  ],
};
const REL_DEF: Record<Rel, string> = {
  corresponding: "Corresponding angles are in the same position at each intersection (for example, both above the line and to the right of the transversal).",
  "alternate interior": "Alternate interior angles are between the two lines, on opposite sides of the transversal.",
  "alternate exterior": "Alternate exterior angles are outside the two lines, on opposite sides of the transversal.",
  "same-side interior": "Same-side interior angles are between the two lines, on the same side of the transversal.",
  vertical: "Vertical angles are across from each other at the same intersection.",
};
const REL_TEXT: Record<Rel, string> = {
  corresponding: "corresponding angles",
  "alternate interior": "alternate interior angles",
  "alternate exterior": "alternate exterior angles",
  "same-side interior": "same-side interior angles",
  vertical: "vertical angles",
};
/** In the transversal figure, angles 2, 3, 6, 7 equal theta and angles 1, 4, 5, 8 equal 180 - theta. */
const sizeOf = (n: number, theta: number) => ([2, 3, 6, 7].includes(n) ? theta : 180 - theta);
const thetaFor = (r: Rng) => r.pick([r.int(50, 72), r.int(108, 130)]);
const ordered = (p: [number, number], r: Rng): [number, number] => (r.next() < 0.5 ? p : [p[1], p[0]]);

const l3 = lessonTemplates("geo.l3", "geo-parallel-lines", [
  {
    skill: "Name the angle pair relationship",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const rel = r.pick(["corresponding", "alternate interior", "alternate exterior", "same-side interior"] as const);
      const [i, j] = ordered(r.pick(PAIRS[rel]), r);
      const others = (Object.keys(REL_TEXT) as Rel[]).filter((k) => k !== rel).map((k) => REL_TEXT[k]);
      return mcQ(r, {
        solution: [REL_DEF[rel], `${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} fit this description, so they are ${REL_TEXT[rel]}.`],
        prompt: `Lines ${m("m")} and ${m("n")} are cut by transversal ${m("t")}. How are ${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} related?`,
        correct: REL_TEXT[rel],
        wrong: r.shuffle(others),
        figure: transversalFigure(thetaFor(r)),
      });
    },
  },
  {
    skill: "Use parallel lines to find an angle",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const theta = thetaFor(r);
      const i = r.int(1, 8);
      const j = r.nonzero(1, 8, [i]);
      const vi = sizeOf(i, theta);
      const vj = sizeOf(j, theta);
      return numQ({
        solution: [`With parallel lines, all eight angles come in just two sizes: four acute angles that are equal, and four obtuse angles that are equal. An acute and an obtuse angle add to 180°.`, vi === vj ? `${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are the same size (both ${vi < 90 ? "acute" : "obtuse"}), so ${m(`m\\angle ${j} = ${vj}^\\circ`)}.` : `One of ${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} is acute and the other is obtuse, so they are supplementary: ${m(`m\\angle ${j} = 180 - ${vi} = ${vj}^\\circ`)}.`],
        prompt: `${m("m \\parallel n")}. If ${m(`m\\angle ${i} = ${vi}^\\circ`)}, find ${m(`m\\angle ${j}`)}.`,
        answer: vj,
        display: m(`${vj}^\\circ`),
        figure: transversalFigure(theta, { [i]: `${vi}°`, [j]: "?" }, [i, j]),
      });
    },
  },
  {
    skill: "Corresponding angles: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const theta = thetaFor(r);
      const [i, j] = ordered(r.pick(PAIRS.corresponding), r);
      const v = sizeOf(i, theta);
      const x = r.int(3, 16);
      const e = equalExprs(r, v, x);
      return numQ({
        solution: equalSteps(`${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are corresponding angles, which are congruent when lines are parallel`, e.a, e.b, e.c, e.d),
        prompt: `${m("m \\parallel n")}. ${m(`m\\angle ${i} = ${angleExpr(e.a, e.b)}`)} and ${m(`m\\angle ${j} = ${angleExpr(e.c, e.d)}`)}. Find ${m("x")}.`,
        answer: x,
        display: solved("Corresponding angles are congruent", `${lin(e.a, e.b)} = ${lin(e.c, e.d)}`, x),
        figure: transversalFigure(theta, { [i]: plainAngle(e.a, e.b), [j]: plainAngle(e.c, e.d) }, [i, j]),
      });
    },
  },
  {
    skill: "Alternate interior angles: find the angle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const theta = thetaFor(r);
      const [i, j] = ordered(r.pick(PAIRS["alternate interior"]), r);
      const v = sizeOf(i, theta);
      const x = r.int(3, 16);
      const e = equalExprs(r, v, x);
      return numQ({
        solution: [...equalSteps(`${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are alternate interior angles, which are congruent when lines are parallel`, e.a, e.b, e.c, e.d), evalStep(`m\\angle ${i}`, e.a, e.b, x, true)],
        prompt: `${m("m \\parallel n")}. ${m(`m\\angle ${i} = ${angleExpr(e.a, e.b)}`)} and ${m(`m\\angle ${j} = ${angleExpr(e.c, e.d)}`)}. Find ${m(`m\\angle ${i}`)}.`,
        answer: v,
        display: `${m(`x = ${x}`)}, so ${m(`m\\angle ${i} = ${v}^\\circ`)}`,
        figure: transversalFigure(theta, { [i]: plainAngle(e.a, e.b), [j]: plainAngle(e.c, e.d) }, [i, j]),
      });
    },
  },
  {
    skill: "Same-side interior angles: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const theta = thetaFor(r);
      const [i, j] = r.pick(PAIRS["same-side interior"]);
      const x = r.int(4, 15);
      const vi = sizeOf(i, theta);
      const a = r.int(2, 6);
      const c = r.int(1, 5);
      const b = vi - a * x;
      const d = 180 - vi - c * x;
      return numQ({
        solution: sumSteps(`${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are same-side interior angles, which add to 180° when lines are parallel`, a, b, c, d, 180),
        prompt: `${m("m \\parallel n")}. ${m(`m\\angle ${i} = ${angleExpr(a, b)}`)} and ${m(`m\\angle ${j} = ${angleExpr(c, d)}`)}. Find ${m("x")}.`,
        answer: x,
        display: solved("Same-side interior angles are supplementary", `(${lin(a, b)}) + (${lin(c, d)}) = 180`, x),
        figure: transversalFigure(theta, { [i]: plainAngle(a, b), [j]: plainAngle(c, d) }, [i, j]),
      });
    },
  },
  {
    skill: "Alternate exterior angles: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const theta = thetaFor(r);
      const [i, j] = ordered(r.pick(PAIRS["alternate exterior"]), r);
      const v = sizeOf(i, theta);
      const x = r.int(3, 16);
      const e = equalExprs(r, v, x);
      return numQ({
        solution: equalSteps(`${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are alternate exterior angles, which are congruent when lines are parallel`, e.a, e.b, e.c, e.d),
        prompt: `${m("m \\parallel n")}. ${m(`m\\angle ${i} = ${angleExpr(e.a, e.b)}`)} and ${m(`m\\angle ${j} = ${angleExpr(e.c, e.d)}`)}. Find ${m("x")}.`,
        answer: x,
        display: solved("Alternate exterior angles are congruent", `${lin(e.a, e.b)} = ${lin(e.c, e.d)}`, x),
        figure: transversalFigure(theta, { [i]: plainAngle(e.a, e.b), [j]: plainAngle(e.c, e.d) }, [i, j]),
      });
    },
  },
  {
    skill: "Decide whether lines are parallel",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const rel = r.pick(["alternate interior", "corresponding", "same-side interior"] as const);
      const [i, j] = r.pick(PAIRS[rel]);
      const a = r.nonzero(40, 140, [90]);
      const parallel = r.next() < 0.5;
      const supp = rel === "same-side interior";
      const target = supp ? 180 - a : a;
      const b = parallel ? target : target + r.pick([-6, -4, -2, 2, 4, 6]);
      const word = REL_TEXT[rel];
      const yes = supp ? `Yes, because the ${word} are supplementary.` : `Yes, because the ${word} are congruent.`;
      const no = supp ? `No, because the ${word} are not supplementary.` : `No, because the ${word} are not congruent.`;
      const yesWrong = supp ? `Yes, because the ${word} are congruent.` : `Yes, because the ${word} are supplementary.`;
      return mcQ(r, {
        solution: [supp ? "Lines are parallel exactly when same-side interior angles are supplementary (add to 180°)." : `Lines are parallel exactly when ${word} are congruent.`, supp ? `${m(`${a} + ${b} = ${a + b}`)}, which ${parallel ? "is" : "is not"} 180.` : `${m(`${a}^\\circ`)} and ${m(`${b}^\\circ`)} ${parallel ? "are" : "are not"} equal.`, parallel ? "So the lines are parallel." : "So the lines are not parallel."],
        prompt: `Lines ${m("\\ell")} and ${m("k")} are cut by a transversal. ${m(`\\angle ${i}`)} and ${m(`\\angle ${j}`)} are ${word}, with ${m(`m\\angle ${i} = ${a}^\\circ`)} and ${m(`m\\angle ${j} = ${b}^\\circ`)}. Are lines ${m("\\ell")} and ${m("k")} parallel?`,
        correct: parallel ? yes : no,
        wrong: parallel ? [no, yesWrong, "There is not enough information to decide."] : [yes, yesWrong, "There is not enough information to decide."],
      });
    },
  },
  {
    skill: "Name an angle with a given relationship",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const rel = r.pick(["corresponding", "alternate interior", "alternate exterior", "same-side interior"] as const);
      const [i, j] = ordered(r.pick(PAIRS[rel]), r);
      const wrong = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => n !== i && n !== j);
      return mcQ(r, {
        solution: [REL_DEF[rel], `The angle that fits with ${m(`\\angle ${i}`)} is ${m(`\\angle ${j}`)}.`],
        prompt: `Which angle and ${m(`\\angle ${i}`)} are ${REL_TEXT[rel]}?`,
        correct: m(`\\angle ${j}`),
        wrong: r.shuffle(wrong).map((n) => m(`\\angle ${n}`)),
        figure: transversalFigure(thetaFor(r)),
      });
    },
  },
  {
    skill: "Angle between parallel lines at a bend",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const a = r.int(25, 60);
      const b = r.int(25, 60);
      return numQ({
        solution: [`Draw a third line through the bend, parallel to ${m("m")} and ${m("n")}. It splits ${m("x")} into two parts.`, `The top part and the ${m(`${a}^\\circ`)} angle are alternate interior angles, so the top part is ${m(`${a}^\\circ`)}.`, `The bottom part and the ${m(`${b}^\\circ`)} angle are alternate interior angles, so the bottom part is ${m(`${b}^\\circ`)}.`, `${m(`x = ${a} + ${b} = ${a + b}`)}`],
        prompt: `Lines ${m("m")} and ${m("n")} are parallel. A path bends at a point between them, making a ${m(`${a}^\\circ`)} angle with ${m("m")} and a ${m(`${b}^\\circ`)} angle with ${m("n")}, as shown. Find ${m("x")}.`,
        answer: a + b,
        display: `Draw a third parallel line through the bend: ${m(`x = ${a} + ${b} = ${a + b}`)}`,
        figure: zigzagFigure(a, b, [`${a}°`, `${b}°`, "x°"]),
      });
    },
  },
  {
    skill: "Find an angle from two expressions (supplementary pair)",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const theta = thetaFor(r);
      const i = r.pick([1, 4, 5, 8]);
      const j = r.pick([2, 3, 6, 7]);
      const x = r.int(4, 14);
      const vi = sizeOf(i, theta);
      const vj = sizeOf(j, theta);
      const a = r.int(2, 6);
      const c = r.int(1, 5);
      return numQ({
        solution: [`One of these angles is acute and the other obtuse, so they are supplementary (they add to 180°).`, ...sumSteps("Set up the equation", a, vi - a * x, c, vj - c * x, 180), evalStep(`m\\angle ${j}`, c, vj - c * x, x, true)],
        prompt: `${m("m \\parallel n")}. ${m(`m\\angle ${i} = ${angleExpr(a, vi - a * x)}`)} and ${m(`m\\angle ${j} = ${angleExpr(c, vj - c * x)}`)}. Find ${m(`m\\angle ${j}`)}.`,
        answer: vj,
        display: `The angles are supplementary, so ${m(`x = ${x}`)} and ${m(`m\\angle ${j} = ${vj}^\\circ`)}`,
        figure: transversalFigure(theta, { [i]: plainAngle(a, vi - a * x), [j]: plainAngle(c, vj - c * x) }, [i, j]),
      });
    },
  },
  {
    skill: "Which angles must be supplementary?",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const A = [1, 4, 5, 8];
      const B = [2, 3, 6, 7];
      const pairOf = (xs: number[], ys: number[]) => {
        const p = r.pick(xs);
        const q = r.pick(ys.filter((y) => y !== p));
        return m(`\\angle ${Math.min(p, q)} \\text{ and } \\angle ${Math.max(p, q)}`);
      };
      const correct = pairOf(A, B);
      const wrong = [pairOf(A, A), pairOf(B, B), pairOf(A, A), pairOf(B, B), pairOf(B, B)];
      return mcQ(r, {
        solution: ["With parallel lines the eight angles come in two sizes: four acute ones that are all equal and four obtuse ones that are all equal.", "Two angles must be supplementary when one is acute and the other is obtuse. Two angles of the same size are not supplementary unless they are right angles.", `${correct} are one acute and one obtuse angle.`],
        prompt: `${m("m \\parallel n")}, and none of the angles is a right angle. Which pair of angles must be supplementary?`,
        correct,
        wrong,
        figure: transversalFigure(thetaFor(r)),
      });
    },
  },
  {
    skill: "Explain why same-side interior angles are supplementary",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const theta = thetaFor(r);
      return writtenQ({
        prompt: `${m("m \\parallel n")} and ${m(`m\\angle 3 = ${sizeOf(3, theta)}^\\circ`)}. Find ${m("m\\angle 5")}, and explain why ${m("\\angle 3")} and ${m("\\angle 5")} are supplementary no matter what the measure of ${m("\\angle 3")} is.`,
        model: `${m(`m\\angle 5 = ${sizeOf(5, theta)}^\\circ`)}. ${m("\\angle 3 \\cong \\angle 7")} because they are corresponding angles, and ${m("\\angle 5")} and ${m("\\angle 7")} form a linear pair, so ${m("m\\angle 5 + m\\angle 3 = m\\angle 5 + m\\angle 7 = 180^\\circ")}.`,
        rubric: "1 pt: correct measure. 1 pt: valid reasoning that uses a congruent angle pair (corresponding or alternate interior) plus a linear pair.",
        figure: transversalFigure(theta),
      });
    },
  },
]);

// ───────────── Lesson 4: Triangle angle sum and exterior angles ─────────────

const l4 = lessonTemplates("geo.l4", "geo-triangle-angles", [
  {
    skill: "Find the third angle of a triangle",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(25, 100);
      const b = r.int(20, 155 - a);
      const c = 180 - a - b;
      return numQ({
        solution: [`The angles of a triangle add to 180°.`, `${m(`m\\angle C = 180 - ${a} - ${b} = ${c}^\\circ`)}`],
        prompt: `In ${m("\\triangle ABC")}, ${m(`m\\angle A = ${a}^\\circ`)} and ${m(`m\\angle B = ${b}^\\circ`)}. Find ${m("m\\angle C")}.`,
        answer: c,
        display: m(`180 - ${a} - ${b} = ${c}^\\circ`),
        figure: triangleFigure(triangleFromAngles(a, b), { names: ["A", "B", "C"], angles: [`${a}°`, `${b}°`, "?"] }),
      });
    },
  },
  {
    skill: "Triangle angle sum with expressions",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      let k = 2;
      let c = 0;
      let x = 0;
      do {
        k = r.int(2, 4);
        c = r.int(-20, 30);
        x = (180 - c) / (k + 2);
      } while (!Number.isInteger(x) || x + c <= 5);
      const angles = [x, k * x, x + c];
      return numQ({
        solution: [`The angles add to 180°: ${m(`x + ${k}x + (${lin(1, c)}) = 180`)}`, `Combine like terms: ${m(`${lin(k + 2, c)} = 180`)}`, ...linearSteps(k + 2, c, 0, 180), `The angles are ${angles.map((v) => m(`${v}^\\circ`)).join(", ")}; the largest is ${m(`${Math.max(...angles)}^\\circ`)}.`],
        prompt: `The angles of a triangle measure ${m("x^\\circ")}, ${m(`${k}x^\\circ`)} and ${m(angleExpr(1, c))}. Find the measure of the largest angle.`,
        answer: Math.max(...angles),
        display: `${m(`x = ${x}`)}; the angles are ${angles.map((v) => m(`${v}^\\circ`)).join(", ")}`,
      });
    },
  },
  {
    skill: "Exterior angle theorem: find the exterior angle",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(25, 80);
      const b = r.int(25, 80);
      return numQ({
        solution: [`An exterior angle equals the sum of the two remote interior angles (the two angles not next to it).`, `${m(`${a} + ${b} = ${a + b}^\\circ`)}`, `Check: ${m(`m\\angle C = ${180 - a - b}^\\circ`)}, and ${m(`180 - ${180 - a - b} = ${a + b}`)}.`],
        prompt: `In ${m("\\triangle ABC")}, ${m(`m\\angle A = ${a}^\\circ`)} and ${m(`m\\angle B = ${b}^\\circ`)}. Side ${m("\\overline{AC}")} is extended past ${m("C")}. Find the measure of the exterior angle at ${m("C")}.`,
        answer: a + b,
        display: m(`${a} + ${b} = ${a + b}^\\circ`),
        figure: triangleFigure(triangleFromAngles(a, b), { names: ["A", "B", "C"], angles: [`${a}°`, `${b}°`, ""], exterior: { from: 0, through: 2, label: "?" } }),
      });
    },
  },
  {
    skill: "Exterior angle theorem: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(4, 15);
      const a = r.int(30, 75);
      const ext = r.int(a + 30, Math.min(a + 85, 160));
      const b = ext - a;
      const p = r.int(2, 6);
      const q = r.nonzero(1, 5, [p]); // p = q would make the equation an identity
      return numQ({
        solution: [`Exterior angle theorem: the exterior angle at ${m("C")} equals ${m("m\\angle A + m\\angle B")}.`, `${m(`${a} + (${lin(q, b - q * x)}) = ${lin(p, ext - p * x)}`)}`, `Combine the numbers on the left: ${m(`${lin(q, a + b - q * x)} = ${lin(p, ext - p * x)}`)}`, ...linearSteps(q, a + b - q * x, p, ext - p * x)],
        prompt: `In ${m("\\triangle ABC")}, ${m(`m\\angle A = ${a}^\\circ`)}, ${m(`m\\angle B = ${angleExpr(q, b - q * x)}`)}, and the exterior angle at ${m("C")} measures ${m(angleExpr(p, ext - p * x))}. Find ${m("x")}.`,
        answer: x,
        display: `${m(`${a} + (${lin(q, b - q * x)}) = ${lin(p, ext - p * x)}`)}, so ${m(`x = ${x}`)}`,
        figure: triangleFigure(triangleFromAngles(a, b), { names: ["A", "B", "C"], angles: [`${a}°`, plainAngle(q, b - q * x), ""], exterior: { from: 0, through: 2, label: plainAngle(p, ext - p * x) }, width: 360 }),
      });
    },
  },
  {
    skill: "Classify a triangle by its angles",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["acute", "right", "obtuse", "equiangular"] as const);
      let a = 60;
      let b = 60;
      if (kind === "right") {
        a = r.int(20, 70);
        b = 90 - a;
        if (r.next() < 0.5) b = 90;
      } else if (kind === "obtuse") {
        a = r.int(95, 140);
        b = r.int(10, 170 - a);
      } else if (kind === "acute") {
        do {
          a = r.int(35, 85);
          b = r.int(35, 85);
        } while (180 - a - b >= 90 || 180 - a - b <= 0 || (a === 60 && b === 60));
      }
      return mcQ(r, {
        solution: [`The third angle is ${m(`180 - ${a} - ${b} = ${180 - a - b}^\\circ`)}.`, kind === "equiangular" ? "All three angles are 60°, so the triangle is equiangular (and acute)." : kind === "right" ? "One angle is exactly 90°, so the triangle is right." : kind === "obtuse" ? "One angle is greater than 90°, so the triangle is obtuse." : "All three angles are less than 90°, so the triangle is acute."],
        prompt: `Two angles of a triangle measure ${m(`${a}^\\circ`)} and ${m(`${b}^\\circ`)}. Classify the triangle by its angles.`,
        correct: kind,
        // An equiangular triangle is also acute, so "acute" is never offered against it.
        wrong: ["acute", "right", "obtuse", "equiangular"].filter((k) => k !== kind && !(kind === "equiangular" && k === "acute")),
      });
    },
  },
  {
    skill: "Classify a triangle by its sides",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["scalene", "isosceles", "equilateral"] as const);
      const s = r.int(4, 12);
      let sides: number[];
      if (kind === "equilateral") sides = [s, s, s];
      else if (kind === "isosceles") sides = r.shuffle([s, s, r.nonzero(Math.ceil(s / 2), 2 * s - 1, [s])]);
      else {
        const t = r.nonzero(s + 1, s + 5);
        sides = r.shuffle([s, t, r.nonzero(t - s + 1, s + t - 1, [s, t])]);
      }
      return mcQ(r, {
        solution: ["Scalene: no sides equal. Isosceles: at least two sides equal. Equilateral: all three sides equal.", kind === "equilateral" ? "All three sides are equal, so it is equilateral." : kind === "isosceles" ? "Exactly two sides are equal, so it is isosceles." : "No two sides are equal, so it is scalene."],
        prompt: `A triangle has sides of length ${sides.map((v) => m(v)).join(", ")}. Classify the triangle by its sides.`,
        correct: kind,
        // An equilateral triangle is also isosceles, so "isosceles" is never offered against it.
        wrong: ["scalene", "isosceles", "equilateral", "right"].filter((k) => k !== kind && !(kind === "equilateral" && k === "isosceles")),
      });
    },
  },
  {
    skill: "Acute angles of a right triangle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(3, 12);
      const s = sumExprs(r, 90, x);
      return numQ({
        solution: sumSteps("The right angle uses 90° of the 180°, so the two acute angles add to 90°", s.a, s.b, s.c, s.d, 90),
        prompt: `The two acute angles of a right triangle measure ${m(angleExpr(s.a, s.b))} and ${m(angleExpr(s.c, s.d))}. Find ${m("x")}.`,
        answer: x,
        display: solved("The acute angles of a right triangle are complementary", `(${lin(s.a, s.b)}) + (${lin(s.c, s.d)}) = 90`, x),
        figure: triangleFigure(triangleFromAngles(90, s.v1), { right: 0, angles: ["", plainAngle(s.a, s.b), plainAngle(s.c, s.d)], width: 340 }),
      });
    },
  },
  {
    skill: "Angles in a given ratio",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      let ratio: number[];
      do {
        ratio = [r.int(1, 5), r.int(1, 6), r.int(2, 7)];
      } while (180 % (ratio[0] + ratio[1] + ratio[2]) !== 0 || new Set(ratio).size < 2);
      const k = 180 / (ratio[0] + ratio[1] + ratio[2]);
      const term = (v: number) => (v === 1 ? "x" : `${v}x`);
      return numQ({
        solution: [`Write the angles as ${ratio.map((v) => m(term(v))).join(", ")}.`, `They add to 180°: ${m(`${ratio[0] + ratio[1] + ratio[2]}x = 180`)}, so ${m(`x = ${k}`)}.`, `The angles are ${ratio.map((v) => m(`${v * k}^\\circ`)).join(", ")}; the largest is ${m(`${Math.max(...ratio) * k}^\\circ`)}.`],
        prompt: `The angles of a triangle are in the ratio ${m(ratio.join(" : "))}. Find the measure of the largest angle.`,
        answer: Math.max(...ratio) * k,
        display: `${m(`${ratio.map(term).join(" + ")} = 180`)} gives ${m(`x = ${k}`)}; largest angle ${m(`${Math.max(...ratio) * k}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Decide whether angles can form a triangle",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const ok = r.next() < 0.5;
      const a = r.int(20, 100);
      const b = r.int(20, 150 - a);
      const c = ok ? 180 - a - b : 180 - a - b + r.pick([-15, -10, -5, 5, 10, 15]);
      const sum = a + b + c;
      return mcQ(r, {
        solution: ["The three angles of every triangle add to exactly 180°.", `${m(`${a} + ${b} + ${c} = ${sum}`)}`, ok ? "The sum is 180°, so these angles can form a triangle." : `The sum is ${sum}°, not 180°, so no triangle has these angles.`],
        prompt: `Can a triangle have angles measuring ${m(`${a}^\\circ`)}, ${m(`${b}^\\circ`)} and ${m(`${c}^\\circ`)}?`,
        correct: ok ? "Yes, because the angles add to 180°." : `No, because the angles add to ${sum}°, not 180°.`,
        wrong: ok
          ? [`No, because the angles add to ${sum + 10}°, not 180°.`, "No, because the angles must all be equal.", "No, because a triangle needs a right angle."]
          : ["Yes, because the angles add to 180°.", "Yes, because every angle is less than 180°.", "Yes, because any three angles can form a triangle."],
      });
    },
  },
  {
    skill: "Sum of exterior angles",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const e1 = r.int(100, 150);
      const e2 = r.int(100, 150);
      return numQ({
        solution: ["At each vertex, the interior and exterior angles form a linear pair, so the three pairs add to 3 × 180° = 540°.", "The interior angles use 180° of that, so the three exterior angles add to 360°.", `${m(`360 - ${e1} - ${e2} = ${360 - e1 - e2}^\\circ`)}`],
        prompt: `A triangle has one exterior angle at each vertex. Two of them measure ${m(`${e1}^\\circ`)} and ${m(`${e2}^\\circ`)}. Find the measure of the third exterior angle.`,
        answer: 360 - e1 - e2,
        display: `The exterior angles add to ${m("360^\\circ")}: ${m(`360 - ${e1} - ${e2} = ${360 - e1 - e2}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Use an exterior angle to find an interior angle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const a = r.int(30, 70);
      const b = r.int(30, 80);
      return numQ({
        solution: [`The exterior angle at ${m("C")} equals ${m("m\\angle A + m\\angle B")}.`, `${m(`${a} + m\\angle B = ${a + b}`)}, so ${m(`m\\angle B = ${a + b} - ${a} = ${b}^\\circ`)}`],
        prompt: `In ${m("\\triangle ABC")}, ${m(`m\\angle A = ${a}^\\circ`)}, and the exterior angle at ${m("C")} measures ${m(`${a + b}^\\circ`)}. Find ${m("m\\angle B")}.`,
        answer: b,
        display: m(`${a + b} - ${a} = ${b}^\\circ`),
        figure: triangleFigure(triangleFromAngles(a, b), { names: ["A", "B", "C"], angles: [`${a}°`, "?", ""], exterior: { from: 0, through: 2, label: `${a + b}°` } }),
      });
    },
  },
  {
    skill: "Explain the exterior angle theorem",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.int(30, 70);
      const b = r.int(30, 70);
      return writtenQ({
        prompt: `In ${m("\\triangle ABC")}, ${m(`m\\angle A = ${a}^\\circ`)} and ${m(`m\\angle B = ${b}^\\circ`)}. Find the exterior angle at ${m("C")} in two different ways, and explain why the exterior angle always equals ${m("m\\angle A + m\\angle B")}.`,
        model: `Way 1: ${m(`m\\angle C = 180 - ${a} - ${b} = ${180 - a - b}^\\circ`)}, so the exterior angle is ${m(`180 - ${180 - a - b} = ${a + b}^\\circ`)}. Way 2: ${m(`${a} + ${b} = ${a + b}^\\circ`)}. In general, the exterior angle and ${m("\\angle C")} add to ${m("180^\\circ")}, and so do ${m("\\angle A + \\angle B + \\angle C")}, so the exterior angle equals ${m("\\angle A + \\angle B")}.`,
        rubric: "1 pt: correct exterior angle. 1 pt: general explanation using the angle sum and the linear pair.",
      });
    },
  },
  {
    skill: "Critique a claim about triangle angles",
    difficulty: 2,
    type: "written",
    generate: (r) => {
      const a = r.int(95, 120);
      return writtenQ({
        prompt: `Priya says a triangle can have one angle of ${m(`${a}^\\circ`)} and another angle of ${m(`${180 - a + r.int(5, 20)}^\\circ`)}. Is she right? Explain.`,
        model: `No. Those two angles already add to more than ${m("180^\\circ")}, so there is nothing left for the third angle. The angles of a triangle add to exactly ${m("180^\\circ")}.`,
        rubric: "1 pt: says no. 1 pt: explains using the 180° angle sum.",
      });
    },
  },
]);

export const unit1Questions: QuestionTemplate[] = [...l1, ...l2, ...l3, ...l4];
