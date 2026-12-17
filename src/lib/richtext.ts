export type RichPart =
  | { kind: "text"; value: string }
  | { kind: "inline"; value: string }
  | { kind: "display"; value: string };

/**
 * Split rich text into plain text and math segments.
 * Inline math is written \( ... \) and display math \[ ... \].
 * Plain text may contain dollar signs (prices), which are never treated as math.
 */
export function splitMath(text: string): RichPart[] {
  const parts: RichPart[] = [];
  const re = /\\\(([\s\S]*?)\\\)|\\\[([\s\S]*?)\\\]/g;
  let last = 0;
  for (let match = re.exec(text); match; match = re.exec(text)) {
    if (match.index > last) parts.push({ kind: "text", value: text.slice(last, match.index) });
    if (match[1] !== undefined) parts.push({ kind: "inline", value: match[1] });
    else parts.push({ kind: "display", value: match[2] });
    last = re.lastIndex;
  }
  if (last < text.length) parts.push({ kind: "text", value: text.slice(last) });
  return parts;
}
