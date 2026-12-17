import type { Metadata } from "next";
import Link from "next/link";
import { copyToMine } from "@/app/actions/assessments";
import { requireTeacher } from "@/lib/auth";
import { getDepartment, listDepartmentAssessments } from "@/lib/data";

export const metadata: Metadata = { title: "Department library" };

export default async function DepartmentLibrary() {
  const teacher = await requireTeacher();
  const [department, shared] = await Promise.all([getDepartment(teacher.id), listDepartmentAssessments(teacher.id)]);
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/dashboard" className="text-sm text-muted hover:text-ink">
        ← Dashboard
      </Link>
      <h1 className="h1 mt-2">{department ? `${department.name} library` : "Department library"}</h1>
      <p className="mt-2 text-muted">
        Assessments your colleagues shared. Copying one makes your own private version you can edit, without changing theirs.
        To share one of yours, tick “Share with my department” in its settings.
      </p>
      {!department ? (
        <p className="card mt-6 p-6 text-muted">Join or create a department from your dashboard first.</p>
      ) : shared.length === 0 ? (
        <p className="card mt-6 p-6 text-muted">Nothing shared yet.</p>
      ) : (
        <ul className="card mt-6 divide-y divide-line">
          {shared.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold">{a.title}</p>
                <p className="text-sm text-muted">
                  {a.items.length} questions · shared by {a.author}
                </p>
              </div>
              <form action={copyToMine.bind(null, a.id)}>
                <button className="btn-secondary">Make a copy</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
