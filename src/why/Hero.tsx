import { Link } from "../router";
import { DISCOVERY_URL } from "../content";
import Chars from "./Chars";
import { ASSETS, HERO } from "./copy";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.top}>
        <p className={`${styles.eyebrow} ${styles.r}`} data-reveal="label">
          {HERO.eyebrow}
        </p>
        <h1 className={`${styles.h1} ${styles.r}`} data-reveal="headline" aria-label={HERO.lines.join(" ")}>
          {HERO.lines.map((l, i) => (
            <Chars key={l} text={l} line={i + 1} className={i === 1 ? styles.blue : ""} />
          ))}
        </h1>
      </div>

      <div className={`${styles.callout} ${styles.r}`} data-reveal="callout">
        <div className={styles.card}>
          <div className={styles.cardRow}>
            <div className={styles.stat}>
              <span>{HERO.stat}</span>
              <span className={styles.muted}>{HERO.statNote}</span>
            </div>
            <Link to={HERO.more.to} className={styles.more}>
              <span className={styles.moreLabel}>{HERO.more.label}</span>
              <img src={`${ASSETS}/arrow-sm.svg`} width={11} height={11} alt="" />
            </Link>
          </div>
          <img className={styles.eye} src={`${ASSETS}/eye-card.webp`} width={940} height={788} alt={HERO.eyeAlt} />
        </div>
        <div className={styles.pager} aria-hidden="true">
          <span className={`${styles.pip} ${styles.pipOn}`} />
          <span className={styles.pip} />
          <span className={styles.pip} />
          <span className={styles.pip} />
        </div>
      </div>

      <div className={styles.bottom}>
        <p className={`${styles.body} ${styles.r}`} data-reveal="body">
          {HERO.body}
        </p>
        <div className={`${styles.buttons} ${styles.r}`} data-reveal="buttons">
          <a className={`${styles.btn} ${styles.primary}`} href={DISCOVERY_URL} target="_blank" rel="noreferrer">
            {HERO.primary}
          </a>
          <Link to={HERO.secondary.to} className={`${styles.btn} ${styles.outline}`}>
            {HERO.secondary.label}
          </Link>
        </div>
      </div>

      <div className={`${styles.scroll} ${styles.r}`} data-reveal="scroll">
        <span>{HERO.scroll}</span>
        <span className={styles.circle} aria-hidden="true">
          ↓
        </span>
      </div>
    </section>
  );
}