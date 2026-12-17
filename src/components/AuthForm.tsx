"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "@/app/actions/auth";

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "signup";
  action: (prev: AuthState, form: FormData) => Promise<AuthState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="card space-y-4 p-6">
      {mode === "signup" && (
        <div>
          <label className="label" htmlFor="name">
            Your name
          </label>
          <input className="input" id="name" name="name" autoComplete="name" defaultValue={state.values?.name} required />
        </div>
      )}
      <div>
        <label className="label" htmlFor="email">
          School email
        </label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} required />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Password
        </label>
        <input
          className="input"
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          minLength={mode === "signup" ? 8 : undefined}
          required
        />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">
          {state.error}
        </p>
      )}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "One moment…" : mode === "signup" ? "Create free account" : "Sign in"}
      </button>
      <p className="text-center text-sm text-muted">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <Link className="font-semibold text-brand" href="/login">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to MathIO?{" "}
            <Link className="font-semibold text-brand" href="/signup">
              Create a free account
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
