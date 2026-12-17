import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createFromPremade } from "@/app/actions/assessments";
import { PrintButton } from "@/components/PrintButton";
import { Figure } from "@/components/Figure";
import { RichText } from "@/components/RichText";
import { getCourse, getLesson, templatesForLesson } from "@/content";
import { premadeAssessments } from "@/content/premade";
import { getCurrentTeacher } from "@/lib/auth";
import { Rng } from "@/lib/questions/rng";

export async function generateMetadata(props: PageProps<"/courses/[course]/[lesson]">): Promise<Metadata> {
  const { course, lesson } = await props.params;
  const l = getLesson(course, lesson);
  return { title: l ? `Lesson ${l.number}: ${l.title}` : "Lesson" };
}

function Section({ title, children, className = "", id }: { title: string; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`print-break mt-8 scroll-mt-6 ${className}`}>
      <h2 className="h3 mb-3 border-b border-line pb-1">{title}</h2>
      {children}
    </section>
  );
}

export default async function LessonPage(props: PageProps<"/courses/[course]/[lesson]">) {
  const { course: courseSlug, lesson: lessonSlug } = await props.params;
  const course = getCourse(courseSlug);
  const lesson = getLesson(courseSlug, lessonSlug);
  if (!course || !lesson) notFound();
  const teacher = await getCurrentTeacher();
  const idx = course.lessons.indexOf(lesson);
  const prev = course.lessons[idx - 1];
  const next = course.lessons[idx + 1];
  const premades = premadeAssessments().filter((p) => p.templateIds.some((id) => templatesForLesson(lesson.slug).some((t) => t.id === id)));
  const samples = templatesForLesson(lesson.slug)
    .filter((t) => t.type !== "written")
    .slice(0, 3)
    .map((t) => t.generate(new Rng(2024)));

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <nav className="no-print mb-6 text-sm text-muted">
        <Link href={`/courses/${course.slug}`} className="hover:text-ink">
          {course.title}
        </Link>{" "}
        / Unit {lesson.unit} / Lesson {lesson.number}
      </nav>
      <p className="text-sm font-semibold uppercase tracking-wider text-brand">
        {course.title} · Lesson {lesson.number}
      </p>
      <h1 className="h1 mt-1">{lesson.title}</h1>
      <p className="mt-2 text-lg text-muted">{lesson.summary}</p>

      <div className="no-print mt-5 flex flex-wrap gap-2">
        <PrintButton label="Print student handout" />
        <Link href={`/practice/${lesson.slug}`} className="btn-primary">
          Practice this lesson
        </Link>
      </div>

      <Section title="Learning goals">
        <ul className="list-disc space-y-1 pl-6">
          {lesson.goals.map((g) => (
            <li key={g}>
              <RichText text={g} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Launch">
        <div className="rounded-xl border-l-4 border-accent bg-accent-soft/60 p-4 text-lg">
          <RichText text={lesson.launch} />
          <Figure svg={lesson.launchFigure} className="max-w-md" />
        </div>
      </Section>

      <Section title="Explore">
        <ol className="list-decimal space-y-4 pl-6">
          {lesson.explore.map((task, i) => (
            <li key={i} className="pl-1">
              <RichText text={task} />
              <div className="mt-2 hidden h-24 rounded border border-dashed border-line print:block" />
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Discuss" className="no-print">
        <ul className="list-disc space-y-2 pl-6">
          {lesson.discuss.map((d, i) => (
            <li key={i}>
              <RichText text={d} />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Key ideas" id="key-ideas">
        <div className="card space-y-3 p-5">
          {lesson.keyIdeas.map((k, i) => (
            <p key={i}>
              <RichText text={k} />
            </p>
          ))}
        </div>
      </Section>

      <Section title="Exit check">
        <ol className="list-decimal space-y-3 pl-6">
          {lesson.exitCheck.map((e, i) => (
            <li key={i}>
              <RichText text={e} />
              <div className="mt-2 hidden h-16 rounded border border-dashed border-line print:block" />
            </li>
          ))}
        </ol>
      </Section>

      <div className="no-print">
        <Section title="Practice from the question bank">
          <ol className="list-decimal space-y-3 pl-6">
            {samples.map((q, i) => (
              <li key={i}>
                <RichText text={q.prompt} />
                <Figure svg={q.figure} />
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted">
            These come from {templatesForLesson(lesson.slug).length} question templates. Each one can generate endless new versions.
          </p>
        </Section>

        <Section title="Teacher notes">
          {teacher ? (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold">Pacing</h3>
                <ul className="mt-1 list-disc pl-6 text-muted">
                  {lesson.teacher.timing.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold">What to look for</h3>
                <ul className="mt-1 list-disc space-y-1 pl-6">
                  {lesson.teacher.lookFors.map((t, i) => (
                    <li key={i}>
                      <RichText text={t} />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold">Common misconceptions</h3>
                <ul className="mt-1 list-disc space-y-1 pl-6">
                  {lesson.teacher.misconceptions.map((t, i) => (
                    <li key={i}>
                      <RichText text={t} />
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold">Answers</h3>
                <ol className="mt-1 list-decimal space-y-1 pl-6">
                  {lesson.teacher.answers.map((t, i) => (
                    <li key={i}>
                      <RichText text={t} />
                    </li>
                  ))}
                </ol>
              </div>
              <div className="card p-5">
                <h3 className="font-semibold">Assess this lesson</h3>
                <div className="mt-3 flex flex-col gap-2">
                  {premades.map((p) => (
                    <form key={p.id} action={createFromPremade.bind(null, p.id)} className="flex items-center justify-between gap-3">
                      <span className="text-sm">{p.title}</span>
                      <button className="btn-secondary shrink-0">Use this</button>
                    </form>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="card p-5 text-muted">
              <Link href="/signup" className="font-semibold text-brand">
                Create a free teacher account
              </Link>{" "}
              to see pacing, look-fors, common misconceptions, answers, and ready-made assessments for this lesson.
            </p>
          )}
        </Section>

        <nav className="mt-12 flex justify-between gap-4 text-sm">
          {prev ? (
            <Link href={`/courses/${course.slug}/${prev.slug}`} className="btn-secondary">
              ← Lesson {prev.number}: {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/courses/${course.slug}/${next.slug}`} className="btn-secondary">
              Lesson {next.number}: {next.title} →
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
