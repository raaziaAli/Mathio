import type { Metadata } from "next";
import Link from "next/link";
import { addClass, exitDepartment, removeClass } from "@/app/actions/assessments";
import { ConfirmButton } from "@/components/ConfirmButton";
import { DepartmentForms } from "@/components/DepartmentForms";
import { requireTeacher } from "@/lib/auth";
import { getDepartment, listAssessments, listClasses, listDepartmentAssessments } from "@/lib/data";

export const metadata: Metadata = { title: "Dashboard" };

const kindLabel = { homework: "Homework", quiz: "Quiz", test: "Test", review: "Review", custom: "Custom" } as const;

export default async function Dashboard() {
  const teacher = await requireTeacher();
  const [classes, assessments, department, shared] = await Promise.all([
    listClasses(teacher.id),
    listAssessments(teacher.id),
    getDepartment(teacher.id),
    listDepartmentAssessments(teacher.id),
  ]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted">Welcome, {teacher.name}</p>
          <h1 className="h1">Your assessments</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/bank" className="btn-secondary">
            Question bank
          </Link>
          <Link href="/dashboard/assessments/new" className="btn-primary">
            New assessment
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <section>
          {assessments.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="h3">No assessments yet</p>
              <p className="mt-2 text-muted">Start from a ready-made homework, quiz or unit test, or build your own.</p>
              <Link href="/dashboard/assessments/new" className="btn-primary mt-4">
                Create your first assessment
              </Link>
            </div>
          ) : (
            <ul className="card divide-y divide-line">
              {assessments.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <Link href={`/dashboard/assessments/${a.id}`} className="font-semibold hover:text-brand">
                      {a.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-muted">
                      {kindLabel[a.kind]} · {a.items.length} questions{a.className ? ` · ${a.className}` : ""} ·{" "}
                      {a.submissionCount} submitted
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.isOpen ? (
                      <span className="pill bg-good/10 text-good">Open · {a.shareCode}</span>
                    ) : (
                      <span className="pill bg-line text-muted">Closed</span>
                    )}
                    <Link href={`/dashboard/assessments/${a.id}/results`} className="btn-ghost">
                      Results
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-6">
        <div className="card p-5">
          <h2 className="h3">Department</h2>
          {department ? (
            <>
              <p className="mt-1 font-semibold">{department.name}</p>
              <p className="mt-1 text-sm text-muted">
                {department.members.length} {department.members.length === 1 ? "teacher" : "teachers"}:{" "}
                {department.members.map((m) => m.name).join(", ")}
              </p>
              <p className="mt-3 text-sm">
                Invite colleagues with code <span className="font-mono font-semibold tracking-wider">{department.joinCode}</span>
              </p>
              <Link href="/dashboard/department" className="btn-secondary mt-3 w-full">
                Shared library ({shared.length})
              </Link>
              <form action={exitDepartment} className="mt-2 text-right">
                <ConfirmButton className="btn-ghost text-xs" message="Leave this department? Your assessments stay with you.">
                  Leave department
                </ConfirmButton>
              </form>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted">Share assessments with colleagues and copy theirs.</p>
              <DepartmentForms />
            </>
          )}
        </div>
        <div className="card p-5">
          <h2 className="h3">Classes</h2>
          <p className="mt-1 text-sm text-muted">Assign assessments to a class to keep results organized.</p>
          <ul className="mt-3 space-y-1">
            {classes.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-lg px-2 py-1 hover:bg-paper">
                <span>{c.name}</span>
                <form action={removeClass.bind(null, c.id)}>
                  <ConfirmButton
                    className="btn-ghost text-xs"
                    message={`Remove ${c.name}? Its assessments and results are kept.`}
                  >
                    Remove
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
          <form action={addClass} className="mt-3 flex gap-2">
            <input name="name" className="input" placeholder="e.g. Period 3" aria-label="New class name" required />
            <button className="btn-secondary">Add</button>
          </form>
        </div>
        </aside>
      </div>
    </div>
  );
}
