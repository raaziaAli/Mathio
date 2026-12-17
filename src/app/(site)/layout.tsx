import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <footer className="no-print border-t border-line py-8 text-sm text-muted">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4">
          <p>MathIO: free math lessons and assessments for every classroom.</p>
          <Link href="/courses/algebra-1" className="hover:text-ink">
            Browse Algebra 1
          </Link>
        </div>
      </footer>
    </>
  );
}
