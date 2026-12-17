import katex from "katex";
import { Fragment } from "react";
import { splitMath } from "@/lib/richtext";

/** Renders **bold** in plain text segments. */
function TextWithBold({ text }: { text: string }) {
  const pieces = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {pieces.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

/**
 * Rich text with LaTeX: \( inline \) and \[ display \].
 * Rendered on the server with KaTeX, so pages print correctly without JavaScript.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {splitMath(text).map((part, i) => {
        if (part.kind === "text") return <TextWithBold key={i} text={part.value} />;
        const html = katex.renderToString(part.value, {
          displayMode: part.kind === "display",
          throwOnError: false,
          output: "htmlAndMathml",
        });
        return part.kind === "display" ? (
          <span key={i} className="block" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
        );
      })}
    </span>
  );
}
