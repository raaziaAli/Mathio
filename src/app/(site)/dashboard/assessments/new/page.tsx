import type { Metadata } from "next";
import { createBlank, createFromPremade } from "@/app/actions/assessments";
import { getCourse } from "@/content";
import { premadeAssessments, type PremadeKind } from "@/content/premade";
import { requireTeacher } from "@/lib/auth";

export const metadata: Metadata = { title: "New assessment" };

const groups: { kind: PremadeKind; title: string }[] = [
  { kind: "test", title: "Unit tests" },
  { kind: "review", title: "Unit reviews" },
  { kind: "quiz", title: "Quizzes" },
  { kind: "homework", title: "Homework" },
];

export default async function NewAssessment() {
  await requireTeacher();
  const premades = premadeAssessments();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="h1">New assessment</h1>
      <p className="mt-2 text-muted">
        Pick a ready-made assessment to customize, or start blank and add questions from the bank. Every question gets fresh
        numbers when it’s created.
      </p>

      <form action={createBlank} className="card mt-8 flex flex-wrap items-end gap-3 p-5">
        <div className="min-w-60 flex-1">
          <label htmlFor="title" className="label">
            Start from scratch
          </label>
          <input id="title" name="title" className="input" placeholder="Assessment title" />
        </div>
        <button className="btn-primary">Create blank assessment</button>
      </form>

      {groups.map((g) => (
        <section key={g.kind} className="mt-10">
          <h2 className="h2">{g.title}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {premades
              .filter((p) => p.kind === g.kind)
              .map((p) => (
                <form key={p.id} action={createFromPremade.bind(null, p.id)} className="card flex flex-col justify-between gap-3 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand">{getCourse(p.courseSlug)?.title}</p>
                    <p className="font-semibold">{p.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {p.templateIds.length} questions · {p.description}
                    </p>
                  </div>
                  <button className="btn-secondary self-start">Use this</button>
                </form>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
