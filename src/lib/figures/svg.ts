/**
 * Tiny SVG toolkit for diagrams in lessons and generated questions.
 *
 * Every function returns a string of SVG markup. Figures use currentColor, so
 * they follow the page's text color on screen and print in black. Points are in
 * SVG pixel coordinates (y grows downward) unless a helper says otherwise.
 */

export type Pt = readonly [number, number];

/** Round to 2 decimals so the markup stays short and stable. */
const f = (n: number) => `${Math.round(n * 100) / 100}`;

export function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Wrap parts in a complete, responsive SVG element. `label` is read by screen readers. */
export function svg(width: number, height: number, parts: string[], label: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(width)} ${f(height)}" width="100%" ` +
    `style="max-width:${f(width)}px" role="img" aria-label="${escapeXml(label)}" ` +
    `fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ` +
    `font-family="ui-sans-serif, system-ui, sans-serif" font-size="14">` +
    parts.join("") +
    `</svg>`
  );
}

export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
export const scale = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
export const len = (a: Pt) => Math.hypot(a[0], a[1]);
export const unit = (a: Pt): Pt => scale(a, 1 / (len(a) || 1));
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Unit vector at `deg` degrees, measured counterclockwise on screen (so y is flipped). */
export const dir = (deg: number): Pt => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180)];

export function segment(a: Pt, b: Pt, opts: { dashed?: boolean; width?: number } = {}): string {
  const extra = `${opts.dashed ? ' stroke-dasharray="5 4"' : ""}${opts.width ? ` stroke-width="${opts.width}"` : ""}`;
  return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"${extra}/>`;
}

/** Small open arrowhead at `tip`, pointing away from `from`. */
export function arrowhead(from: Pt, tip: Pt, size = 8): string {
  const u = unit(sub(tip, from));
  const n: Pt = [-u[1], u[0]];
  const back = sub(tip, scale(u, size));
  const p1 = add(back, scale(n, size * 0.5));
  const p2 = sub(back, scale(n, size * 0.5));
  return `<polyline points="${f(p1[0])},${f(p1[1])} ${f(tip[0])},${f(tip[1])} ${f(p2[0])},${f(p2[1])}"/>`;
}

/** A line through a and b drawn past both points, with arrowheads on both ends. */
export function line(a: Pt, b: Pt, overhang = 0): string {
  const u = unit(sub(b, a));
  const p = sub(a, scale(u, overhang));
  const q = add(b, scale(u, overhang));
  return segment(p, q) + arrowhead(q, p) + arrowhead(p, q);
}

/** A ray from a through b, with an arrowhead past b. */
export function ray(a: Pt, b: Pt, overhang = 0): string {
  const q = add(b, scale(unit(sub(b, a)), overhang));
  return segment(a, q) + arrowhead(a, q);
}

export function polygon(pts: readonly Pt[], opts: { dashed?: boolean; shaded?: boolean } = {}): string {
  const extra = `${opts.dashed ? ' stroke-dasharray="5 4"' : ""}${opts.shaded ? ' fill="currentColor" fill-opacity="0.08"' : ""}`;
  return `<polygon points="${pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" ")}"${extra}/>`;
}

export function dot(p: Pt, r = 3): string {
  return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="currentColor" stroke="none"/>`;
}

/** Text label. Single letters are set in italic, like variables and point names in print. */
export function text(
  p: Pt,
  s: string,
  opts: { anchor?: "start" | "middle" | "end"; size?: number; italic?: boolean; muted?: boolean } = {},
): string {
  const italic = opts.italic ?? /^[A-Za-z]'?$/.test(s);
  return (
    `<text x="${f(p[0])}" y="${f(p[1])}" fill="currentColor" stroke="none" text-anchor="${opts.anchor ?? "middle"}" ` +
    `dominant-baseline="central"${opts.size ? ` font-size="${opts.size}"` : ""}${italic ? ' font-style="italic"' : ""}` +
    `${opts.muted ? ' fill-opacity="0.6"' : ""}>${escapeXml(s)}</text>`
  );
}

/** Label placed `dist` px from p, pushed away from `center` (useful for polygon vertices). */
export function vertexLabel(p: Pt, center: Pt, s: string, dist = 14): string {
  return text(add(p, scale(unit(sub(p, center)), dist)), s);
}

/** Label for a side, placed at its midpoint and pushed away from `center`. */
export function sideLabel(a: Pt, b: Pt, center: Pt, s: string, dist = 14): string {
  const mid = lerp(a, b, 0.5);
  const u = unit(sub(b, a));
  let n: Pt = [-u[1], u[0]];
  if (n[0] * (mid[0] - center[0]) + n[1] * (mid[1] - center[1]) < 0) n = scale(n, -1);
  return text(add(mid, scale(n, dist)), s);
}

/** Arc marking the angle at `v` between rays toward a and b (always the smaller angle). */
export function angleArc(v: Pt, a: Pt, b: Pt, opts: { r?: number; label?: string; labelDist?: number; arcs?: number } = {}): string {
  const r = opts.r ?? 22;
  const ua = unit(sub(a, v));
  const ub = unit(sub(b, v));
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  const sweep = cross > 0 ? 1 : 0;
  let out = "";
  for (let k = 0; k < (opts.arcs ?? 1); k++) {
    const rr = r + k * 4;
    const p = add(v, scale(ua, rr));
    const q = add(v, scale(ub, rr));
    out += `<path d="M ${f(p[0])} ${f(p[1])} A ${rr} ${rr} 0 0 ${sweep} ${f(q[0])} ${f(q[1])}"/>`;
  }
  if (opts.label) {
    const bis = unit(add(ua, ub));
    out += text(add(v, scale(bis, opts.labelDist ?? r + 16)), opts.label, { size: 13 });
  }
  return out;
}

/** Right-angle square at v, between rays toward a and b. */
export function rightAngle(v: Pt, a: Pt, b: Pt, size = 11): string {
  const ua = scale(unit(sub(a, v)), size);
  const ub = scale(unit(sub(b, v)), size);
  const p = add(v, ua);
  const c = add(p, ub);
  const q = add(v, ub);
  return `<polyline points="${f(p[0])},${f(p[1])} ${f(c[0])},${f(c[1])} ${f(q[0])},${f(q[1])}"/>`;
}

/** `n` tick marks across the middle of segment ab, the usual mark for congruent segments. */
export function ticks(a: Pt, b: Pt, n = 1, size = 6): string {
  const mid = lerp(a, b, 0.5);
  const u = unit(sub(b, a));
  const nrm: Pt = [-u[1], u[0]];
  let out = "";
  for (let i = 0; i < n; i++) {
    const c = add(mid, scale(u, (i - (n - 1) / 2) * 5));
    out += segment(add(c, scale(nrm, size)), sub(c, scale(nrm, size)));
  }
  return out;
}

/**
 * Fit points given in math coordinates (y up) into a width × height box with padding,
 * keeping proportions. Returns the points in SVG coordinates.
 */
export function fit(pts: readonly Pt[], width: number, height: number, pad = 30, fixedScale?: number): Pt[] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const k = fixedScale ?? fitScale(pts, width, height, pad);
  const ox = (width - k * (maxX - minX)) / 2;
  const oy = (height - k * (maxY - minY)) / 2;
  return pts.map((p) => [ox + (p[0] - minX) * k, height - (oy + (p[1] - minY) * k)] as Pt);
}

/** The scale `fit` would use; pass the smaller of two to draw two figures at the same size. */
export function fitScale(pts: readonly Pt[], width: number, height: number, pad = 30): number {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return Math.min((width - 2 * pad) / (Math.max(...xs) - Math.min(...xs) || 1), (height - 2 * pad) / (Math.max(...ys) - Math.min(...ys) || 1));
}

export function centroid(pts: readonly Pt[]): Pt {
  return scale(pts.reduce((s, p) => add(s, p), [0, 0] as Pt), 1 / pts.length);
}

/**
 * A coordinate plane from -range to range on both axes. `toPx` converts math
 * coordinates to SVG coordinates; `parts` holds the grid and labeled axes.
 */
export function coordinatePlane(range = 8, cell = 18) {
  const size = 2 * range * cell + 40;
  const o = size / 2;
  const toPx = (p: Pt): Pt => [o + p[0] * cell, o - p[1] * cell];
  const parts: string[] = [];
  for (let i = -range; i <= range; i++) {
    const g = `stroke-opacity="0.15" stroke-width="1"`;
    parts.push(`<line x1="${f(o + i * cell)}" y1="${f(o - range * cell)}" x2="${f(o + i * cell)}" y2="${f(o + range * cell)}" ${g}/>`);
    parts.push(`<line x1="${f(o - range * cell)}" y1="${f(o + i * cell)}" x2="${f(o + range * cell)}" y2="${f(o + i * cell)}" ${g}/>`);
  }
  const edge = range * cell + 12;
  const axes: Array<[Pt, Pt]> = [
    [
      [o - edge, o],
      [o + edge, o],
    ],
    [
      [o, o + edge],
      [o, o - edge],
    ],
  ];
  parts.push(segment([o - edge, o], [o + edge, o], { width: 1.2 }) + arrowhead([o, o], [o + edge, o], 6) + arrowhead([o, o], [o - edge, o], 6));
  parts.push(segment([o, o + edge], [o, o - edge], { width: 1.2 }) + arrowhead([o, o], [o, o - edge], 6) + arrowhead([o, o], [o, o + edge], 6));
  parts.push(text([o + edge - 2, o - 10], "x", { size: 12 }), text([o + 10, o - edge + 2], "y", { size: 12 }));
  const tickBoxes: Box[] = [textBox([o + edge - 2, o - 10], "x", 12), textBox([o + 10, o - edge + 2], "y", 12)];
  const step = range > 6 ? 2 : 1;
  for (let i = -range; i <= range; i += step) {
    if (i === 0) continue;
    const xp: Pt = [o + i * cell, o + 11];
    parts.push(text(xp, `${i}`, { size: 10, muted: true, italic: false }));
    tickBoxes.push(textBox(xp, `${i}`, 10));
    // A y-axis label just below the origin would sit on the x-axis labels; leave it out.
    if (i < 0 && i * cell > -26) continue;
    const yp: Pt = [o - 9, o - i * cell];
    parts.push(text(yp, `${i}`, { size: 10, muted: true, italic: false, anchor: "end" }));
    tickBoxes.push(textBox([yp[0] - (`${i}`.length * 5.8 + 2) / 2, yp[1]], `${i}`, 10));
  }
  return { size, toPx, parts, axes, tickBoxes };
}

// ───────────── Label placement ─────────────

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Approximate box of a centered text label. */
export function textBox(p: Pt, s: string, size = 14): Box {
  const w = s.length * size * 0.58 + 2;
  const h = size * 1.15;
  return { x: p[0] - w / 2, y: p[1] - h / 2, w, h };
}

function segHitsBox(a: Pt, b: Pt, box: Box, pad = 1.5): boolean {
  for (let k = 0; k <= 48; k++) {
    const x = a[0] + ((b[0] - a[0]) * k) / 48;
    const y = a[1] + ((b[1] - a[1]) * k) / 48;
    if (x > box.x - pad && x < box.x + box.w + pad && y > box.y - pad && y < box.y + box.h + pad) return true;
  }
  return false;
}

function overlap(a: Box, b: Box, pad = 2): number {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + pad;
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + pad;
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

/**
 * Keeps track of what is drawn so labels can be placed where they don't cross
 * a line, cover another label, or fall outside the picture.
 */
export class Layout {
  private segs: Array<[Pt, Pt]> = [];
  private boxes: Box[] = [];

  constructor(
    readonly width: number,
    readonly height: number,
  ) {}

  /** Register a drawn segment as an obstacle. */
  seg(a: Pt, b: Pt): this {
    this.segs.push([a, b]);
    return this;
  }

  /** Register a polyline or polygon outline. */
  path(pts: readonly Pt[], closed = false): this {
    for (let i = 0; i + 1 < pts.length; i++) this.seg(pts[i], pts[i + 1]);
    if (closed && pts.length > 2) this.seg(pts[pts.length - 1], pts[0]);
    return this;
  }

  /** Register a box (a label or point) as an obstacle. */
  reserve(box: Box): this {
    this.boxes.push(box);
    return this;
  }

  /** How bad a label at p would be: 0 means clear. */
  cost(p: Pt, s: string, size = 13): number {
    const box = textBox(p, s, size);
    let c = 0;
    if (box.x < 2 || box.y < 2 || box.x + box.w > this.width - 2 || box.y + box.h > this.height - 2) c += 1000;
    for (const [a, b] of this.segs) if (segHitsBox(a, b, box)) c += 100;
    for (const o of this.boxes) {
      const area = overlap(box, o);
      if (area > 0) c += 300 + area;
    }
    return c;
  }

  /** The first clear candidate, or the least bad one, without reserving it. */
  pick(candidates: Pt[], s: string, size = 13): { p: Pt; cost: number } {
    let best = candidates[0];
    let bestCost = Infinity;
    for (const p of candidates) {
      const c = this.cost(p, s, size);
      if (c < bestCost) {
        best = p;
        bestCost = c;
        if (c === 0) break;
      }
    }
    return { p: best, cost: bestCost };
  }

  /** Reserve a label at p and return the SVG text. */
  place(p: Pt, s: string, opts: { size?: number; italic?: boolean; bold?: boolean } = {}): string {
    const size = opts.size ?? 13;
    this.reserve(textBox(p, s, size));
    const t = text(p, s, { size, italic: opts.italic });
    return opts.bold ? `<g font-weight="600">${t}</g>` : t;
  }

  /** Pick the first clear candidate (or the least bad one), reserve it and return the SVG text. */
  label(candidates: Pt[], s: string, opts: { size?: number; italic?: boolean; bold?: boolean } = {}): string {
    const { p, cost } = this.pick(candidates, s, opts.size ?? 13);
    if (cost > 0) Layout.misses.push(s);
    return this.place(p, s, opts);
  }

  /** Labels that had no clear spot (for tests and tuning). */
  static misses: string[] = [];
}

/** Candidate spots along a direction from p, nearest first, with small sideways nudges. */
export function alongCandidates(p: Pt, direction: Pt, from: number, to: number, step = 3): Pt[] {
  const u = unit(direction);
  const n: Pt = [-u[1], u[0]];
  const out: Pt[] = [];
  for (let d = from; d <= to; d += step) {
    for (const side of [0, 6, -6, 12, -12]) out.push(add(add(p, scale(u, d)), scale(n, side)));
  }
  return out;
}

/** Candidate spots around a point (for naming a point), nearest first, starting with `prefer` if given. */
export function aroundCandidates(p: Pt, prefer?: Pt, dists = [12, 16, 21, 27]): Pt[] {
  const dirs: Pt[] = [];
  const base = prefer ? Math.atan2(prefer[1], prefer[0]) : -Math.PI / 4;
  for (let k = 0; k < 16; k++) {
    const a = base + (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
    dirs.push([Math.cos(a), Math.sin(a)]);
  }
  const out: Pt[] = [];
  for (const d of dists) for (const u of dirs) out.push(add(p, scale(u, d)));
  return out;
}

/** Point where a ray from c in direction u leaves the box [m, W - m] × [m, H - m]. */
export function rayToBox(c: Pt, u: Pt, width: number, height: number, m = 14): Pt {
  let t = Infinity;
  if (u[0] > 1e-9) t = Math.min(t, (width - m - c[0]) / u[0]);
  if (u[0] < -1e-9) t = Math.min(t, (m - c[0]) / u[0]);
  if (u[1] > 1e-9) t = Math.min(t, (height - m - c[1]) / u[1]);
  if (u[1] < -1e-9) t = Math.min(t, (m - c[1]) / u[1]);
  return add(c, scale(u, t));
}
