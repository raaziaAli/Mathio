import type { AssessmentItem } from "./types";

/** Number of distinct paper versions offered for printing (A, B, C, D). */
export const PAPER_VERSIONS = 4;

/** Integer hash (from MurmurHash3's finalizer), so nearby inputs give unrelated seeds. */
function mix(a: number, b: number): number {
  let h = (a ^ Math.imul(b, 0x9e3779b1)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h % 2 ** 31;
}

/**
 * The items for one version of an assessment. Variant 0 is the assessment as the teacher built it;
 * any other variant keeps every question's skill and position but gives it new numbers.
 */
export function personalize(items: AssessmentItem[], variant: number): AssessmentItem[] {
  if (!variant) return items;
  return items.map((item, i) => ({ templateId: item.templateId, seed: mix(item.seed + i, variant) }));
}

export function randomVariant(): number {
  return 1 + Math.floor(Math.random() * (2 ** 31 - 2));
}

export const versionLabel = (v: number) => String.fromCharCode(65 + v); // 0 -> A
