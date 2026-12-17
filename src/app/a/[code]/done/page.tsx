import type { Metadata } from "next";
import { getAssessmentByCode, getSubmissionForStudent } from "@/lib/data";
import { scoreSubmission } from "@/lib/scoring";

export const metadata: Metadata = { title: "Submitted" };

export default async function Done(props: PageProps<"/a/[code]/done">) {
  const { code } = await props.params;
  const s = (await props.searchParams).s;
  const a = await getAssessmentByCode(code);
  const sub = a && typeof s === "string" ? await getSubmissionForStudent(a.id, s) : null;
  if (!a || !sub) {
    return (
      <div className="card p-6">
        <h1 className="h2">Submitted</h1>
      </div>
    );
  }
  const score = scoreSubmission(sub.items, sub.responses, sub.manualGrades);
  return (
    <div className="card p-6">
      <p className="text-4xl">✓</p>
      <h1 className="h2 mt-2">Thanks, {sub.studentName}! Your answers are in.</h1>
      {a.showScore ? (
        <>
          <p className="mt-4 text-lg">
            Score so far:{" "}
            <span className="font-semibold">
              {score.earned} / {score.possible}
            </span>
          </p>
          {score.pending > 0 && (
            <p className="mt-1 text-muted">
              {score.pending} written {score.pending === 1 ? "answer is" : "answers are"} waiting for your teacher to grade.
            </p>
          )}
          <ol className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8">
            {score.questions.map((q) => (
              <li
                key={q.index}
                className={`rounded-lg px-2 py-1 text-center text-sm font-semibold ${
                  q.correct === null ? "bg-line text-muted" : q.correct ? "bg-good/10 text-good" : "bg-bad/10 text-bad"
                }`}
              >
                {q.index + 1} {q.correct === null ? "…" : q.correct ? "✓" : "✗"}
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p className="mt-2 text-muted">Your teacher will share your results.</p>
      )}
    </div>
  );
}
