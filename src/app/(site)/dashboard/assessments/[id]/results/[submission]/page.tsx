import type { Metadata } from "next";
import Link from "next/link";
import { gradeQuestion } from "@/app/actions/assessments";
import { QuestionView } from "@/components/QuestionView";
import { RichText } from "@/components/RichText";
import { requireTeacher } from "@/lib/auth";
import { getOwnedAssessment, getOwnedSubmission } from "@/lib/data";
import { scoreSubmission } from "@/lib/scoring";

export const metadata: Metadata = { title: "Grade" };

export default async function GradeSubmission(props: PageProps<"/dashboard/assessments/[id]/results/[submission]">) {
  const teacher = await requireTeacher();
  const { id, submission } = await props.params;
  const a = await getOwnedAssessment(teacher.id, id);
  const sub = await getOwnedSubmission(teacher.id, id, submission);
  const score = scoreSubmission(sub.items, sub.responses, sub.manualGrades);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href={`/dashboard/assessments/${a.id}/results`} className="text-sm text-muted hover:text-ink">
        ← All results
      </Link>
      <h1 className="h1 mt-2">{sub.studentName}</h1>
      <p className="mt-1 text-muted">
        {a.title} · {score.earned} / {score.possible} points
        {score.pending > 0 && ` · ${score.pending} to grade`}
      </p>
      <ol className="mt-6 space-y-4">
        {score.questions.map((q) =>
          q.question ? (
            <li key={q.index} className="card p-5">
              <QuestionView question={q.question} number={q.index + 1} showAnswer />
              <div
                className={`mt-4 rounded-lg border p-3 ${
                  q.correct === null ? "border-accent/40 bg-accent-soft/40" : q.correct ? "border-good/30 bg-good/5" : "border-bad/30 bg-bad/5"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Student answer</p>
                <p className="mt-1 whitespace-pre-wrap">
                  {q.response ? (q.question.type === "mc" ? <RichText text={q.response} /> : q.response) : <em className="text-muted">No answer</em>}
                </p>
                <p className="mt-2 text-sm font-semibold">
                  {q.correct === null ? "Needs grading" : `${q.points} / ${q.max} ${q.correct ? "✓" : "✗"}`}
                  {q.comment && <span className="ml-2 font-normal text-muted">“{q.comment}”</span>}
                </p>
              </div>
              <form action={gradeQuestion.bind(null, a.id, sub.id, q.index)} className="mt-3 flex flex-wrap items-end gap-2">
                <div>
                  <label className="label text-xs" htmlFor={`p${q.index}`}>
                    Points (0–{q.max})
                  </label>
                  <input
                    id={`p${q.index}`}
                    name="points"
                    type="number"
                    min={0}
                    max={q.max}
                    step={0.5}
                    defaultValue={q.question.type === "written" || sub.manualGrades[String(q.index)] ? (q.points ?? "") : ""}
                    placeholder={q.question.type === "written" ? "" : "auto"}
                    className="input w-24"
                  />
                </div>
                <div className="min-w-48 flex-1">
                  <label className="label text-xs" htmlFor={`c${q.index}`}>
                    Feedback (optional)
                  </label>
                  <input id={`c${q.index}`} name="comment" defaultValue={q.comment ?? ""} className="input" />
                </div>
                <button className="btn-secondary">{q.question.type === "written" ? "Save grade" : "Override"}</button>
              </form>
            </li>
          ) : null,
        )}
      </ol>
    </div>
  );
}
