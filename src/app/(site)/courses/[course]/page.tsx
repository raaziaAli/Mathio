import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, templatesForLesson } from "@/content";

export async function generateMetadata(props: PageProps<"/courses/[course]">): Promise<Metadata> {
  const course = getCourse((await props.params).course);
  return { title: course?.title ?? "Course" };
}

export default async function CoursePage(props: PageProps<"/courses/[course]">) {
  const course = getCourse((await props.params).course);
  if (!course) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="h1">{course.title}</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">{course.summary}</p>
      {course.units.map((unit) => (
        <section key={unit.number} className="mt-10">
          <h2 className="h2">
            Unit {unit.number}: {unit.title}
          </h2>
          <p className="mt-1 text-muted">{unit.summary}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {course.lessons
              .filter((l) => l.unit === unit.number)
              .map((l) => (
                <Link
                  key={l.slug}
                  href={`/courses/${course.slug}/${l.slug}`}
                  className="card group p-5 transition-shadow hover:shadow-md"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand">Lesson {l.number}</p>
                  <h3 className="h3 mt-1 group-hover:text-brand">{l.title}</h3>
                  <p className="mt-1 text-sm text-muted">{l.summary}</p>
                  <p className="mt-3 text-xs text-muted">{templatesForLesson(l.slug).length} practice question templates</p>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
