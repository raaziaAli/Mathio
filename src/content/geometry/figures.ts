/**
 * Diagram builders for the Geometry course, built on the shared SVG toolkit.
 *
 * Every builder draws its lines first and registers them with a `Layout`, then places
 * labels one by one at the first spot that doesn't cross a line, cover another label
 * or leave the picture.
 */
import {
  type Pt,
  Layout,
  add,
  alongCandidates,
  angleArc,
  arrowhead,
  aroundCandidates,
  centroid,
  coordinatePlane,
  dir,
  dot,
  fit,
  fitScale,
  len,
  polygon,
  rayToBox,
  rightAngle,
  scale,
  segment,
  sub,
  svg,
  text,
  textBox,
  ticks,
  unit,
} from "@/lib/figures/svg";

const SIZE = 13;

const dotp = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];

/** A full line from a to b with arrowheads at both ends, registered as an obstacle. */
function drawLine(L: Layout, a: Pt, b: Pt): string {
  L.seg(a, b);
  return segment(a, b) + arrowhead(b, a, 7) + arrowhead(a, b, 7);
}

function drawSeg(L: Layout, a: Pt, b: Pt, opts: { dashed?: boolean; width?: number } = {}): string {
  L.seg(a, b);
  return segment(a, b, opts);
}

function drawTicks(L: Layout, a: Pt, b: Pt, n: number): string {
  const mid = scale(add(a, b), 0.5);
  L.reserve({ x: mid[0] - 8, y: mid[1] - 8, w: 16, h: 16 });
  return ticks(a, b, n);
}

/** An angle arc at v, registered so labels stay off it. */
function drawArc(L: Layout, v: Pt, a: Pt, b: Pt, r: number, arcs = 1): string {
  const ua = unit(sub(a, v));
  const ub = unit(sub(b, v));
  const outer = r + (arcs - 1) * 4;
  const pts: Pt[] = [];
  for (let k = 0; k <= 8; k++) pts.push(add(v, scale(unit(add(scale(ua, 1 - k / 8), scale(ub, k / 8))), outer)));
  L.path(pts);
  return angleArc(v, a, b, { r, arcs });
}

function drawRight(L: Layout, v: Pt, a: Pt, b: Pt, size = 11): string {
  const p = add(v, scale(unit(sub(a, v)), size));
  const q = add(v, scale(unit(sub(b, v)), size));
  L.path([p, add(p, sub(q, v)), q]);
  return rightAngle(v, a, b, size);
}

/** True if p lies strictly inside the angle at v between rays toward a and b (the smaller angle). */
function inWedge(v: Pt, a: Pt, b: Pt, p: Pt, margin = 4): boolean {
  const ua = unit(sub(a, v));
  const ub = unit(sub(b, v));
  const bis = unit(add(ua, ub));
  const half = Math.acos(Math.max(-1, Math.min(1, dotp(ua, ub)))) / 2;
  const w = sub(p, v);
  const d = len(w);
  if (d < 1e-6) return false;
  const off = Math.acos(Math.max(-1, Math.min(1, dotp(w, bis) / d)));
  return off < half - margin / d;
}

function insidePolygon(poly: readonly Pt[], p: Pt): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Keep the candidates that pass `keep`, unless none do. */
function prefer(cands: Pt[], keep: (p: Pt) => boolean): Pt[] {
  const good = cands.filter(keep);
  return good.length ? good : cands;
}

/** Label the angle at v between rays toward a and b, on its bisector, nearest clear spot first. */
function angleLabel(L: Layout, v: Pt, a: Pt, b: Pt, s: string, from = 16, to = 110): string {
  const bis = add(unit(sub(a, v)), unit(sub(b, v)));
  const cands = alongCandidates(v, bis, from, to);
  return L.label(prefer(cands, (p) => inWedge(v, a, b, p)), s, { size: SIZE });
}

/** Name a point, starting with the direction `away` and skipping spots inside any of `avoid`. */
function nameLabel(L: Layout, p: Pt, s: string, away: Pt, avoid: Pt[][] = [], dists?: number[], bold = false): string {
  const cands = aroundCandidates(p, away, dists);
  return L.label(prefer(cands, (q) => !avoid.some((poly) => insidePolygon(poly, q))), s, { size: 14, bold });
}

/**
 * Points on a segment, left to right. `at` gives each point's position from 0 to 1;
 * `above` labels the pieces between consecutive points; `below` labels the whole segment.
 */
export function segmentFigure(opts: { names: string[]; at: number[]; above?: string[]; below?: string; tickPairs?: number[] }): string {
  const W = 360;
  const H = opts.below ? 104 : 78;
  const L = new Layout(W, H);
  const x = (t: number) => 36 + t * (W - 72);
  const y = 46;
  const parts = [drawSeg(L, [x(0), y], [x(1), y])];
  opts.names.forEach((n, i) => {
    const p: Pt = [x(opts.at[i]), y];
    parts.push(dot(p));
    L.reserve({ x: p[0] - 4, y: p[1] - 4, w: 8, h: 8 });
    parts.push(L.label([add(p, [0, 17]), add(p, [0, 21])], n, { size: 14 }));
  });
  opts.tickPairs?.forEach((i) => parts.push(drawTicks(L, [x(opts.at[i]), y], [x(opts.at[i + 1]), y], 1)));
  opts.above?.forEach((s, i) => {
    if (!s) return;
    const mid: Pt = [(x(opts.at[i]) + x(opts.at[i + 1])) / 2, y];
    parts.push(L.label(alongCandidates(mid, [0, -1], 15, 40), s, { size: SIZE }));
  });
  if (opts.below) {
    const yb = y + 38;
    const box = textBox([W / 2, yb], opts.below, SIZE);
    const gapL = box.x - 4;
    const gapR = box.x + box.w + 4;
    parts.push(
      segment([x(0), yb], [gapL, yb], { width: 1 }),
      segment([gapR, yb], [x(1), yb], { width: 1 }),
      arrowhead([gapL, yb], [x(0), yb], 6),
      arrowhead([gapR, yb], [x(1), yb], 6),
      segment([x(0), yb - 5], [x(0), yb + 5], { width: 1 }),
      segment([x(1), yb - 5], [x(1), yb + 5], { width: 1 }),
      text([W / 2, yb], opts.below, { size: SIZE }),
    );
  }
  return svg(W, H, parts, `Segment with points ${opts.names.join(", ")}`);
}

/**
 * Two lines crossing at a point; the first is horizontal, the second makes `theta` degrees with it.
 * Angles are numbered 1–4 counterclockwise starting from the upper right, unless labels are given.
 */
export function intersectingLinesFigure(theta: number, labels: string[] = ["1", "2", "3", "4"]): string {
  const W = 320;
  const H = 210;
  const L = new Layout(W, H);
  const c: Pt = [W / 2, H / 2];
  const ends = [0, theta, 180, 180 + theta].map((d) => rayToBox(c, dir(d), W, H, 12));
  const parts = [drawLine(L, ends[2], ends[0]), drawLine(L, ends[3], ends[1]), dot(c)];
  for (let i = 0; i < 4; i++) {
    if (!labels[i] || /^\d$/.test(labels[i])) continue;
    parts.push(drawArc(L, c, ends[i], ends[(i + 1) % 4], 14));
  }
  for (let i = 0; i < 4; i++) {
    if (labels[i]) parts.push(angleLabel(L, c, ends[i], ends[(i + 1) % 4], labels[i], 16, 120));
  }
  return svg(W, H, parts, "Two intersecting lines forming four angles");
}

/**
 * Parallel lines m (top) and n (bottom) cut by transversal t at `theta` degrees (0–180, from the right).
 * Angles: top intersection 1 upper-left, 2 upper-right, 3 lower-left, 4 lower-right; bottom intersection 5–8 the same way.
 * `labels` replaces the numbers for chosen angles (e.g. { 3: "(2x + 5)°" }); pass `only` to draw just those labels.
 */
export function transversalFigure(theta: number, labels: Record<number, string> = {}, only?: number[]): string {
  const W = 380;
  const H = 280;
  const y1 = 95;
  const y2 = 185;
  const L = new Layout(W, H);
  const u = dir(theta);
  const k = (y2 - y1) / -u[1];
  // Center the stretch of t between the lines.
  const P: Pt = [W / 2 + (u[0] * k) / 2, y1];
  const Q: Pt = add(P, scale(u, -k));
  const parts = [drawLine(L, [14, y1], [W - 14, y1]), drawLine(L, [14, y2], [W - 14, y2])];
  // Parallel marks go on the side away from the transversal.
  const markX = Math.abs(W * 0.25 - (P[0] + Q[0]) / 2) > Math.abs(W * 0.75 - (P[0] + Q[0]) / 2) ? W * 0.25 : W * 0.75;
  for (const yy of [y1, y2]) {
    parts.push(arrowhead([markX - 8, yy], [markX + 4, yy], 7));
    L.reserve({ x: markX - 7, y: yy - 6, w: 14, h: 12 });
  }
  const tTop = rayToBox(P, u, W, H, 26);
  const tBot = rayToBox(Q, scale(u, -1), W, H, 26);
  parts.push(drawLine(L, tBot, tTop));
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
  const shown = spots.filter(([n]) => !only || only.includes(n));
  if (only) for (const [, v, h, t] of shown) parts.push(drawArc(L, v, add(v, h), add(v, t), 13));
  // Longest labels first: they have the fewest places to go.
  const order = [...shown].sort((a, b) => (labels[b[0]] ?? "").length - (labels[a[0]] ?? "").length);
  for (const [n, v, h, t] of order) {
    const s = labels[n] ?? `${n}`;
    parts.push(angleLabel(L, v, add(v, scale(h, 40)), add(v, scale(t, 40)), s, only ? 22 : 14, 90));
  }
  parts.push(L.label([...alongCandidates([W - 22, y1 - 13], [0, -1], 0, 6), ...alongCandidates([22, y1 - 13], [0, -1], 0, 6)], "m", { size: 14 }));
  parts.push(L.label([...alongCandidates([W - 22, y2 + 13], [0, 1], 0, 6), ...alongCandidates([22, y2 + 13], [0, 1], 0, 6)], "n", { size: 14 }));
  parts.push(L.label(aroundCandidates(tTop, [-u[1], u[0]], [13, 17, 22]), "t", { size: 14 }));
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
  const W = opts.width ?? 340;
  const H = opts.height ?? 230;
  const L = new Layout(W, H);
  const ext = opts.exterior;
  const raw: Pt[] = [...pts];
  if (ext) {
    const a = pts[ext.from];
    const b = pts[ext.through];
    raw.push(add(b, scale(sub(b, a), 0.45)));
  }
  const p = fit(raw, W, H, 40);
  const tri = [p[0], p[1], p[2]];
  const c = centroid(tri);
  L.path(tri, true);
  const parts = [polygon(tri)];
  if (ext) parts.push(drawSeg(L, p[ext.through], p[3]));
  opts.sideTicks?.forEach((n, i) => n && parts.push(drawTicks(L, p[i], p[(i + 1) % 3], n)));
  for (let i = 0; i < 3; i++) {
    const v = p[i];
    const a = p[(i + 1) % 3];
    const b = p[(i + 2) % 3];
    if (opts.right === i) parts.push(drawRight(L, v, a, b));
    else if (opts.angles?.[i] || opts.angleArcs?.[i]) {
      const r = angleAt(v, a, b) < 40 ? 28 : 18;
      parts.push(drawArc(L, v, a, b, r, Math.max(opts.angleArcs?.[i] ?? 0, 1)));
    }
  }
  // Angle labels first (they have the least room), then the exterior angle, sides and names.
  for (let i = 0; i < 3; i++) {
    const label = opts.angles?.[i];
    if (label) parts.push(triangleAngleLabel(L, tri, i, label, opts.right === i ? 11 : angleAt(p[i], p[(i + 1) % 3], p[(i + 2) % 3]) < 40 ? 28 : 18));
  }
  if (ext) {
    const v = p[ext.through];
    const other = p[3 - ext.from - ext.through];
    parts.push(drawArc(L, v, p[3], other, 16));
    parts.push(angleLabel(L, v, p[3], other, ext.label, 20, 110));
  }
  opts.sides?.forEach((s, i) => {
    if (!s) return;
    const a = p[i];
    const b = p[(i + 1) % 3];
    const mid = scale(add(a, b), 0.5);
    const t = unit(sub(b, a));
    let n: Pt = [-t[1], t[0]];
    if (dotp(n, sub(mid, c)) < 0) n = scale(n, -1);
    parts.push(L.label(prefer(alongCandidates(mid, n, 12, 40), (q) => !insidePolygon(tri, q)), s, { size: SIZE }));
  });
  opts.names?.forEach((n, i) => {
    if (!n) return;
    parts.push(nameLabel(L, p[i], n, sub(p[i], c), [tri]));
  });
  return svg(W, H, parts, `Triangle ${opts.names?.join("") ?? ""}`.trim());
}

/**
 * Label the angle of `tri` at vertex i inside the triangle. If it doesn't fit there,
 * put it just outside the vertex with a thin leader line to the angle's arc.
 */
function triangleAngleLabel(L: Layout, tri: Pt[], i: number, s: string, arcR: number): string {
  const v = tri[i];
  const a = tri[(i + 1) % 3];
  const b = tri[(i + 2) % 3];
  const bis = unit(add(unit(sub(a, v)), unit(sub(b, v))));
  // Past about 70 px a label reads as belonging to the middle of the triangle, not the angle.
  const inside = alongCandidates(v, bis, 18, 70).filter((q) => inWedge(v, a, b, q) && insidePolygon(tri, q));
  const best = inside.length ? L.pick(inside, s, SIZE) : { p: v, cost: Infinity };
  if (best.cost === 0) return L.place(best.p, s, { size: SIZE });
  const target = add(v, scale(bis, arcR + 2));
  const outside = aroundCandidates(v, sub(v, centroid(tri)), [26, 32, 40, 50]).filter((q) => !insidePolygon(tri, q));
  const spot = L.pick(outside, s, SIZE);
  if (spot.cost > 0) Layout.misses.push(s);
  const box = textBox(spot.p, s, SIZE);
  const d = unit(sub(target, spot.p));
  const t = Math.min(box.w / 2 / (Math.abs(d[0]) || 1e-9), box.h / 2 / (Math.abs(d[1]) || 1e-9));
  const start = add(spot.p, scale(d, t + 2));
  L.seg(start, target);
  return L.place(spot.p, s, { size: SIZE }) + segment(start, target, { width: 0.9 });
}

function angleAt(v: Pt, a: Pt, b: Pt): number {
  const ua = unit(sub(a, v));
  const ub = unit(sub(b, v));
  return (Math.acos(Math.max(-1, Math.min(1, dotp(ua, ub)))) * 180) / Math.PI;
}

/**
 * Rays from a common vertex at the given directions (degrees, counterclockwise from the right).
 * `names[0]` is the vertex; the rest name the ray points. `between` labels the angle between ray i and i+1.
 */
export function raysFigure(dirs: number[], names: string[], between: string[] = []): string {
  const W = 360;
  const H = 240;
  const L = new Layout(W, H);
  const v: Pt = [W / 2, H - 36];
  const ends = dirs.map((d) => rayToBox(v, dir(d), W, H, 14));
  const parts: string[] = [dot(v)];
  ends.forEach((e) => {
    L.seg(v, e);
    parts.push(segment(v, e), arrowhead(v, e, 7));
  });
  between.forEach((s, i) => {
    if (s) parts.push(drawArc(L, v, ends[i], ends[i + 1], 26 + (i % 2) * 6));
  });
  const marks = dirs.map((d, i) => add(v, scale(dir(d), len(sub(ends[i], v)) - 24)));
  marks.forEach((m) => {
    parts.push(dot(m));
    L.reserve({ x: m[0] - 4, y: m[1] - 4, w: 8, h: 8 });
  });
  between.forEach((s, i) => {
    if (s) parts.push(angleLabel(L, v, ends[i], ends[i + 1], s, 44, 170));
  });
  parts.push(L.label(aroundCandidates(v, [0, 1], [14, 18]), names[0], { size: 14 }));
  marks.forEach((m, i) => {
    if (names[i + 1]) parts.push(nameLabel(L, m, names[i + 1], [-dir(dirs[i])[1], dir(dirs[i])[0]]));
  });
  return svg(W, H, parts, `Rays from point ${names[0]}`);
}

/** Two parallel lines with a bent path between them (the "zigzag"), angles labeled a, b and the unknown. */
export function zigzagFigure(a: number, b: number, labels: [string, string, string]): string {
  const W = 340;
  const H = 210;
  const y1 = 40;
  const y2 = 170;
  const L = new Layout(W, H);
  const parts = [drawLine(L, [14, y1], [W - 14, y1]), drawLine(L, [14, y2], [W - 14, y2])];
  for (const yy of [y1, y2]) {
    parts.push(arrowhead([66, yy], [78, yy], 7));
    L.reserve({ x: 65, y: yy - 6, w: 14, h: 12 });
  }
  // X lies between the lines; the path runs from the top line down to X and back to the bottom line.
  const ta = Math.tan((a * Math.PI) / 180);
  const tb = Math.tan((b * Math.PI) / 180);
  const h1 = (y2 - y1) * (tb / (ta + tb));
  const X: Pt = [230, y2 - h1];
  const top: Pt = [X[0] - (X[1] - y1) / ta, y1];
  const bot: Pt = [X[0] - (y2 - X[1]) / tb, y2];
  parts.push(drawSeg(L, top, X), drawSeg(L, X, bot), dot(X));
  const rTop: Pt = [top[0] + 40, y1];
  const rBot: Pt = [bot[0] + 40, y2];
  parts.push(drawArc(L, top, rTop, X, 20), drawArc(L, bot, rBot, X, 20), drawArc(L, X, top, bot, 18));
  parts.push(angleLabel(L, X, top, bot, labels[2], 26, 90));
  parts.push(angleLabel(L, top, rTop, X, labels[0], 30, 90));
  parts.push(angleLabel(L, bot, rBot, X, labels[1], 30, 90));
  parts.push(L.label([[24, y1 - 13], [24, y1 + 13]], "m", { size: 14 }));
  parts.push(L.label([[24, y2 + 13], [24, y2 - 13]], "n", { size: 14 }));
  return svg(W, H, parts, "Parallel lines m and n with a bent path between them");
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
  const L = new Layout(plane.size, plane.size);
  for (const [a, b] of plane.axes) L.seg(a, b);
  for (const box of plane.tickBoxes) L.reserve(box);
  const parts = [...plane.parts];
  const polys = (opts.polygons ?? []).map((poly) => ({ ...poly, px: poly.pts.map(plane.toPx) }));
  for (const [a, b] of opts.lines ?? []) parts.push(drawSeg(L, plane.toPx(a), plane.toPx(b), { dashed: true }));
  for (const poly of polys) {
    L.path(poly.px, true);
    parts.push(polygon(poly.px, { dashed: poly.dashed, shaded: poly.shaded }));
  }
  for (const [a, b] of opts.segments ?? []) parts.push(drawSeg(L, plane.toPx(a), plane.toPx(b), { width: 2 }));
  // Reserve every dot before placing any label, so no label lands on a later point.
  const dots: Array<{ px: Pt; r: number }> = [];
  for (const poly of polys) poly.labels?.forEach((_, i) => dots.push({ px: poly.px[i], r: 2.5 }));
  for (const pt of opts.points ?? []) dots.push({ px: plane.toPx(pt.p), r: 3.5 });
  for (const d of dots) {
    parts.push(dot(d.px, d.r));
    L.reserve({ x: d.px[0] - 4, y: d.px[1] - 4, w: 8, h: 8 });
  }
  const shapes = polys.map((poly) => poly.px);
  for (const poly of polys) {
    const c = centroid(poly.px);
    poly.labels?.forEach((l, i) => {
      if (l) parts.push(nameLabel(L, poly.px[i], l, sub(poly.px[i], c), shapes, [11, 14, 18, 23, 29], true));
    });
  }
  for (const pt of opts.points ?? []) {
    if (!pt.label) continue;
    const px = plane.toPx(pt.p);
    const away: Pt = len(sub(px, [plane.size / 2, plane.size / 2])) > 1 ? sub(px, [plane.size / 2, plane.size / 2]) : [1, -1];
    const cands = aroundCandidates(px, away, pt.label.length > 2 ? [16, 22, 28, 34] : [11, 14, 18, 23]);
    parts.push(L.label(cands, pt.label, { size: 14, bold: true }));
  }
  return svg(plane.size, plane.size, parts, "Coordinate plane");
}

/** Two triangles side by side (math coordinates each), with tick marks and angle arcs to show what is congruent. */
export function trianglePairFigure(
  t1: [Pt, Pt, Pt],
  t2: [Pt, Pt, Pt],
  opts: { names1: string[]; names2: string[]; sideTicks1?: number[]; sideTicks2?: number[]; arcs1?: number[]; arcs2?: number[]; right1?: number; right2?: number },
): string {
  const W = 430;
  const H = 190;
  const L = new Layout(W, H);
  const k = Math.min(fitScale(t1, W / 2, H, 32), fitScale(t2, W / 2, H, 32));
  const a = fit(t1, W / 2, H, 32, k);
  const b = fit(t2, W / 2, H, 32, k).map((p) => add(p, [W / 2, 0]) as Pt);
  const parts: string[] = [];
  const shapes = [a, b];
  const draw = (p: Pt[], st?: number[], arcs?: number[], right?: number) => {
    L.path(p, true);
    parts.push(polygon(p));
    st?.forEach((n, i) => n && parts.push(drawTicks(L, p[i], p[(i + 1) % 3], n)));
    for (let i = 0; i < 3; i++) {
      if (right === i) parts.push(drawRight(L, p[i], p[(i + 1) % 3], p[(i + 2) % 3]));
      else if (arcs?.[i]) parts.push(drawArc(L, p[i], p[(i + 1) % 3], p[(i + 2) % 3], 18, arcs[i]));
    }
  };
  draw(a, opts.sideTicks1, opts.arcs1, opts.right1);
  draw(b, opts.sideTicks2, opts.arcs2, opts.right2);
  const name = (p: Pt[], names: string[]) => {
    const c = centroid(p);
    names.forEach((n, i) => parts.push(nameLabel(L, p[i], n, sub(p[i], c), shapes)));
  };
  name(a, opts.names1);
  name(b, opts.names2);
  return svg(W, H, parts, `Triangles ${opts.names1.join("")} and ${opts.names2.join("")}`);
}

/**
 * Two triangles sharing parts: "kite" (share a side, mirror images across it)
 * or "bowtie" (meet at a vertex, vertical angles). Names go in drawing order.
 */
export function sharedFigure(
  kind: "kite" | "bowtie",
  opts: { names: string[]; sideTicks?: Array<[number, number, number]>; arcs?: Array<[number, number, number, number]> },
): string {
  const W = 320;
  const H = 220;
  const L = new Layout(W, H);
  // kite: A top, B left, C bottom, D right, with diagonal AC.
  // bowtie: A top-left, B bottom-left, E center, C top-right, D bottom-right; segments AD and BC cross at E.
  const P: Pt[] =
    kind === "kite"
      ? [
          [160, 26],
          [60, 106],
          [160, 186],
          [260, 106],
        ]
      : [
          [50, 34],
          [80, 186],
          [160, 110],
          [270, 34],
          [240, 186],
        ];
  const parts: string[] = [];
  let shapes: Pt[][];
  if (kind === "kite") {
    L.path(P, true);
    parts.push(polygon(P), drawSeg(L, P[0], P[2]));
    shapes = [[P[0], P[1], P[2]], [P[0], P[3], P[2]]];
  } else {
    parts.push(drawSeg(L, P[0], P[4]), drawSeg(L, P[1], P[3]), drawSeg(L, P[0], P[1]), drawSeg(L, P[3], P[4]));
    shapes = [[P[0], P[1], P[2]], [P[3], P[4], P[2]]];
  }
  for (const [i, j, n] of opts.sideTicks ?? []) parts.push(drawTicks(L, P[i], P[j], n));
  for (const [v, a, b, n] of opts.arcs ?? []) parts.push(drawArc(L, P[v], P[a], P[b], 18, n));
  const c: Pt = kind === "kite" ? [160, 106] : [160, 110];
  opts.names.forEach((n, i) => {
    const away: Pt = kind === "bowtie" && i === 2 ? [0, -1] : sub(P[i], c);
    parts.push(nameLabel(L, P[i], n, away, shapes));
  });
  return svg(W, H, parts, kind === "kite" ? "Two triangles sharing a side" : "Two triangles meeting at a point");
}
