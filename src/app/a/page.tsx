import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Join an assessment" };

export default async function Join(props: PageProps<"/a">) {
  const code = (await props.searchParams).code;
  if (typeof code === "string" && code.trim()) redirect(`/a/${encodeURIComponent(code.trim().toUpperCase())}`);
  return (
    <div className="card p-6">
      <h1 className="h2">Join an assessment</h1>
      <p className="mt-1 text-muted">Enter the code your teacher shared.</p>
      <form method="get" className="mt-4 flex gap-2">
        <input
          name="code"
          className="input font-mono text-lg uppercase tracking-widest"
          placeholder="ABC123"
          aria-label="Assessment code"
          autoCapitalize="characters"
          autoComplete="off"
          required
        />
        <button className="btn-primary">Go</button>
      </form>
    </div>
  );
}
