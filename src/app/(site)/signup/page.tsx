import type { Metadata } from "next";
import { signup } from "@/app/actions/auth";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Create a free account" };

export default function SignupPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="h2 mb-2 text-center">Create your free teacher account</h1>
      <p className="mb-6 text-center text-muted">Lessons, the full question bank, and every assessment feature. No trial, no paywall.</p>
      <AuthForm mode="signup" action={signup} />
    </div>
  );
}
