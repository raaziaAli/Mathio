import Link from "next/link";
import { getCurrentTeacher } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { Logo } from "./Logo";

export async function SiteHeader() {
  const teacher = await getCurrentTeacher();
  return (
    <header className="no-print border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label="MathIO home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-3">
          <Link href="/courses" className="btn-ghost">
            Courses
          </Link>
          <Link href="/practice" className="btn-ghost">
            Practice
          </Link>
          {teacher ? (
            <>
              <Link href="/dashboard" className="btn-ghost">
                Dashboard
              </Link>
              <Link href="/dashboard/bank" className="btn-ghost hidden sm:inline-flex">
                Question bank
              </Link>
              <form action={logout}>
                <button className="btn-ghost" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary">
                Create free account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
