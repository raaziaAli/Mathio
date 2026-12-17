import { lessonTemplates, mcQ, numQ, writtenQ } from "@/lib/questions/builders";
import { lin, m } from "@/lib/questions/format";
import type { Rng } from "@/lib/questions/rng";
import type { QuestionTemplate } from "@/lib/questions/types";
import type { Pt } from "@/lib/figures/svg";
import { gridFigure, sharedFigure, triangleFigure, trianglePairFigure } from "./figures";
import { angleExpr, pt, solved } from "./util";

type XY = [number, number];
const P = (p: XY) => pt(p[0], p[1]);
const rule = (xs: string, ys: string) => m(`(x, y) \\to (${xs}, ${ys})`);
const plus = (v: string, k: number) => (k === 0 ? v : k > 0 ? `${v} + ${k}` : `${v} - ${-k}`);

/** A point with nonzero coordinates that are not equal or opposite, so every transformation gives a different image. */
function genericPoint(r: Rng, max = 8): XY {
  for (;;) {
    const x = r.nonzero(-max, max);
    const y = r.nonzero(-max, max);
    if (Math.abs(x) !== Math.abs(y)) return [x, y];
  }
}

/** A scalene triangle in quadrant I with small coordinates. */
function smallTriangle(r: Rng): [XY, XY, XY] {
  for (;;) {
    const t: [XY, XY, XY] = [
      [r.int(1, 3), r.int(1, 2)],
      [r.int(4, 6), r.int(1, 3)],
      [r.int(1, 5), r.int(4, 6)],
    ];
    const d = (a: XY, b: XY) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    const sides = new Set([d(t[0], t[1]), d(t[1], t[2]), d(t[2], t[0])]);
    const area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
    if (sides.size === 3 && Math.abs(area) >= 4) return t;
  }
}

const ROT = {
  90: (p: XY): XY => [-p[1], p[0]],
  180: (p: XY): XY => [-p[0], -p[1]],
  270: (p: XY): XY => [p[1], -p[0]],
};

// ───────────── Lesson 5: Translations and reflections ─────────────

const l5 = lessonTemplates("geo.l5", "geo-translations-reflections", [
  {
    skill: "Translate a point",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r, 7);
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-6, 6, [a]);
      return mcQ(r, {
        prompt: `Find the image of ${P(p)} under the translation ${rule(plus("x", a), plus("y", b))}.`,
        correct: P([p[0] + a, p[1] + b]),
        explain: `add ${m(a)} to ${m("x")} and ${m(b)} to ${m("y")}`,
        wrong: [P([p[0] + b, p[1] + a]), P([p[0] - a, p[1] - b]), P([p[0] + a, p[1] - b]), P([p[0] - a, p[1] + b])],
      });
    },
  },
  {
    skill: "Write a translation rule",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r, 6);
      const a = r.nonzero(-6, 6);
      const b = r.nonzero(-6, 6, [a, -a]);
      const q: XY = [p[0] + a, p[1] + b];
      return mcQ(r, {
        prompt: `A translation maps ${m("A")}${P(p)} to ${m("A'")}${P(q)}. Which rule describes the translation?`,
        correct: rule(plus("x", a), plus("y", b)),
        explain: `${m("x")} changes by ${m(a)} and ${m("y")} by ${m(b)}`,
        wrong: [rule(plus("x", -a), plus("y", -b)), rule(plus("x", b), plus("y", a)), rule(plus("x", a), plus("y", -b)), rule(plus("x", -a), plus("y", b))],
      });
    },
  },
  {
    skill: "Reflect across the x-axis",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      return mcQ(r, {
        prompt: `Reflect ${P(p)} across the ${m("x")}-axis. What is the image?`,
        correct: P([p[0], -p[1]]),
        explain: rule("x", "-y"),
        wrong: [P([-p[0], p[1]]), P([-p[0], -p[1]]), P([p[1], p[0]])],
      });
    },
  },
  {
    skill: "Reflect across the y-axis",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      return mcQ(r, {
        prompt: `Reflect ${P(p)} across the ${m("y")}-axis. What is the image?`,
        correct: P([-p[0], p[1]]),
        explain: rule("-x", "y"),
        wrong: [P([p[0], -p[1]]), P([-p[0], -p[1]]), P([p[1], p[0]])],
      });
    },
  },
  {
    skill: "Reflect across the line y = x",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      return mcQ(r, {
        prompt: `Reflect ${P(p)} across the line ${m("y = x")}. What is the image?`,
        correct: P([p[1], p[0]]),
        explain: rule("y", "x"),
        wrong: [P([-p[1], -p[0]]), P([-p[0], p[1]]), P([p[0], -p[1]]), P([-p[1], p[0]])],
      });
    },
  },
  {
    skill: "Reflect across a horizontal or vertical line",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r, 6);
      const vertical = r.next() < 0.5;
      const k = r.nonzero(-4, 4, [vertical ? p[0] : p[1]]);
      const lineTex = vertical ? `x = ${k}` : `y = ${k}`;
      const img: XY = vertical ? [2 * k - p[0], p[1]] : [p[0], 2 * k - p[1]];
      const wrong: XY[] = vertical
        ? [[-p[0], p[1]], [p[0], 2 * k - p[1]], [k - p[0], p[1]], [2 * k + p[0], p[1]]]
        : [[p[0], -p[1]], [2 * k - p[0], p[1]], [p[0], k - p[1]], [p[0], 2 * k + p[1]]];
      return mcQ(r, {
        prompt: `Reflect ${P(p)} across the line ${m(lineTex)}. What is the image?`,
        correct: P(img),
        explain: `the image is the same distance from the line on the other side`,
        wrong: wrong.map(P),
        figure: gridFigure({ points: [{ p, label: "P" }], lines: [vertical ? [[k, -8], [k, 8]] : [[-8, k], [8, k]]] }),
      });
    },
  },
  {
    skill: "Translate, then reflect",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      let p = genericPoint(r, 5);
      let a = r.nonzero(-4, 4);
      let b = r.nonzero(-4, 4, [a]);
      while (p[0] + a === 0 || p[1] + b === 0 || Math.abs(p[0] + a) === Math.abs(p[1] + b)) {
        p = genericPoint(r, 5);
        a = r.nonzero(-4, 4);
        b = r.nonzero(-4, 4, [a]);
      }
      const axis = r.pick(["x", "y"] as const);
      const t: XY = [p[0] + a, p[1] + b];
      const refl = (q: XY): XY => (axis === "x" ? [q[0], -q[1]] : [-q[0], q[1]]);
      const wrongFirst = refl(p);
      return mcQ(r, {
        prompt: `Point ${P(p)} is translated by ${rule(plus("x", a), plus("y", b))} and then reflected across the ${m(axis)}-axis. What is the final image?`,
        correct: P(refl(t)),
        explain: `translate first to get ${P(t)}, then reflect`,
        wrong: [P([wrongFirst[0] + a, wrongFirst[1] + b]), P(t), P(axis === "x" ? [-t[0], t[1]] : [t[0], -t[1]]), P([-t[0], -t[1]])],
      });
    },
  },
  {
    skill: "Identify a transformation from a graph",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const tri = smallTriangle(r);
      const kind = r.pick(["translation", "x", "y", "rot"] as const);
      const a = r.int(-7, -1);
      const b = r.int(-7, 1);
      const map = (p: XY): XY =>
        kind === "translation" ? [p[0] + a, p[1] + b] : kind === "x" ? [p[0], -p[1]] : kind === "y" ? [-p[0], p[1]] : [-p[0], -p[1]];
      const img = tri.map(map) as XY[];
      const names = {
        translation: "a translation",
        x: "a reflection across the x-axis",
        y: "a reflection across the y-axis",
        rot: "a rotation of 180° about the origin",
      };
      return mcQ(r, {
        prompt: `Which transformation maps ${m("\\triangle ABC")} to ${m("\\triangle A'B'C'")}?`,
        correct: names[kind],
        wrong: Object.values(names).filter((n) => n !== names[kind]),
        figure: gridFigure({
          range: 7,
          polygons: [
            { pts: tri, labels: ["A", "B", "C"], shaded: true },
            { pts: img, labels: ["A'", "B'", "C'"], dashed: true },
          ],
        }),
      });
    },
  },
  {
    skill: "Find the line of reflection",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const vertical = r.next() < 0.5;
      const k = r.nonzero(-5, 5);
      const d = r.int(1, 4);
      const other = r.int(-6, 6);
      const p: XY = vertical ? [k - d, other] : [other, k - d];
      const q: XY = vertical ? [k + d, other] : [other, k + d];
      const ans = vertical ? `x = ${k}` : `y = ${k}`;
      return mcQ(r, {
        prompt: `A reflection maps ${P(p)} to ${P(q)}. What is the line of reflection?`,
        correct: m(ans),
        explain: "the line of reflection passes through the midpoint of the point and its image",
        wrong: [vertical ? `y = ${k}` : `x = ${k}`, vertical ? `x = ${2 * k}` : `y = ${2 * k}`, vertical ? `x = ${d}` : `y = ${d}`, vertical ? "y = x" : "y = -x"].map(m),
      });
    },
  },
  {
    skill: "Rigid motions preserve length",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
      ] as const);
      const A = genericPoint(r, 4);
      const B: XY = [A[0] + a, A[1] + b];
      const move = r.pick([
        `reflected across the ${m("y")}-axis`,
        `translated by ${rule("x - 5", "y + 2")}`,
        `reflected across the line ${m("y = x")}`,
        `reflected across the ${m("x")}-axis and then translated 3 units up`,
      ]);
      return numQ({
        prompt: `Segment ${m("\\overline{AB}")} has endpoints ${m("A")}${P(A)} and ${m("B")}${P(B)}. It is ${move}. How long is the image ${m("\\overline{A'B'}")}?`,
        answer: c,
        display: `${m(`A'B' = AB = \\sqrt{${a}^2 + ${b}^2} = ${c}`)}; rigid motions keep lengths the same.`,
      });
    },
  },
  {
    skill: "Translate a vertex of a figure",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const tri = smallTriangle(r);
      const a = r.nonzero(-6, 2);
      const b = r.nonzero(-6, 2, [a]);
      const i = r.int(0, 2);
      const name = "ABC"[i];
      const v = tri[i];
      return mcQ(r, {
        prompt: `${m("\\triangle ABC")} is translated by ${rule(plus("x", a), plus("y", b))}. What are the coordinates of ${m(`${name}'`)}?`,
        correct: P([v[0] + a, v[1] + b]),
        wrong: [P([v[0] - a, v[1] - b]), P([v[0] + b, v[1] + a]), P([v[0] + a, v[1] - b]), P([a, b])],
        figure: gridFigure({ range: 7, polygons: [{ pts: tri, labels: ["A", "B", "C"], shaded: true }] }),
      });
    },
  },
  {
    skill: "Describe a sequence of transformations",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const tri = smallTriangle(r);
      const b = r.nonzero(-5, -1);
      const img = tri.map((p) => [-p[0], p[1] + b] as XY);
      return writtenQ({
        prompt: `${m("\\triangle ABC")} has vertices ${tri.map(P).join(", ")}. Its image ${m("\\triangle A'B'C'")} has vertices ${img.map(P).join(", ")}. Describe a sequence of transformations that maps ${m("\\triangle ABC")} onto ${m("\\triangle A'B'C'")}, and explain how you know your sequence works.`,
        model: `Reflect across the ${m("y")}-axis, ${rule("-x", "y")}, then translate ${-b} ${b === -1 ? "unit" : "units"} down, ${rule("x", plus("y", b))}. Checking ${m("A")}: ${P(tri[0])} ${m("\\to")} ${P([-tri[0][0], tri[0][1]])} ${m("\\to")} ${P(img[0])}, and the other vertices work the same way.`,
        rubric: "1 pt: a correct sequence (reflection plus translation, in either order with matching rules). 1 pt: checks the sequence on the vertices or explains with coordinates.",
        figure: gridFigure({
          range: 7,
          polygons: [
            { pts: tri, labels: ["A", "B", "C"], shaded: true },
            { pts: img, labels: ["A'", "B'", "C'"], dashed: true },
          ],
        }),
      });
    },
  },
]);

// ───────────── Lesson 6: Rotations ─────────────

const ROT_NAMES = { 90: "90° counterclockwise", 180: "180°", 270: "90° clockwise" } as const;

const l6 = lessonTemplates("geo.l6", "geo-rotations", [
  {
    skill: "Rotate 90° counterclockwise about the origin",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      return mcQ(r, {
        prompt: `Rotate ${P(p)} by ${m("90^\\circ")} counterclockwise about the origin. What is the image?`,
        correct: P(ROT[90](p)),
        explain: rule("-y", "x"),
        wrong: [P(ROT[270](p)), P([p[1], p[0]]), P(ROT[180](p)), P([-p[0], p[1]])],
      });
    },
  },
  {
    skill: "Rotate 180° about the origin",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      return mcQ(r, {
        prompt: `Rotate ${P(p)} by ${m("180^\\circ")} about the origin. What is the image?`,
        correct: P(ROT[180](p)),
        explain: rule("-x", "-y"),
        wrong: [P([-p[0], p[1]]), P([p[0], -p[1]]), P([-p[1], -p[0]]), P(ROT[90](p))],
      });
    },
  },
  {
    skill: "Rotate 90° clockwise (270° counterclockwise)",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      const phrase = r.pick([m("90^\\circ") + " clockwise", m("270^\\circ") + " counterclockwise"]);
      return mcQ(r, {
        prompt: `Rotate ${P(p)} by ${phrase} about the origin. What is the image?`,
        correct: P(ROT[270](p)),
        explain: rule("y", "-x"),
        wrong: [P(ROT[90](p)), P([p[1], p[0]]), P(ROT[180](p)), P([-p[1], -p[0]])],
      });
    },
  },
  {
    skill: "Identify a rotation from a point and its image",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      const k = r.pick([90, 180, 270] as const);
      return mcQ(r, {
        prompt: `A rotation about the origin maps ${P(p)} to ${P(ROT[k](p))}. Which rotation is it?`,
        correct: ROT_NAMES[k],
        wrong: [...Object.values(ROT_NAMES).filter((n) => n !== ROT_NAMES[k]), "45° counterclockwise"],
      });
    },
  },
  {
    skill: "Rotate a figure on the coordinate plane",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const tri = smallTriangle(r);
      const k = r.pick([90, 180, 270] as const);
      const i = r.int(0, 2);
      const v = tri[i];
      const others = ([90, 180, 270] as const).filter((n) => n !== k);
      return mcQ(r, {
        prompt: `${m("\\triangle ABC")} is rotated ${ROT_NAMES[k]} about the origin. What are the coordinates of ${m(`${"ABC"[i]}'`)}?`,
        correct: P(ROT[k](v)),
        wrong: [...others.map((n) => P(ROT[n](v))), P([v[1], v[0]]), P([-v[0], v[1]])],
        figure: gridFigure({ range: 7, polygons: [{ pts: tri, labels: ["A", "B", "C"], shaded: true }] }),
      });
    },
  },
  {
    skill: "Rotate about a point other than the origin",
    difficulty: 3,
    type: "mc",
    generate: (r) => {
      const c: XY = [r.nonzero(-3, 3), r.nonzero(-3, 3)];
      const rel = genericPoint(r, 4);
      const p: XY = [c[0] + rel[0], c[1] + rel[1]];
      const k = r.pick([90, 180] as const);
      const img = ROT[k](rel);
      const naive = ROT[k](p);
      return mcQ(r, {
        prompt: `Rotate ${P(p)} by ${k === 90 ? `${m("90^\\circ")} counterclockwise` : m("180^\\circ")} about the point ${P(c)}. What is the image?`,
        correct: P([c[0] + img[0], c[1] + img[1]]),
        explain: `relative to the center the point is ${P(rel)}, which rotates to ${P(img)}; add the center back`,
        wrong: [P(naive), P(img), P([c[0] - img[0], c[1] - img[1]]), P([c[0] + img[1], c[1] + img[0]])],
      });
    },
  },
  {
    skill: "Smallest rotation symmetry of a regular polygon",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [n, name] = r.pick([
        [3, "equilateral triangle"],
        [4, "square"],
        [5, "regular pentagon"],
        [6, "regular hexagon"],
        [8, "regular octagon"],
        [9, "regular nonagon"],
        [10, "regular decagon"],
        [12, "regular dodecagon (12 sides)"],
      ] as const);
      return numQ({
        prompt: `What is the smallest positive rotation, in degrees, that maps a ${name} onto itself?`,
        answer: 360 / n,
        display: m(`360^\\circ \\div ${n} = ${360 / n}^\\circ`),
      });
    },
  },
  {
    skill: "Which rotation maps a regular polygon onto itself?",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const [n, name] = r.pick([
        [5, "regular pentagon"],
        [6, "regular hexagon"],
        [8, "regular octagon"],
        [10, "regular decagon"],
        [12, "regular 12-gon"],
      ] as const);
      const step = 360 / n;
      const good = step * r.int(2, n - 1);
      const bad = [25, 35, 50, 70, 80, 100, 110, 130, 140, 160, 200, 220, 250, 260].filter((d) => d % step !== 0);
      return mcQ(r, {
        prompt: `Which rotation about its center maps a ${name} onto itself?`,
        correct: m(`${good}^\\circ`),
        wrong: r.shuffle(bad).map((d) => m(`${d}^\\circ`)),
      });
    },
  },
  {
    skill: "Count lines of symmetry",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const [name, n] = r.pick([
        ["an equilateral triangle", 3],
        ["a square", 4],
        ["a rectangle that is not a square", 2],
        ["a rhombus that is not a square", 2],
        ["a regular pentagon", 5],
        ["a regular hexagon", 6],
        ["an isosceles trapezoid", 1],
        ["a parallelogram that is not a rectangle or a rhombus", 0],
        ["a regular octagon", 8],
      ] as const);
      return numQ({ prompt: `How many lines of symmetry does ${name} have?`, answer: n });
    },
  },
  {
    skill: "Equivalent clockwise and counterclockwise rotations",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const a = r.int(2, 34) * 10;
      const cw = r.next() < 0.5;
      return numQ({
        prompt: `A rotation of ${m(`${a}^\\circ`)} ${cw ? "clockwise" : "counterclockwise"} about a point gives the same image as a rotation of how many degrees ${cw ? "counterclockwise" : "clockwise"}? Give an answer between 0 and 360.`,
        answer: 360 - a,
        display: m(`360 - ${a} = ${360 - a}^\\circ`),
      });
    },
  },
  {
    skill: "Two reflections make a rotation",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const p = genericPoint(r);
      const first = r.pick(["x", "y"] as const);
      const second = first === "x" ? "y" : "x";
      return mcQ(r, {
        prompt: `Point ${P(p)} is reflected across the ${m(first)}-axis, then across the ${m(second)}-axis. Which single transformation gives the same image?`,
        correct: "a rotation of 180° about the origin",
        wrong: ["a rotation of 90° counterclockwise about the origin", "a reflection across the line y = x", "a translation"],
      });
    },
  },
  {
    skill: "Rotations preserve distance from the center",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 6, 10],
      ] as const);
      const p: XY = [a * r.sign(), b * r.sign()];
      const k = r.pick([90, 180, 270] as const);
      return numQ({
        prompt: `Point ${m("P")}${P(p)} is rotated ${ROT_NAMES[k]} about the origin ${m("O")} to ${m("P'")}. Find the distance ${m("OP'")}.`,
        answer: c,
        display: `${m(`OP' = OP = \\sqrt{${a}^2 + ${b}^2} = ${c}`)}`,
      });
    },
  },
  {
    skill: "Verify a rotation",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const p = genericPoint(r, 6);
      const k = r.pick([90, 270] as const);
      const q = ROT[k](p);
      return writtenQ({
        prompt: `Lena says that ${P(q)} is the image of ${P(p)} after a ${m("90^\\circ")} counterclockwise rotation about the origin. Is she correct? Explain using the rotation rule or the distances and angle at the origin.`,
        model:
          k === 90
            ? `Yes. The rule for ${m("90^\\circ")} counterclockwise is ${rule("-y", "x")}, and ${P(p)} ${m("\\to")} ${P(q)}. Both points are the same distance from the origin and the segments to them are perpendicular.`
            : `No. The rule for ${m("90^\\circ")} counterclockwise is ${rule("-y", "x")}, which gives ${P(ROT[90](p))}. ${P(q)} is the image after a ${m("90^\\circ")} clockwise rotation.`,
        rubric: "1 pt: correct yes/no. 1 pt: justification with the rule, or with equal distances and a 90° counterclockwise turn.",
      });
    },
  },
]);

// ───────────── Lesson 7: Congruence and corresponding parts ─────────────

const NAME_POOLS = ["ABC", "DEF", "GHJ", "KLM", "PQR", "STU", "XYZ"];

/** Two triangle names and a random correspondence: tri1[i] ↔ tri2[perm[i]]. */
function congruencePair(r: Rng) {
  const [n1, n2] = r.shuffle(NAME_POOLS).slice(0, 2);
  const perm = r.shuffle([0, 1, 2]);
  const t2 = perm.map((i) => n2[i]).join("");
  return { t1: n1, t2, statement: m(`\\triangle ${n1} \\cong \\triangle ${t2}`) };
}
const side = (s: string, i: number, j: number) => `${s[i]}${s[j]}`;

const l7 = lessonTemplates("geo.l7", "geo-congruence", [
  {
    skill: "Find the corresponding side",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = congruencePair(r);
      const [i, j] = r.pick([
        [0, 1],
        [1, 2],
        [0, 2],
      ]);
      const sides = [side(c.t2, 0, 1), side(c.t2, 1, 2), side(c.t2, 0, 2)];
      const correct = side(c.t2, i, j);
      return mcQ(r, {
        prompt: `${c.statement}. Which side corresponds to ${m(`\\overline{${side(c.t1, i, j)}}`)}?`,
        correct: m(`\\overline{${correct}}`),
        wrong: [...sides.filter((s) => s !== correct), side(c.t1, i, j).split("").reverse().join("")].map((s) => m(`\\overline{${s}}`)),
      });
    },
  },
  {
    skill: "Find the corresponding angle",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const c = congruencePair(r);
      const i = r.int(0, 2);
      return mcQ(r, {
        prompt: `${c.statement}. Which angle is congruent to ${m(`\\angle ${c.t1[i]}`)}?`,
        correct: m(`\\angle ${c.t2[i]}`),
        wrong: [0, 1, 2].filter((k) => k !== i).map((k) => m(`\\angle ${c.t2[k]}`)).concat(m(`\\angle ${c.t1[(i + 1) % 3]}`)),
      });
    },
  },
  {
    skill: "Use corresponding sides to find a length",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const c = congruencePair(r);
      const lens = [r.int(5, 15), r.int(5, 15), r.int(5, 15)];
      const [i, j] = r.pick([
        [0, 1],
        [1, 2],
        [0, 2],
      ]);
      return numQ({
        prompt: `${c.statement}. ${m(`${side(c.t1, 0, 1)} = ${lens[0]}`)}, ${m(`${side(c.t1, 1, 2)} = ${lens[1]}`)} and ${m(`${side(c.t1, 0, 2)} = ${lens[2]}`)}. Find ${m(side(c.t2, i, j))}.`,
        answer: lens[i === 0 && j === 1 ? 0 : i === 1 ? 1 : 2],
        display: `${m(`\\overline{${side(c.t2, i, j)}}`)} corresponds to ${m(`\\overline{${side(c.t1, i, j)}}`)}, so it has length ${m(lens[i === 0 && j === 1 ? 0 : i === 1 ? 1 : 2])}`,
      });
    },
  },
  {
    skill: "Use corresponding angles to find an angle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = congruencePair(r);
      const a = r.int(30, 90);
      const b = r.int(25, 150 - a);
      const angles = [a, b, 180 - a - b];
      // Give one angle from each triangle; ask for an angle of the second triangle.
      const [g1, g2, ask] = r.shuffle([0, 1, 2]);
      return numQ({
        prompt: `${c.statement}. ${m(`m\\angle ${c.t1[g1]} = ${angles[g1]}^\\circ`)} and ${m(`m\\angle ${c.t2[g2]} = ${angles[g2]}^\\circ`)}. Find ${m(`m\\angle ${c.t2[ask]}`)}.`,
        answer: angles[ask],
        display: m(`180 - ${angles[g1]} - ${angles[g2]} = ${angles[ask]}^\\circ`),
      });
    },
  },
  {
    skill: "Corresponding sides: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = congruencePair(r);
      const x = r.int(2, 12);
      const a = r.int(2, 7);
      let k = r.int(1, 6);
      if (k === a) k++;
      const b = r.int(1, 9);
      const v = a * x + b;
      const [i, j] = r.pick([
        [0, 1],
        [1, 2],
        [0, 2],
      ]);
      return numQ({
        prompt: `${c.statement}. ${m(`${side(c.t1, i, j)} = ${lin(a, b)}`)} and ${m(`${side(c.t2, i, j)} = ${lin(k, v - k * x)}`)}. Find ${m("x")}.`,
        answer: x,
        display: solved("Corresponding sides are congruent", `${lin(a, b)} = ${lin(k, v - k * x)}`, x),
      });
    },
  },
  {
    skill: "Corresponding angles: find the angle measure",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const c = congruencePair(r);
      const x = r.int(3, 15);
      const v = r.int(30, 110);
      const a = r.int(2, 6);
      let k = r.int(1, 5);
      if (k === a) k++;
      const i = r.int(0, 2);
      return numQ({
        prompt: `${c.statement}. ${m(`m\\angle ${c.t1[i]} = ${angleExpr(a, v - a * x)}`)} and ${m(`m\\angle ${c.t2[i]} = ${angleExpr(k, v - k * x)}`)}. Find ${m(`m\\angle ${c.t1[i]}`)}.`,
        answer: v,
        display: `${m(`x = ${x}`)}, so the angle is ${m(`${v}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Transformations that preserve congruence",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const k = r.pick([2, 3, "\\tfrac{1}{2}"]);
      return mcQ(r, {
        prompt: "A triangle is moved by each sequence below. Which sequence does NOT always produce a congruent triangle?",
        correct: `a dilation by a scale factor of ${m(k)}, then a translation`,
        wrong: r.shuffle([
          `a rotation of ${m(`${r.pick([90, 180, 270])}^\\circ`)}, then a translation`,
          "a reflection across a line, then a rotation",
          "two translations in a row",
          "a reflection across the x-axis, then a reflection across the y-axis",
        ]),
      });
    },
  },
  {
    skill: "Write a congruence statement from a diagram",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const perm = r.shuffle([0, 1, 2]);
      const names2 = "PQR";
      // Second triangle is a mirror image; vertex perm[i] of the second matches vertex i of the first.
      const t1: [Pt, Pt, Pt] = [
        [0, 0],
        [6, 0],
        [1.5, 4],
      ];
      const mirror: Pt[] = t1.map((p) => [6 - p[0], p[1]]);
      const pos2: Pt[] = [];
      perm.forEach((k, i) => (pos2[k] = mirror[i]));
      const ticks1 = [1, 2, 3];
      const arcs1 = [1, 2, 3];
      const ticks2: number[] = [];
      const arcs2: number[] = [];
      for (let i = 0; i < 3; i++) {
        arcs2[perm[i]] = arcs1[i];
        // Side i of the first (from vertex i to i+1) maps to the side between perm[i] and perm[i+1].
        const a = perm[i];
        const b = perm[(i + 1) % 3];
        const idx = (a + 1) % 3 === b ? a : b;
        ticks2[idx] = ticks1[i];
      }
      const stmt = (p: number[]) => m(`\\triangle ABC \\cong \\triangle ${p.map((k) => names2[k]).join("")}`);
      const all = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
      ].filter((p) => p.join() !== perm.join());
      return mcQ(r, {
        prompt: "Use the markings to choose the correct congruence statement.",
        correct: stmt(perm),
        wrong: r.shuffle(all).map(stmt),
        figure: trianglePairFigure(t1, pos2 as [Pt, Pt, Pt], {
          names1: ["A", "B", "C"],
          names2: names2.split(""),
          sideTicks1: ticks1,
          sideTicks2: ticks2,
          arcs1,
          arcs2,
        }),
      });
    },
  },
  {
    skill: "Congruent quadrilaterals: find an angle",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      let angles: number[];
      do {
        angles = [r.int(60, 130), r.int(60, 130), r.int(60, 130)];
      } while (360 - angles[0] - angles[1] - angles[2] < 50 || 360 - angles[0] - angles[1] - angles[2] > 160);
      angles.push(360 - angles[0] - angles[1] - angles[2]);
      const ask = r.int(0, 3);
      const given = [0, 1, 2, 3].filter((i) => i !== ask);
      return numQ({
        prompt: `Quadrilateral ${m("ABCD \\cong WXYZ")}. ${given.map((i) => m(`m\\angle ${"ABCD"[i]} = ${angles[i]}^\\circ`)).join(", ")}. Find ${m(`m\\angle ${"WXYZ"[ask]}`)}.`,
        answer: angles[ask],
        display: `The angles of a quadrilateral add to ${m("360^\\circ")}: ${m(`${angles[ask]}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Use congruence to find a side, then a length",
    difficulty: 3,
    type: "numeric",
    generate: (r) => {
      const c = congruencePair(r);
      const x = r.int(3, 10);
      const a = r.int(2, 5);
      const k = a + r.int(1, 3);
      const b = r.int(1, 12);
      const v = a * x + b;
      return numQ({
        prompt: `${c.statement}. ${m(`${side(c.t1, 0, 1)} = ${lin(a, b)}`)} and ${m(`${side(c.t2, 0, 1)} = ${lin(k, v - k * x)}`)}. Find ${m(side(c.t2, 0, 1))}.`,
        answer: v,
        display: `${m(`x = ${x}`)}, so ${m(`${side(c.t2, 0, 1)} = ${v}`)}`,
      });
    },
  },
  {
    skill: "Properties preserved by rigid motions",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const ask = r.pick(["kept", "reflection"] as const);
      if (ask === "kept") {
        return mcQ(r, {
          prompt: "Which property is kept the same by every rigid motion?",
          correct: r.pick(["the measure of each angle", "the length of each side"]),
          wrong: ["the location of each vertex", "the direction the figure faces", "the slope of each side"],
        });
      }
      return mcQ(r, {
        prompt: `${m("\\triangle ABC")} is reflected across a line. Its vertices ${m("A, B, C")} go around clockwise. What is true about ${m("\\triangle A'B'C'")}?`,
        correct: "Its sides and angles match, and its vertices go around counterclockwise.",
        wrong: [
          "Its sides and angles match, and its vertices still go around clockwise.",
          "Its angles match, but its sides are longer.",
          "Its sides match, but its angles change.",
        ],
      });
    },
  },
  {
    skill: "Explain congruence with rigid motions",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const tri = smallTriangle(r);
      const k = r.pick([90, 180] as const);
      const a = r.nonzero(-3, 3);
      const img = tri.map((p) => {
        const q = ROT[k](p);
        return [q[0] + a, q[1]] as XY;
      });
      return writtenQ({
        prompt: `${m("\\triangle ABC")} has vertices ${tri.map(P).join(", ")}, and ${m("\\triangle DEF")} has vertices ${img.map(P).join(", ")}. Explain why the triangles are congruent by describing rigid motions that map one onto the other.`,
        model: `Rotate ${m("\\triangle ABC")} ${ROT_NAMES[k]} about the origin, then translate ${Math.abs(a)} ${Math.abs(a) === 1 ? "unit" : "units"} ${a > 0 ? "right" : "left"}. This maps ${m("A \\to D")}, ${m("B \\to E")}, ${m("C \\to F")}. Rigid motions keep lengths and angles, so the triangles are congruent.`,
        rubric: "1 pt: a correct sequence of rigid motions. 1 pt: states that rigid motions preserve lengths and angles, so the triangles are congruent.",
      });
    },
  },
]);

// ───────────── Lesson 8: Triangle congruence criteria ─────────────

type Crit = "SSS" | "SAS" | "ASA" | "AAS" | "HL" | "SSA" | "AAA";
const ANSWER_OF = (c: Crit) => (c === "SSA" || c === "AAA" ? "Not enough information" : c);
const CRIT_CHOICES = ["SSS", "SAS", "ASA", "AAS", "HL", "Not enough information"];

/** Givens for a criterion, using vertex indices 0, 1, 2 rotated by `s`. */
function givens(crit: Crit, t1: string, t2: string, s: number): string[] {
  const v = (i: number) => (i + s) % 3;
  const seg = (i: number, j: number) => m(`\\overline{${t1[v(i)]}${t1[v(j)]}} \\cong \\overline{${t2[v(i)]}${t2[v(j)]}}`);
  const ang = (i: number) => m(`\\angle ${t1[v(i)]} \\cong \\angle ${t2[v(i)]}`);
  switch (crit) {
    case "SSS":
      return [seg(0, 1), seg(1, 2), seg(2, 0)];
    case "SAS":
      return [seg(0, 1), ang(1), seg(1, 2)];
    case "ASA":
      return [ang(0), seg(0, 1), ang(1)];
    case "AAS":
      return [ang(0), ang(1), seg(1, 2)];
    case "HL":
      return [`${m(`\\angle ${t1[v(2)]}`)} and ${m(`\\angle ${t2[v(2)]}`)} are right angles`, seg(0, 1), seg(1, 2)];
    case "SSA":
      return [seg(0, 1), seg(1, 2), ang(0)];
    case "AAA":
      return [ang(0), ang(1), ang(2)];
  }
}

/** Tick and arc marks for the criteria diagram, indexed by vertex and by side (side i joins vertex i and i+1). */
function marks(crit: Crit, s: number) {
  const st = [0, 0, 0];
  const arcs = [0, 0, 0];
  const v = (i: number) => (i + s) % 3;
  const sideIdx = (i: number, j: number) => ((v(i) + 1) % 3 === v(j) ? v(i) : v(j));
  const S = (i: number, j: number, n: number) => (st[sideIdx(i, j)] = n);
  const A = (i: number, n: number) => (arcs[v(i)] = n);
  let right: number | undefined;
  switch (crit) {
    case "SSS":
      S(0, 1, 1);
      S(1, 2, 2);
      S(2, 0, 3);
      break;
    case "SAS":
      S(0, 1, 1);
      A(1, 1);
      S(1, 2, 2);
      break;
    case "ASA":
      A(0, 1);
      S(0, 1, 1);
      A(1, 2);
      break;
    case "AAS":
      A(0, 1);
      A(1, 2);
      S(1, 2, 1);
      break;
    case "HL":
      right = v(2);
      S(0, 1, 1);
      S(1, 2, 2);
      break;
    case "SSA":
      S(0, 1, 1);
      S(1, 2, 2);
      A(0, 1);
      break;
    case "AAA":
      A(0, 1);
      A(1, 2);
      A(2, 3);
      break;
  }
  return { st, arcs, right };
}

const l8 = lessonTemplates("geo.l8", "geo-triangle-congruence", [
  {
    skill: "Name the congruence criterion from given facts",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const crit = r.pick(["SSS", "SAS", "ASA", "AAS", "HL", "SSA", "AAA"] as const);
      const g = givens(crit, "ABC", "DEF", r.int(0, 2));
      const correct = ANSWER_OF(crit);
      return mcQ(r, {
        prompt: `In ${m("\\triangle ABC")} and ${m("\\triangle DEF")}: ${r.shuffle(g).join("; ")}. Which criterion proves ${m("\\triangle ABC \\cong \\triangle DEF")}?`,
        correct,
        wrong: r.shuffle(CRIT_CHOICES.filter((c) => c !== correct)),
      });
    },
  },
  {
    skill: "Name the congruence criterion from a diagram",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const crit = r.pick(["SSS", "SAS", "ASA", "AAS", "HL", "SSA"] as const);
      const s = r.int(0, 2);
      const mk = marks(crit, s);
      // A right triangle for HL, a scalene one otherwise; the copy is rotated and mirrored.
      const base: [Pt, Pt, Pt] =
        crit === "HL"
          ? ([
              [0, 0],
              [0, 0],
              [0, 0],
            ] as [Pt, Pt, Pt])
          : [
              [0, 0],
              [6, 0],
              [1.8, 3.6],
            ];
      if (crit === "HL") {
        const right = mk.right!;
        base[right] = [0, 0];
        base[(right + 1) % 3] = [5, 0];
        base[(right + 2) % 3] = [0, 3.5];
      }
      // The copy is rotated a quarter turn and mirrored, so students match parts by markings, not position.
      const copy = base.map((p) => [p[1] + 2, p[0]] as Pt) as [Pt, Pt, Pt];
      const correct = ANSWER_OF(crit);
      return mcQ(r, {
        prompt: `Which criterion, if any, proves the two triangles congruent from the markings shown?`,
        correct,
        wrong: r.shuffle(CRIT_CHOICES.filter((c) => c !== correct)),
        figure: trianglePairFigure(base, copy, {
          names1: ["A", "B", "C"],
          names2: ["D", "E", "F"],
          sideTicks1: mk.st,
          sideTicks2: mk.st,
          arcs1: mk.arcs,
          arcs2: mk.arcs,
          right1: mk.right,
          right2: mk.right,
        }),
      });
    },
  },
  {
    skill: "What else is needed for a criterion?",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const want = r.pick(["SAS", "ASA"] as const);
      const ang = (x: string, y: string) => m(`\\angle ${x} \\cong \\angle ${y}`);
      const seg = (x: string, y: string) => m(`\\overline{${x}} \\cong \\overline{${y}}`);
      if (want === "SAS") {
        return mcQ(r, {
          prompt: `${seg("AB", "DE")} and ${seg("BC", "EF")}. What else do you need to prove ${m("\\triangle ABC \\cong \\triangle DEF")} by SAS?`,
          correct: ang("B", "E"),
          wrong: [ang("A", "D"), ang("C", "F"), seg("AC", "DF")],
        });
      }
      return mcQ(r, {
        prompt: `${ang("A", "D")} and ${ang("B", "E")}. What else do you need to prove ${m("\\triangle ABC \\cong \\triangle DEF")} by ASA?`,
        correct: seg("AB", "DE"),
        wrong: [seg("BC", "EF"), seg("AC", "DF"), ang("C", "F")],
      });
    },
  },
  {
    skill: "Triangles that share a side",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      const kind = r.pick(["SSS", "SAS"] as const);
      const figure =
        kind === "SSS"
          ? sharedFigure("kite", { names: ["A", "B", "C", "D"], sideTicks: [[0, 1, 1], [0, 3, 1], [1, 2, 2], [3, 2, 2]] })
          : sharedFigure("kite", { names: ["A", "B", "C", "D"], sideTicks: [[0, 1, 1], [0, 3, 1]], arcs: [[0, 1, 2, 1], [0, 3, 2, 1]] });
      const correct = kind;
      return mcQ(r, {
        prompt: `Which criterion proves ${m("\\triangle ABC \\cong \\triangle ADC")}? (Remember that ${m("\\overline{AC}")} is a side of both triangles.)`,
        correct,
        wrong: ["SSS", "SAS", "ASA", "AAS", "Not enough information"].filter((c) => c !== correct),
        figure,
      });
    },
  },
  {
    skill: "Triangles with vertical angles",
    difficulty: 2,
    type: "mc",
    generate: (r) => {
      // Bowtie: A (0) top-left, B (1) bottom-left, E (2) center, C (3) top-right, D (4) bottom-right; AD and BC cross at E.
      const kind = r.pick(["SAS", "ASA", "AAS"] as const);
      const opts =
        kind === "SAS"
          ? { sideTicks: [[0, 2, 1], [2, 4, 1], [1, 2, 2], [2, 3, 2]] as Array<[number, number, number]> }
          : kind === "ASA"
            ? { sideTicks: [[0, 2, 1], [2, 4, 1]] as Array<[number, number, number]>, arcs: [[0, 1, 2, 1], [4, 3, 2, 1]] as Array<[number, number, number, number]> }
            : { sideTicks: [[0, 1, 1], [3, 4, 1]] as Array<[number, number, number]>, arcs: [[0, 1, 2, 1], [4, 3, 2, 1]] as Array<[number, number, number, number]> };
      const given =
        kind === "SAS"
          ? `${m("\\overline{AE} \\cong \\overline{DE}")} and ${m("\\overline{BE} \\cong \\overline{CE}")}`
          : kind === "ASA"
            ? `${m("\\angle A \\cong \\angle D")} and ${m("\\overline{AE} \\cong \\overline{DE}")}`
            : `${m("\\angle A \\cong \\angle D")} and ${m("\\overline{AB} \\cong \\overline{DC}")}`;
      return mcQ(r, {
        prompt: `${m("\\overline{AD}")} and ${m("\\overline{BC}")} intersect at ${m("E")}. ${given}. Which criterion proves ${m("\\triangle AEB \\cong \\triangle DEC")}?`,
        correct: kind,
        wrong: ["SSS", "SAS", "ASA", "AAS", "Not enough information"].filter((c) => c !== kind),
        figure: sharedFigure("bowtie", { names: ["A", "B", "E", "C", "D"], ...opts }),
      });
    },
  },
  {
    skill: "SSS with expressions: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(2, 10);
      const a = r.int(2, 6);
      let k = r.int(1, 5);
      if (k === a) k++;
      const v = a * x + r.int(1, 8);
      return numQ({
        prompt: `${m("\\triangle PQR \\cong \\triangle STU")} by SSS. ${m(`PQ = ${lin(a, v - a * x)}`)} and ${m(`ST = ${lin(k, v - k * x)}`)}. Find ${m("x")}.`,
        answer: x,
        display: solved("Corresponding sides are congruent", `${lin(a, v - a * x)} = ${lin(k, v - k * x)}`, x),
      });
    },
  },
  {
    skill: "HL: find a missing leg",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const [a, b, c] = r.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
        [9, 12, 15],
        [7, 24, 25],
      ] as const);
      return numQ({
        prompt: `Right triangles ${m("\\triangle ABC")} and ${m("\\triangle DEF")} have right angles at ${m("C")} and ${m("F")}. ${m(`AB = DE = ${c}`)} and ${m(`AC = DF = ${a}`)}. The triangles are congruent by HL. Find ${m("EF")}.`,
        answer: b,
        display: `HL; ${m(`EF = BC = \\sqrt{${c}^2 - ${a}^2} = ${b}`)}`,
        figure: triangleFigure(
          [
            [0, a],
            [b, 0],
            [0, 0],
          ],
          { names: ["A", "B", "C"], sides: [`${c}`, "", `${a}`], right: 2, width: 260, height: 190 },
        ),
      });
    },
  },
  {
    skill: "Isosceles triangle: find a base angle",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const vertex = r.int(10, 80) * 2;
      const base = (180 - vertex) / 2;
      return numQ({
        prompt: `In isosceles ${m("\\triangle ABC")}, ${m("AB = AC")} and ${m(`m\\angle A = ${vertex}^\\circ`)}. Find ${m("m\\angle B")}.`,
        answer: base,
        display: m(`(180 - ${vertex}) \\div 2 = ${base}^\\circ`),
        figure: triangleFigure(
          [
            [-Math.sin((vertex * Math.PI) / 360), 0],
            [0, Math.cos((vertex * Math.PI) / 360)],
            [Math.sin((vertex * Math.PI) / 360), 0],
          ],
          { names: ["B", "A", "C"], sideTicks: [1, 1, 0], angles: ["?", `${vertex}°`, ""] },
        ),
      });
    },
  },
  {
    skill: "Isosceles triangle: find the vertex angle",
    difficulty: 1,
    type: "numeric",
    generate: (r) => {
      const base = r.int(25, 85);
      return numQ({
        prompt: `An isosceles triangle has two congruent base angles that each measure ${m(`${base}^\\circ`)}. Find the vertex angle.`,
        answer: 180 - 2 * base,
        display: m(`180 - 2(${base}) = ${180 - 2 * base}^\\circ`),
      });
    },
  },
  {
    skill: "Isosceles triangle base angles: solve for x",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const base = r.int(30, 80);
      const x = r.int(3, 14);
      const a = r.int(2, 6);
      let k = r.int(1, 5);
      if (k === a) k++;
      return numQ({
        prompt: `In ${m("\\triangle XYZ")}, ${m("XY = XZ")}. ${m(`m\\angle Y = ${angleExpr(a, base - a * x)}`)} and ${m(`m\\angle Z = ${angleExpr(k, base - k * x)}`)}. Find ${m("m\\angle X")}.`,
        answer: 180 - 2 * base,
        display: `Base angles are congruent, so ${m(`x = ${x}`)}, each base angle is ${m(`${base}^\\circ`)}, and ${m(`m\\angle X = ${180 - 2 * base}^\\circ`)}`,
      });
    },
  },
  {
    skill: "Equilateral triangle: find the perimeter",
    difficulty: 2,
    type: "numeric",
    generate: (r) => {
      const x = r.int(2, 9);
      const a = r.int(2, 4);
      const k = a + r.int(1, 3);
      const v = a * x + r.int(1, 9);
      return numQ({
        prompt: `${m("\\triangle JKL")} is equilateral, with ${m(`JK = ${lin(a, v - a * x)}`)} and ${m(`KL = ${lin(k, v - k * x)}`)}. Find the perimeter of the triangle.`,
        answer: 3 * v,
        display: `${m(`x = ${x}`)}, each side is ${m(v)}, perimeter ${m(3 * v)}`,
      });
    },
  },
  {
    skill: "Which is not a congruence criterion?",
    difficulty: 1,
    type: "mc",
    generate: (r) => {
      const bad = r.pick(["SSA", "AAA"]);
      return mcQ(r, {
        prompt: "Which of these is NOT enough to prove two triangles congruent?",
        correct: bad,
        wrong: r.shuffle(["SSS", "SAS", "ASA", "AAS", "HL"]),
      });
    },
  },
  {
    skill: "Write a congruence proof",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const midpointOf = r.pick(["both", "one"] as const);
      return writtenQ({
        prompt:
          midpointOf === "both"
            ? `${m("\\overline{AD}")} and ${m("\\overline{BC}")} intersect at ${m("E")}, and ${m("E")} is the midpoint of both segments. Prove that ${m("\\triangle AEB \\cong \\triangle DEC")}. Give a reason for every statement.`
            : `${m("\\overline{AD}")} and ${m("\\overline{BC}")} intersect at ${m("E")}. ${m("E")} is the midpoint of ${m("\\overline{AD}")}, and ${m("\\angle A \\cong \\angle D")}. Prove that ${m("\\triangle AEB \\cong \\triangle DEC")}. Give a reason for every statement.`,
        model:
          midpointOf === "both"
            ? `${m("AE = DE")} and ${m("BE = CE")} (definition of midpoint). ${m("\\angle AEB \\cong \\angle DEC")} (vertical angles are congruent). So ${m("\\triangle AEB \\cong \\triangle DEC")} by SAS.`
            : `${m("\\angle A \\cong \\angle D")} (given). ${m("AE = DE")} (definition of midpoint). ${m("\\angle AEB \\cong \\angle DEC")} (vertical angles are congruent). So ${m("\\triangle AEB \\cong \\triangle DEC")} by ASA.`,
        rubric: "1 pt: three correct congruent parts with reasons (including vertical angles). 1 pt: names the correct criterion with the parts in the right arrangement.",
        points: 3,
        figure: sharedFigure("bowtie", { names: ["A", "B", "E", "C", "D"] }),
      });
    },
  },
  {
    skill: "Explain why SSA is not a criterion",
    difficulty: 3,
    type: "written",
    generate: (r) => {
      const a = r.pick([30, 35]);
      const s1 = r.pick([10, 12]);
      const s2 = s1 - r.pick([3, 4]);
      return writtenQ({
        prompt: `Two triangles each have a side of length ${m(s1)}, a side of length ${m(s2)}, and a ${m(`${a}^\\circ`)} angle that is NOT between those two sides (it is across from the side of length ${m(s2)}). Must the triangles be congruent? Explain, using a sketch if it helps.`,
        model: `No. Draw the ${m(`${a}^\\circ`)} angle with the side of length ${m(s1)} along one ray. A side of length ${m(s2)} from its far end can swing to meet the other ray in two different places, giving two different triangles that both fit the description. That is why SSA is not a congruence criterion.`,
        rubric: "1 pt: answers no. 1 pt: explains (or sketches) that the side of length " + s2 + " can meet the other ray in two places, making two different triangles.",
      });
    },
  },
]);

export const unit2Questions: QuestionTemplate[] = [...l5, ...l6, ...l7, ...l8];
