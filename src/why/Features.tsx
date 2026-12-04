import { ASSETS, FEATURES } from "./copy";
import styles from "./Features.module.css";

type Props = {
  active: number | null;
  onEnter: (i: number) => void;
  onLeave: (i: number) => void;
};

export default function Features({ active, onEnter, onLeave }: Props) {
  return (
    <section className={styles.features}>
      <h2 className={styles.heading}>
        <span className={styles.line}>{FEATURES.lines[0]}</span>
        <span className={`${styles.line} ${styles.blue}`}>{FEATURES.lines[1]}</span>
      </h2>
      <p className={styles.lead}>{FEATURES.lead}</p>

      <div className={styles.cards}>
        {FEATURES.cards.map((c, i) => (
          <article
            key={c.title}
            className={styles.card}
            tabIndex={0}
            data-active={active === i}
            // touch fires pointerleave right after a tap, so only a mouse hovers
            onPointerEnter={(e) => e.pointerType === "mouse" && onEnter(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && onLeave(i)}
            onFocus={() => onEnter(i)}
            onBlur={() => onLeave(i)}
          >
            <div className={styles.head}>
              <h3 className={styles.title}>{c.title}</h3>
              <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <p className={styles.copy}>{c.text}</p>
            <div className={styles.arrow}>
              <div className={styles.arrowInner}>
                <img src={`${ASSETS}/arrow-lg.svg`} width={21} height={21} alt="" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}