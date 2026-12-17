import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { nextPracticeQuestion } from "@/app/actions/practice";
import { Practice } from "@/components/Practice";
import { courses } from "@/content";

function find(slug: string) {
  for (const course of courses) {
    const lesson = course.lessons.find((l) => l.slug === slug);
    if (lesson) return { course, lesson };
  }
  return null;
}

export async function generateMetadata(props: PageProps<"/practice/[lesson]">): Promise<Metadata> {
  const found = find((await props.params).lesson);
  return { title: found ? `Practice: ${found.lesson.title}` : "Practice" };
}

export default async function PracticePage(props: PageProps<"/practice/[lesson]">) {
  const found = find((await props.params).lesson);
  if (!found) notFound();
  const { course, lesson } = found;
  const first = await nextPracticeQuestion(lesson.slug);
  if (!first) notFound();
  const lessonUrl = `/courses/${course.slug}/${lesson.slug}`;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href={lessonUrl} className="text-sm text-muted hover:text-ink">
        ← {course.title} · Lesson {lesson.number}
      </Link>
      <h1 className="h1 mt-2">Practice: {lesson.title}</h1>
      <p className="mt-1 text-muted">
        Unlimited questions with instant feedback and worked solutions. Miss one, and the next question practices the same
        idea with new numbers.
      </p>
      <div className="mt-6">
        <Practice lesson={lesson.slug} lessonUrl={lessonUrl} first={first} />
      </div>
    </div>
  );
}
