"use client";

import { useActionState } from "react";
import type { SubmitState } from "@/app/actions/student";

export function StudentForm({
  action,
  children,
}: {
  action: (prev: SubmitState, form: FormData) => Promise<SubmitState>;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-6">
      {children}
      {state.error && (
        <p role="alert" className="rounded-lg bg-bad/10 px-3 py-2 text-bad">
          {state.error}
        </p>
      )}
      <button className="btn-primary w-full py-3 text-base" disabled={pending}>
        {pending ? "Submitting…" : "Submit answers"}
      </button>
    </form>
  );
}
