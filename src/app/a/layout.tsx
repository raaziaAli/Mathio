import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function StudentLayout({ children }: LayoutProps<"/a">) {
  return (
    <>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-2xl items-center px-4 py-3">
          <Link href="/a">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">{children}</main>
    </>
  );
}
