import type { Metadata } from "next";
import Link from "next/link";
import { addTemplate } from "@/app/actions/assessments";
import { QuestionView } from "@/components/QuestionView";
import { courses, questionTemplates } from "@/content";
import { requireTeacher } from "@/lib/auth";
import { listAssessments } from "@/lib/data";
import { Rng } from "@/lib/questions/rng";

export const metadata: Metadata = { title: "Question bank" };

const typeLabel = { mc: "Multiple choice", numeric: "Numeric", written: "Show your work" } as const;

async function addToAssessment(templateId: string, form: FormData) {
  "use server";
  const id = String(form.get("assessmentId") ?? "");
  if (id) await addTemplate(id, templateId);
}

export default async function Bank(props: PageProps<"/dashboard/bank">) {
  const teacher = await requireTeacher();
  const sp = await props.searchParams;
  const lessons = courses.flatMap((c) => c.lessons);
  const lesson = typeof sp.lesson === "string" ? sp.lesson : "";
  const type = typeof sp.type === "string" ? sp.type : "";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const assessments = await listAssessments(teacher.id);
  const results = questionTemplates.filter(
    (t) => (!lesson || t.lesson === lesson) && (!type || t.type === type) && (!q || t.skill.toLowerCase().includes(q)),
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="h1">Question bank</h1>
      <p className="mt-2 text-muted">
        {questionTemplates.length} templates. Each preview shows one version; every time a question is added to an
        assessment it gets its own numbers.
      </p>
      <form method="get" className="card mt-6 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <input name="q" defaultValue={q} className="input" placeholder="Search skills" aria-label="Search skills" />
        <select name="lesson" defaultValue={lesson} className="input" aria-label="Lesson">
          <option value="">All lessons</option>
          {courses.map((c) => (
            <optgroup key={c.slug} label={c.title}>
              {c.lessons.map((l) => (
                <option key={l.slug} value={l.slug}>
                  Lesson {l.number}: {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <select name="type" defaultValue={type} className="input" aria-label="Question type">
          <option value="">All types</option>
          {Object.entries(typeLabel).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button className="btn-primary">Filter</button>
      </form>
      <p className="mt-4 text-sm text-muted">{results.length} matching</p>
      <ul className="mt-2 space-y-4">
        {results.map((t) => {
          const l = lessons.find((x) => x.slug === t.lesson);
          return (
            <li key={t.id} className="card p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {l && <span className="pill bg-brand-soft text-brand">Lesson {l.number}</span>}
                  <span className="text-sm font-semibold">{t.skill}</span>
                  <span className="pill bg-line text-muted">{typeLabel[t.type]}</span>
                  <span className="text-muted" title={`Difficulty ${t.difficulty} of 3`}>
                    {"●".repeat(t.difficulty)}
                    {"○".repeat(3 - t.difficulty)}
                  </span>
                </div>
                {assessments.length > 0 ? (
                  <form action={addToAssessment.bind(null, t.id)} className="flex gap-2">
                    <select name="assessmentId" className="input py-1 text-sm" aria-label="Add to assessment">
                      {assessments.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                    <button className="btn-secondary shrink-0 px-3 py-1">Add</button>
                  </form>
                ) : (
                  <Link href="/dashboard/assessments/new" className="btn-ghost text-sm">
                    Create an assessment to add questions
                  </Link>
                )}
              </div>
              <QuestionView question={t.generate(new Rng(11))} showAnswer />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
