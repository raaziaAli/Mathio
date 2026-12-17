/** Diagram builders for the Geometry course, built on the shared SVG toolkit. */
import {
  type Pt,
  add,
  angleArc,
  arrowhead,
  centroid,
  coordinatePlane,
  dir,
  dot,
  fit,
  fitScale,
  line,
  polygon,
  ray,
  rightAngle,
  scale,
  segment,
  sideLabel,
  sub,
  svg,
  text,
  ticks,
  unit,
  vertexLabel,
} from "@/lib/figures/svg";

/**
 * Where to put a label inside the angle at v between directions ua and ub (unit vectors),
 * far enough out that text of `chars` characters clears both sides.
 */
function labelInAngle(v: Pt, ua: Pt, ub: Pt, chars: number, min = 22): Pt {
  const bis = unit(add(ua, ub));
  const halfW = chars * 3.6 + 2;
  const halfH = 8;
  // Move out along the bisector until the label's box clears both sides of the angle.
  let need = min;
  for (const side of [ua, ub]) {
    const n: Pt = [-side[1], side[0]];
    const towardLabel = Math.abs(n[0] * bis[0] + n[1] * bis[1]) || 0.2;
    need = Math.max(need, (halfW * Math.abs(n[0]) + halfH * Math.abs(n[1]) + 3) / towardLabel);
  }
  return add(v, scale(bis, Math.min(need, 80)));
}

/**
 * Points on a segment, left to right. `at` gives each point's position from 0 to 1;
 * `above` labels the pieces between consecutive points; `below` labels the whole segment.
 */
export function segmentFigure(opts: { names: string[]; at: number[]; above?: string[]; below?: string; tickPairs?: number[] }): string {
  const W = 340;
  const x = (t: number) => 25 + t * (W - 50);
  const y = 44;
  const parts = [segment([x(0), y], [x(1), y])];
  opts.names.forEach((n, i) => {
    parts.push(dot([x(opts.at[i]), y]), text([x(opts.at[i]), y + 18], n));
  });
  opts.above?.forEach((s, i) => {
    if (s) parts.push(text([(x(opts.at[i]) + x(opts.at[i + 1])) / 2, y - 16], s, { size: 13 }));
  });
  opts.tickPairs?.forEach((i) => parts.push(ticks([x(opts.at[i]), y], [x(opts.at[i + 1]), y], 1)));
  if (opts.below) {
    const yb = y + 38;
    parts.push(
      segment([x(0), yb], [x(1), yb], { width: 1 }),
      arrowhead([x(0.5), yb], [x(0), yb], 6),
      arrowhead([x(0.5), yb], [x(1), yb], 6),
      `<rect x="${W / 2 - 50}" y="${yb - 10}" width="100" height="20" fill="white" stroke="none"/>`,
      text([W / 2, yb], opts.below, { size: 13 }),
    );
  }
  return svg(W, opts.below ? 100 : 72, parts, `Segment with points ${opts.names.join(", ")}`);
}

/**
 * Two lines crossing at a point; the first is horizontal, the second makes `theta` degrees with it.
 * Angles are numbered 1–4 counterclockwise starting from the upper right, unless labels are given.
 */
export function intersectingLinesFigure(theta: number, labels: string[] = ["1", "2", "3", "4"]): string {
  const c: Pt = [150, 95];
  const R = 120;
  const dirs = [0, theta, 180, 180 + theta].map((d) => add(c, scale(dir(d), R)));
  const parts = [line(dirs[2], dirs[0]), line(dirs[3], dirs[1]), dot(c)];
  for (let i = 0; i < 4; i++) {
    const a = dirs[i];
    const b = dirs[(i + 1) % 4];
    if (!labels[i]) continue;
    if (!/^\d$/.test(labels[i])) parts.push(angleArc(c, a, b, { r: 14 }));
    parts.push(text(labelInAngle(c, unit(sub(a, c)), unit(sub(b, c)), labels[i].length), labels[i], { size: 13 }));
  }
  return svg(300, 190, parts, "Two intersecting lines forming four angles");
}

/**
 * Parallel lines m (top) and n (bottom) cut by transversal t at `theta` degrees (0–180, from the right).
 * Angles: top intersection 1 upper-left, 2 upper-right, 3 lower-left, 4 lower-right; bottom intersection 5–8 the same way.
 * `labels` replaces the numbers for chosen angles (e.g. { 3: "(2x + 5)°" }); pass `only` to draw just those labels.
 */
export function transversalFigure(theta: number, labels: Record<number, string> = {}, only?: number[]): string {
  const W = 340;
  const H = 220;
  const y1 = 70;
  const y2 = 160;
  const u = dir(theta);
  const k = (y2 - y1) / -u[1];
  const P: Pt = [W / 2 - (u[0] * k) / 2, y1];
  const Q: Pt = add(P, scale(u, -k));
  const parts = [line([20, y1], [W - 40, y1]), line([20, y2], [W - 40, y2])];
  parts.push(arrowhead([150, y1], [158, y1], 7), arrowhead([150, y2], [158, y2], 7));
  const tTop = add(P, scale(u, 48));
  const tBot = add(Q, scale(u, -48));
  parts.push(line(tBot, tTop));
  parts.push(text([W - 22, y1], "m"), text([W - 22, y2], "n"), text(add(tTop, scale(u, 14)), "t"));
  const up: Pt = u[1] < 0 ? u : scale(u, -1);
  const down = scale(up, -1);
  const spots: Array<[number, Pt, Pt, Pt]> = [
    [1, P, [-1, 0], up],
    [2, P, [1, 0], up],
    [3, P, [-1, 0], down],
    [4, P, [1, 0], down],
    [5, Q, [-1, 0], up],
    [6, Q, [1, 0], up],
    [7, Q, [-1, 0], down],
    [8, Q, [1, 0], down],
  ];
  for (const [n, v, h, t] of spots) {
    if (only && !only.includes(n)) continue;
    const s = labels[n] ?? `${n}`;
    if (only) parts.push(angleArc(v, add(v, h), add(v, t), { r: 13 }));
    parts.push(text(labelInAngle(v, h, t, s.length, only ? 24 : 16), s, { size: 13 }));
  }
  return svg(W, H, parts, "Parallel lines m and n cut by transversal t");
}

/**
 * A triangle from math coordinates (y up). Options label vertices, sides (in order AB, BC, CA),
 * angles (at each vertex), tick marks, and a right angle.
 */
export function triangleFigure(
  pts: [Pt, Pt, Pt],
  opts: {
    names?: string[];
    sides?: string[];
    angles?: string[];
    sideTicks?: number[];
    angleArcs?: number[];
    right?: number;
    /** Extend the side from vertex `from` through vertex `through` to show an exterior angle, labeled. */
    exterior?: { from: number; through: number; label: string };
    width?: number;
    height?: number;
  } = {},
): string {
  const W = opts.width ?? 320;
  const H = opts.height ?? 210;
  const ext = opts.exterior;
  const raw: Pt[] = [...pts];
  if (ext) {
    const a = pts[ext.from];
    const b = pts[ext.through];
    const d = sub(b, a);
    raw.push(add(b, scale(d, 0.45)));
  }
  const p = fit(raw, W, H, 34);
  const [A, B, C] = p;
  const c = centroid([A, B, C]);
  const parts = [polygon([A, B, C])];
  opts.names?.forEach((n, i) => {
    if (!n) return;
    if (ext && i === ext.through) {
      const away = unit(scale(add(unit(sub(p[(i + 1) % 3], p[i])), unit(sub(p[(i + 2) % 3], p[i]))), -1));
      parts.push(text(add(p[i], scale(away, 15)), n));
    } else parts.push(vertexLabel(p[i], c, n));
  });
  opts.sides?.forEach((s, i) => s && parts.push(sideLabel(p[i], p[(i + 1) % 3], c, s, 16)));
  opts.sideTicks?.forEach((n, i) => n && parts.push(ticks(p[i], p[(i + 1) % 3], n)));
  for (let i = 0; i < 3; i++) {
    const v = p[i];
    const a = p[(i + 1) % 3];
    const b = p[(i + 2) % 3];
    if (opts.right === i) parts.push(rightAngle(v, a, b));
    const label = opts.angles?.[i];
    const arcs = opts.angleArcs?.[i] ?? 0;
    if (opts.right !== i && (label || arcs)) {
      const r = angleAt(v, a, b) < 40 ? 30 : 18;
      parts.push(angleArc(v, a, b, { r, arcs: Math.max(arcs, 1) }));
    }
    if (label) parts.push(text(labelInAngle(v, unit(sub(a, v)), unit(sub(b, v)), label.length, opts.right === i ? 26 : 30), label, { size: 13 }));
  }
  if (ext) {
    const v = p[ext.through];
    const end = p[3];
    parts.push(segment(v, end));
    const other = p[3 - ext.from - ext.through];
    parts.push(angleArc(v, end, other, { r: 16 }));
    parts.push(text(labelInAngle(v, unit(sub(end, v)), unit(sub(other, v)), ext.label.length, 26), ext.label, { size: 13 }));
  }
  return svg(W, H, parts, `Triangle ${opts.names?.join("") ?? ""}`.trim());
}

function angleAt(v: Pt, a: Pt, b: Pt): number {
  const ua = unit(sub(a, v));
  const ub = unit(sub(b, v));
  return (Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]))) * 180) / Math.PI;
}

/**
 * Rays from a common vertex at the given directions (degrees, counterclockwise from the right).
 * `names[0]` is the vertex; the rest name the ray points. `between` labels the angle between ray i and i+1.
 */
export function raysFigure(dirs: number[], names: string[], between: string[] = [], opts: { right?: number[] } = {}): string {
  const W = 300;
  const H = 200;
  const v: Pt = [W / 2, H - 30];
  const ends = dirs.map((d) => add(v, scale(dir(d), 130)));
  // Keep the figure inside the box for wide fans.
  const parts: string[] = [dot(v), text(add(v, [0, 16]), names[0])];
  ends.forEach((e, i) => {
    parts.push(ray(v, add(v, scale(dir(dirs[i]), 110)), 15));
    parts.push(dot(add(v, scale(dir(dirs[i]), 95))));
    parts.push(text(add(v, scale(dir(dirs[i]), 95)), names[i + 1] ?? "", { anchor: "start" }).replace(/x="([\d.]+)"/, (_, x) => `x="${Number(x) + 8}"`));
  });
  between.forEach((s, i) => {
    if (!s) return;
    const a = ends[i];
    const b = ends[i + 1];
    if (opts.right?.includes(i)) parts.push(rightAngle(v, a, b, 12));
    else parts.push(angleArc(v, a, b, { r: 28 + (i % 2) * 6 }));
    const mid = unit(add(unit(sub(a, v)), unit(sub(b, v))));
    parts.push(text(add(v, scale(mid, 62)), s, { size: 13 }));
  });
  return svg(W, H, parts, `Rays from point ${names[0]}`);
}

/** Two parallel lines with a bent path between them (the "zigzag"), angles labeled a, b and the unknown. */
export function zigzagFigure(a: number, b: number, labels: [string, string, string]): string {
  const W = 320;
  const H = 200;
  const y1 = 40;
  const y2 = 170;
  const parts = [line([20, y1], [W - 20, y1]), line([20, y2], [W - 20, y2])];
  parts.push(arrowhead([150, y1], [158, y1], 7), arrowhead([150, y2], [158, y2], 7));
  // Point X between the lines; the path goes from a point on the top line down to X and back to the bottom line.
  const h1 = (y2 - y1) * (Math.tan((b * Math.PI) / 180) / (Math.tan((a * Math.PI) / 180) + Math.tan((b * Math.PI) / 180)));
  const X: Pt = [200, y1 + (y2 - y1) - h1];
  const top: Pt = [X[0] - (X[1] - y1) / Math.tan((a * Math.PI) / 180), y1];
  const bot: Pt = [X[0] - (y2 - X[1]) / Math.tan((b * Math.PI) / 180), y2];
  parts.push(segment(top, X), segment(X, bot), dot(X));
  parts.push(angleArc(top, [top[0] + 40, y1], X, { r: 22, label: labels[0], labelDist: 46 }));
  parts.push(angleArc(bot, [bot[0] + 40, y2], X, { r: 22, label: labels[1], labelDist: 46 }));
  parts.push(angleArc(X, top, bot, { r: 18 }));
  parts.push(text(add(X, [26, 0]), labels[2], { size: 13, anchor: "start" }));
  return svg(W, H, parts, "Two parallel lines with a bent path between them");
}

/** A coordinate plane with labeled points and optional polygons (math coordinates). */
export function gridFigure(opts: {
  range?: number;
  points?: Array<{ p: Pt; label?: string }>;
  polygons?: Array<{ pts: Pt[]; labels?: string[]; dashed?: boolean; shaded?: boolean }>;
  segments?: Array<[Pt, Pt]>;
  lines?: Array<[Pt, Pt]>;
}): string {
  const range = opts.range ?? 8;
  const plane = coordinatePlane(range, range > 6 ? 16 : 20);
  const parts = [...plane.parts];
  for (const [a, b] of opts.lines ?? []) parts.push(segment(plane.toPx(a), plane.toPx(b), { dashed: true }));
  for (const poly of opts.polygons ?? []) {
    const px = poly.pts.map(plane.toPx);
    parts.push(polygon(px, { dashed: poly.dashed, shaded: poly.shaded }));
    const c = centroid(px);
    poly.labels?.forEach((l, i) => {
      parts.push(dot(px[i], 2.5));
      if (l) parts.push(`<g font-weight="600">${vertexLabel(px[i], c, l, 12)}</g>`);
    });
  }
  for (const [a, b] of opts.segments ?? []) parts.push(segment(plane.toPx(a), plane.toPx(b), { width: 2 }));
  for (const pt of opts.points ?? []) {
    const px = plane.toPx(pt.p);
    parts.push(dot(px, 3.5));
    if (pt.label) parts.push(`<g font-weight="600">${text(add(px, [10, -10]), pt.label, { anchor: "start" })}</g>`);
  }
  return svg(plane.size, plane.size, parts, "Coordinate plane");
}

/** Two triangles side by side (math coordinates each), with tick marks and angle arcs to show what is congruent. */
export function trianglePairFigure(
  t1: [Pt, Pt, Pt],
  t2: [Pt, Pt, Pt],
  opts: { names1: string[]; names2: string[]; sideTicks1?: number[]; sideTicks2?: number[]; arcs1?: number[]; arcs2?: number[]; right1?: number; right2?: number },
): string {
  const W = 420;
  const H = 180;
  const k = Math.min(fitScale(t1, W / 2, H, 30), fitScale(t2, W / 2, H, 30));
  const a = fit(t1, W / 2, H, 30, k);
  const b = fit(t2, W / 2, H, 30, k).map((p) => add(p, [W / 2, 0]) as Pt);
  const parts: string[] = [];
  const draw = (p: Pt[], names: string[], st?: number[], arcs?: number[], right?: number) => {
    const c = centroid(p);
    parts.push(polygon(p));
    names.forEach((n, i) => parts.push(vertexLabel(p[i], c, n)));
    st?.forEach((n, i) => n && parts.push(ticks(p[i], p[(i + 1) % 3], n)));
    for (let i = 0; i < 3; i++) {
      if (right === i) parts.push(rightAngle(p[i], p[(i + 1) % 3], p[(i + 2) % 3]));
      else if (arcs?.[i]) parts.push(angleArc(p[i], p[(i + 1) % 3], p[(i + 2) % 3], { r: 18, arcs: arcs[i] }));
    }
  };
  draw(a, opts.names1, opts.sideTicks1, opts.arcs1, opts.right1);
  draw(b, opts.names2, opts.sideTicks2, opts.arcs2, opts.right2);
  return svg(W, H, parts, `Triangles ${opts.names1.join("")} and ${opts.names2.join("")}`);
}

/**
 * Two triangles sharing parts: "kite" (share a side, mirror images across it)
 * or "bowtie" (meet at a vertex, vertical angles). Names go in drawing order.
 */
export function sharedFigure(
  kind: "kite" | "bowtie",
  opts: { names: string[]; sideTicks?: Array<[number, number, number]>; arcs?: Array<[number, number, number, number]>; parallel?: Array<[number, number]> },
): string {
  const W = 320;
  const H = 200;
  // kite: A top, B left, C bottom, D right; triangles ABC... drawn as A, B, C, D with diagonal AC.
  // bowtie: A top-left, B bottom-left, E center, C top-right, D bottom-right; segments AD and BC cross at E.
  const P: Pt[] =
    kind === "kite"
      ? [
          [160, 20],
          [60, 100],
          [160, 172],
          [260, 100],
        ]
      : [
          [50, 30],
          [80, 175],
          [160, 102.5],
          [270, 30],
          [240, 175],
        ];
  const parts: string[] = [];
  if (kind === "kite") {
    parts.push(polygon(P), segment(P[0], P[2]));
  } else {
    parts.push(segment(P[0], P[4]), segment(P[1], P[3]), segment(P[0], P[1]), segment(P[3], P[4]));
  }
  const c: Pt = kind === "kite" ? [160, 100] : [160, 102.5];
  opts.names.forEach((n, i) => {
    if (kind === "bowtie" && i === 2) parts.push(text(add(P[2], [0, -16]), n));
    else parts.push(vertexLabel(P[i], c, n));
  });
  for (const [i, j, n] of opts.sideTicks ?? []) parts.push(ticks(P[i], P[j], n));
  for (const [v, a, b, n] of opts.arcs ?? []) parts.push(angleArc(P[v], P[a], P[b], { r: 18, arcs: n }));
  for (const [i, j] of opts.parallel ?? []) {
    const mid = scale(add(P[i], P[j]), 0.5);
    const u = unit(sub(P[j], P[i]));
    parts.push(arrowhead(sub(mid, scale(u, 10)), add(mid, scale(u, 4)), 7));
  }
  return svg(W, H, parts, kind === "kite" ? "Two triangles sharing a side" : "Two triangles meeting at a point");
}
