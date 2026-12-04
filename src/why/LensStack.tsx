import type { CSSProperties } from "react";
import { ASSETS } from "./copy";
import styles from "./LensStack.module.css";

const LAYERS = [
  { src: `${ASSETS}/lens-1.webp`, width: 631 },
  { src: `${ASSETS}/lens-2.webp`, width: 587 },
  { src: `${ASSETS}/lens-3.webp`, width: 581 },
  { src: `${ASSETS}/lens-4.webp`, width: 569 },
];

export default function LensStack({ active }: { active: number | null }) {
  return (
    <div className={styles.box} data-scene="lens" aria-hidden="true">
      {LAYERS.map((l, i) => (
        <div key={l.src} className={styles.layer} style={{ "--i": i - 1.5 } as CSSProperties}>
          <img className={styles.img} src={l.src} width={l.width} height={1100} alt="" draggable={false} />
          <span className={styles.dot} data-on={active === i} />
        </div>
      ))}
    </div>
  );
}