import type { Metadata } from "next";
import Link from "next/link";
import { submitAnswers } from "@/app/actions/student";
import { Figure } from "@/components/Figure";
import { RichText } from "@/components/RichText";
import { StudentForm } from "@/components/StudentForm";
import { getAssessmentByCode } from "@/lib/data";
import { generateItem } from "@/lib/questions/generate";
import { personalize, randomVariant } from "@/lib/questions/personalize";

export const metadata: Metadata = { title: "Assessment" };

export default async function TakeAssessment(props: PageProps<"/a/[code]">) {
  const { code } = await props.params;
  const a = await getAssessmentByCode(code);
  if (!a) {
    return (
      <div className="card p-6">
        <h1 className="h2">We couldn’t find that code</h1>
        <p className="mt-2 text-muted">Check the code with your teacher and try again.</p>
        <Link href="/a" className="btn-secondary mt-4">
          Enter a different code
        </Link>
      </div>
    );
  }
  if (!a.isOpen) {
    return (
      <div className="card p-6">
        <h1 className="h2">{a.title}</h1>
        <p className="mt-2 text-muted">This assessment isn’t open right now. Your teacher will let you know when to start.</p>
      </div>
    );
  }
  // With unique versions on, each visit draws its own numbers; the variant travels with the form.
  const variant = a.uniquePerStudent ? randomVariant() : 0;
  const questions = personalize(a.items, variant).map(generateItem);
  return (
    <div>
      <h1 className="h2">{a.title}</h1>
      <p className="mt-1 text-muted">{questions.length} questions. Answer each one, then submit at the bottom.</p>
      <div className="mt-6">
        <StudentForm action={submitAnswers.bind(null, a.shareCode, a.version, variant)}>
          <div className="card p-5">
            <label htmlFor="studentName" className="label">
              Your name
            </label>
            <input id="studentName" name="studentName" className="input" autoComplete="name" required maxLength={100} />
          </div>
          {questions.map((q, i) =>
            q ? (
              <fieldset key={i} className="card p-5">
                <legend className="sr-only">Question {i + 1}</legend>
                <div className="flex gap-3">
                  <span className="font-display font-semibold text-brand">{i + 1}.</span>
                  <div className="min-w-0 flex-1">
                    <RichText text={q.prompt} />
                    <Figure svg={q.figure} />
                    {q.type === "mc" && (
                      <div className="mt-3 space-y-2">
                        {q.choices!.map((c, j) => (
                          <label
                            key={j}
                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2 hover:bg-paper has-[:checked]:border-brand has-[:checked]:bg-brand-soft"
                          >
                            <input type="radio" name={`r${i}`} value={c} className="accent-brand" />
                            <RichText text={c} />
                          </label>
                        ))}
                      </div>
                    )}
                    {q.type === "numeric" && (
                      <div className="mt-3">
                        <input name={`r${i}`} className="input max-w-xs font-mono" autoComplete="off" aria-label={`Answer to question ${i + 1}`} />
                        <p className="mt-1 text-xs text-muted">Enter a number. Fractions like 3/4 and decimals are fine.</p>
                      </div>
                    )}
                    {q.type === "written" && (
                      <textarea
                        name={`r${i}`}
                        rows={5}
                        className="input mt-3"
                        aria-label={`Answer to question ${i + 1}`}
                        placeholder="Show your work and explain your thinking."
                      />
                    )}
                  </div>
                </div>
              </fieldset>
            ) : null,
          )}
        </StudentForm>
      </div>
    </div>
  );
}
