import styles from "./Chars.module.css";

type Props = { text: string; line: number; className?: string };

/** One headline line, split into a span per character. Hidden from screen readers; the <h1> carries aria-label. */
export default function Chars({ text, line, className = "" }: Props) {
  return (
    <span className={`${styles.line} ${className}`} data-line={line} aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <span key={i} className={styles.char} data-char>
          {ch}
        </span>
      ))}
    </span>
  );
}