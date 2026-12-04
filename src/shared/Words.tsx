import { Fragment } from "react";

/** Splits a line into one span per word (for the reveal). Spaces stay as text between the spans. */
export default function Words({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span data-word className={className}>
            {w}
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}
