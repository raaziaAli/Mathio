import { getTemplate } from "@/content";
import { Rng } from "./rng";
import type { AssessmentItem, GeneratedQuestion } from "./types";

export type { AssessmentItem };

/** Re-create the exact question for an item. Returns undefined if the template no longer exists. */
export function generateItem(item: AssessmentItem): GeneratedQuestion | undefined {
  const t = getTemplate(item.templateId);
  if (!t) return undefined;
  return t.generate(new Rng(item.seed));
}
