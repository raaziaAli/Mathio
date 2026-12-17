/** Formatting helpers that produce LaTeX and plain text for generated questions. */

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Reduced fraction as LaTeX: frac(6, -4) -> "-\frac{3}{2}", frac(4, 2) -> "2". */
export function frac(n: number, d: number): string {
  if (d === 0) throw new Error("Division by zero");
  const sign = n * d < 0 ? "-" : "";
  const g = gcd(n, d);
  const nn = Math.abs(n) / g;
  const dd = Math.abs(d) / g;
  return dd === 1 ? `${sign}${nn}` : `${sign}\\frac{${nn}}{${dd}}`;
}

/** Reduced fraction as plain text for answer keys and grading: "-3/2". */
export function fracText(n: number, d: number): string {
  const sign = n * d < 0 ? "-" : "";
  const g = gcd(n, d);
  const nn = Math.abs(n) / g;
  const dd = Math.abs(d) / g;
  return dd === 1 ? `${sign}${nn}` : `${sign}${nn}/${dd}`;
}

/** Coefficient times variable: coef(1,"x") -> "x", coef(-1,"x") -> "-x", coef(3,"x") -> "3x". */
export function coef(a: number, v = "x"): string {
  if (a === 1) return v;
  if (a === -1) return `-${v}`;
  return `${a}${v}`;
}

/** Linear expression a·v + b with tidy signs: lin(3, -5) -> "3x - 5", lin(0, 4) -> "4". */
export function lin(a: number, b: number, v = "x"): string {
  if (a === 0) return `${b}`;
  const head = coef(a, v);
  if (b === 0) return head;
  return b > 0 ? `${head} + ${b}` : `${head} - ${-b}`;
}

/** Slope-intercept form with a fractional slope: linFrac(1, 2, -3) -> "\frac{1}{2}x - 3". */
export function linFrac(mn: number, md: number, b: number, v = "x"): string {
  const g = gcd(mn, md);
  const n = mn / g;
  const d = md / g;
  if (Math.abs(d) === 1) return lin(n * Math.sign(d), b, v);
  const f = frac(n, d);
  const head = f.startsWith("-") ? `-${f.slice(1)}${v}` : `${f}${v}`;
  if (b === 0) return head;
  return b > 0 ? `${head} + ${b}` : `${head} - ${-b}`;
}

/** Signed variable term for appending: plusTerm(1) -> "+ x", plusTerm(-3) -> "- 3x". */
export function plusTerm(a: number, v = "x"): string {
  const abs = Math.abs(a);
  return `${a >= 0 ? "+" : "-"} ${abs === 1 ? "" : abs}${v}`;
}

/** Signed constant for appending: plusMinus(4) -> "+ 4", plusMinus(-4) -> "- 4". */
export function plusMinus(n: number): string {
  return n >= 0 ? `+ ${n}` : `- ${-n}`;
}

/** Wrap negative numbers in parentheses for substitution: paren(-3) -> "(-3)". */
export function paren(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

/** Money with two decimals, for use in plain text (outside math): money(4.5) -> "$4.50". */
export function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** Inline math: m("x + 1") -> "\(x + 1\)". Rich text renders \( \) as inline and \[ \] as display math. */
export function m(latex: string | number): string {
  return `\\(${latex}\\)`;
}

/** Number as plain text, trimming floating point noise. */
export function num(n: number): string {
  return `${Math.round(n * 1e6) / 1e6}`;
}

/** Coefficient times a factor without "1(...)": times(1, "(3)") -> "(3)", times(-1, "(3)") -> "-(3)", times(2, "(3)") -> "2(3)". */
export function times(a: number, factor: string): string {
  if (a === 1) return factor;
  if (a === -1) return `-${factor}`;
  return `${a}${factor}`;
}

/** Signed coefficient times a factor for appending: plusTimes(1, "(2)") -> "+ (2)", plusTimes(-3, "(2)") -> "- 3(2)". */
export function plusTimes(a: number, factor: string): string {
  return `${a >= 0 ? "+" : "-"} ${Math.abs(a) === 1 ? "" : Math.abs(a)}${factor}`;
}
