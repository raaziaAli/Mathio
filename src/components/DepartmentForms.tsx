"use client";

import { useActionState } from "react";
import { enterDepartment, startDepartment } from "@/app/actions/assessments";

export function DepartmentForms() {
  const [joinState, join, joining] = useActionState(enterDepartment, {});
  const [startState, start, starting] = useActionState(startDepartment, {});
  return (
    <div className="mt-3 space-y-3">
      <form action={join} className="flex gap-2">
        <input name="code" className="input font-mono uppercase" placeholder="Join code" aria-label="Department join code" required />
        <button className="btn-secondary" disabled={joining}>
          Join
        </button>
      </form>
      {joinState.error && <p className="text-sm text-bad">{joinState.error}</p>}
      <p className="text-center text-xs text-muted">or</p>
      <form action={start} className="flex gap-2">
        <input name="name" className="input" placeholder="e.g. Lincoln High Math" aria-label="New department name" required />
        <button className="btn-secondary" disabled={starting}>
          Create
        </button>
      </form>
      {startState.error && <p className="text-sm text-bad">{startState.error}</p>}
    </div>
  );
}
