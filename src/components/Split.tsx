import { Fragment } from "react";

/** Character-by-character mask reveal (animated by Hero). Screen readers get the plain text. */
export function Chars({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span className="word" aria-hidden="true">
            {[...w].map((c, i) => (
              <span className="char-mask" key={i}>
                <span className="char">{c}</span>
              </span>
            ))}
          </span>
          {wi < words.length - 1 && " "}
        </Fragment>
      ))}
    </span>
  );
}

/** Line-by-line mask reveal. Add data-reveal="lines" to the parent heading. */
export function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((l) => (
        <span className="line" key={l}>
          <span className="line-inner">{l}</span>
        </span>
      ))}
    </>
  );
}
