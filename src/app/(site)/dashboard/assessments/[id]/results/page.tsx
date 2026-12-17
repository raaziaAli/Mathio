import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "@/components/RichText";
import { getTemplate } from "@/content";
import { requireTeacher } from "@/lib/auth";
import { getOwnedAssessment, listSubmissions } from "@/lib/data";
import { analyzeItems } from "@/lib/analysis";
import { scoreSubmission } from "@/lib/scoring";

export const metadata: Metadata = { title: "Results" };

function pct(n: number, d: number) {
  return d === 0 ? "–" : `${Math.round((100 * n) / d)}%`;
}

export default async function Results(props: PageProps<"/dashboard/assessments/[id]/results">) {
  const teacher = await requireTeacher();
  const { id } = await props.params;
  const a = await getOwnedAssessment(teacher.id, id);
  const subs = await listSubmissions(teacher.id, id);
  const scored = subs.map((s) => ({ s, score: scoreSubmission(s.items, s.responses, s.manualGrades) }));

  // Skill report: how each skill went across all submissions (grouped by template, so it survives new versions).
  const bySkill = new Map<string, { skill: string; earned: number; possible: number; graded: number }>();
  for (const { score } of scored) {
    for (const q of score.questions) {
      if (q.correct === null) continue;
      const t = getTemplate(q.item.templateId);
      const key = q.item.templateId;
      const row = bySkill.get(key) ?? { skill: t?.skill ?? key, earned: 0, possible: 0, graded: 0 };
      row.earned += q.points ?? 0;
      row.possible += q.max;
      row.graded += 1;
      bySkill.set(key, row);
    }
  }
  const skills = [...bySkill.values()].sort((x, y) => x.earned / (x.possible || 1) - y.earned / (y.possible || 1));
  const pendingTotal = scored.reduce((n, x) => n + x.score.pending, 0);
  const items = analyzeItems(subs, scored.map((x) => x.score));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href={`/dashboard/assessments/${a.id}`} className="text-sm text-muted hover:text-ink">
        ← Back to {a.title}
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="h1">Results</h1>
        {subs.length > 0 && (
          <a href={`/dashboard/assessments/${a.id}/results/export`} className="btn-secondary">
            Download CSV
          </a>
        )}
      </div>
      <p className="mt-1 text-muted">
        {subs.length} {subs.length === 1 ? "submission" : "submissions"}
        {pendingTotal > 0 && ` · ${pendingTotal} written ${pendingTotal === 1 ? "answer" : "answers"} to grade`}
      </p>

      {subs.length === 0 ? (
        <div className="card mt-6 p-8 text-center text-muted">
          No submissions yet. {a.isOpen ? `Students can join with code ${a.shareCode}.` : "Open the assessment so students can answer."}
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-8">
          <div className="card h-fit overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="p-3 font-medium">Student</th>
                  <th className="p-3 font-medium">Score</th>
                  <th className="p-3 font-medium">Percent</th>
                  <th className="p-3 font-medium">To grade</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {scored.map(({ s, score }) => (
                  <tr key={s.id}>
                    <td className="p-3 font-medium">{s.studentName}</td>
                    <td className="p-3">
                      {score.earned} / {score.possible}
                    </td>
                    <td className="p-3">{pct(score.earned, score.possible)}</td>
                    <td className="p-3">{score.pending > 0 ? <span className="pill bg-accent-soft text-accent">{score.pending}</span> : "–"}</td>
                    <td className="p-3 text-right">
                      <Link href={`/dashboard/assessments/${a.id}/results/${s.id}`} className="btn-ghost">
                        {score.pending > 0 ? "Grade" : "View"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card overflow-x-auto">
            <h2 className="h3 px-4 pt-4">Question analysis</h2>
            <p className="px-4 text-sm text-muted">Questions most students missed are worth reteaching. Repeated wrong answers often point to a specific misconception.</p>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="border-y border-line text-muted">
                <tr>
                  <th className="p-3 font-medium">#</th>
                  <th className="p-3 font-medium">Skill</th>
                  <th className="p-3 font-medium">Correct</th>
                  <th className="p-3 font-medium">Common wrong answers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((it) => {
                  const p = it.graded ? it.correct / it.graded : 0;
                  return (
                    <tr key={it.index}>
                      <td className="p-3 font-semibold">{it.index + 1}</td>
                      <td className="p-3">{it.skill}</td>
                      <td className="p-3">
                        {it.graded ? (
                          <span className={`font-semibold ${p < 0.5 ? "text-bad" : p < 0.8 ? "text-accent" : "text-good"}`}>
                            {pct(it.correct, it.graded)}
                          </span>
                        ) : (
                          "–"
                        )}
                        {it.pending > 0 && <span className="ml-1 text-xs text-muted">({it.pending} to grade)</span>}
                      </td>
                      <td className="p-3 text-muted">
                        {it.commonWrong.length
                          ? it.commonWrong.map((w, i) => (
                              <span key={i} className="mr-3 whitespace-nowrap">
                                {w.response.startsWith("\\(") ? <RichText text={w.response} /> : <code>{w.response}</code>} ×{w.count}
                              </span>
                            ))
                          : "–"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </div>

          <aside className="card h-fit p-5">
            <h2 className="h3">Skill report</h2>
            <p className="mt-1 text-sm text-muted">Weakest skills first.</p>
            <ul className="mt-4 space-y-3">
              {skills.map((k) => {
                const p = k.possible ? k.earned / k.possible : 0;
                return (
                  <li key={k.skill}>
                    <div className="flex justify-between gap-2 text-sm">
                      <span>{k.skill}</span>
                      <span className="font-semibold">{pct(k.earned, k.possible)}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-line">
                      <div
                        className={`h-2 rounded-full ${p < 0.5 ? "bg-bad" : p < 0.8 ? "bg-accent" : "bg-good"}`}
                        style={{ width: `${Math.round(p * 100)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}
