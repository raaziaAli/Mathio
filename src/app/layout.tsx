import type { Metadata } from "next";
import { Fraunces, Public_Sans } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const display = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const body = Public_Sans({ variable: "--font-public-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "MathIO: free math lessons and assessments", template: "%s · MathIO" },
  description:
    "Free, problem-first high school math lessons with an assessment builder, auto-graded online quizzes and printable tests with answer keys.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
