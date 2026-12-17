import { getTemplate } from "@/content";
import type { Submission } from "@/db/schema";
import { scoreSubmission, type ScoreSummary } from "./scoring";

export interface ItemStats {
  index: number;
  skill: string;
  graded: number;
  correct: number;
  pending: number;
  /** Most common wrong answers among students who saw the same numbers. */
  commonWrong: { response: string; count: number }[];
}

export function analyzeItems(subs: Submission[], scores: ScoreSummary[]): ItemStats[] {
  const n = Math.max(0, ...subs.map((s) => s.items.length));
  const out: ItemStats[] = [];
  for (let i = 0; i < n; i++) {
    const rows = scores.map((sc) => sc.questions[i]).filter(Boolean);
    const graded = rows.filter((q) => q.correct !== null);
    // Group wrong answers by version (seed), then by the response, so "x = 3" on two different versions isn't merged.
    const wrong = new Map<string, number>();
    for (const q of graded) {
      if (q.correct || !q.response.trim() || q.question?.type === "written") continue;
      const key = `${q.item.seed}\u0000${q.response.trim()}`;
      wrong.set(key, (wrong.get(key) ?? 0) + 1);
    }
    const commonWrong = [...wrong.entries()]
      .filter(([, c]) => c >= 2)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 2)
      .map(([k, count]) => ({ response: k.split("\u0000")[1], count }));
    const templateId = rows[0]?.item.templateId;
    out.push({
      index: i,
      skill: (templateId && getTemplate(templateId)?.skill) || "Question",
      graded: graded.length,
      correct: graded.filter((q) => q.correct).length,
      pending: rows.length - graded.length,
      commonWrong,
    });
  }
  return out;
}

const csvCell = (v: string | number) => {
  const s = String(v);
  // Quote everything with special characters; neutralize spreadsheet formulas.
  const safe = /^[=+\-@]/.test(s) && Number.isNaN(Number(s)) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function resultsCsv(subs: Submission[]): string {
  const scores = subs.map((s) => scoreSubmission(s.items, s.responses, s.manualGrades));
  const n = Math.max(0, ...subs.map((s) => s.items.length));
  const header = ["Student", "Submitted", "Score", "Possible", "Percent", "Ungraded", ...Array.from({ length: n }, (_, i) => `Q${i + 1}`)];
  const lines = subs.map((s, k) => {
    const sc = scores[k];
    return [
      s.studentName,
      s.submittedAt.toISOString(),
      sc.earned,
      sc.possible,
      sc.possible ? Math.round((1000 * sc.earned) / sc.possible) / 10 : 0,
      sc.pending,
      ...Array.from({ length: n }, (_, i) => {
        const q = sc.questions[i];
        return q ? (q.points === null ? "ungraded" : q.points) : "";
      }),
    ]
      .map(csvCell)
      .join(",");
  });
  return [header.map(csvCell).join(","), ...lines].join("\r\n") + "\r\n";
}
