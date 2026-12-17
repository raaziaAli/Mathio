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
          <div className="flex gap-4">
            <Link href="/courses" className="hover:text-ink">
              All courses
            </Link>
            <Link href="/a" className="hover:text-ink">
              Students: join with a code
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
