import { Link } from "../router";
import Words from "../shared/Words";
import Wordmark from "../shared/Wordmark";
import styles from "./Ready.module.css";

const HEAD_A = "You Run the Business";
const HEAD_B = "We’re Right Behind It";

export default function Ready({ card }: { card: string | null }) {
  return (
    <section className={styles.ready} data-ready="section" aria-label="Behind the Business">
      <div className={styles.wordmark} data-ready="wordmark" data-ready-item>
        <Wordmark className={styles.wordmarkSvg} />
      </div>

      <div className={styles.cardBox} data-ready="card" data-ready-item>
        <div className={styles.float} data-ready="float">
          <img className={styles.cardImg} data-ready="img" src={card ?? undefined} alt="" draggable={false} />
        </div>
      </div>

      <h2 aria-label={`${HEAD_A}. ${HEAD_B}`}>
        <span className={`${styles.head} ${styles.headA}`} data-ready="h2a" data-ready-item aria-hidden="true">
          <Words text={HEAD_A} className={styles.word} />
        </span>
        <span className={`${styles.head} ${styles.headB}`} data-ready="h2b" data-ready-item aria-hidden="true">
          <Words text={HEAD_B} className={styles.word} />
        </span>
      </h2>

      <Link to="/about-us" className={styles.more} data-ready="more" data-ready-item>
        <img className={styles.plus} src="https://assets.uberdesigner.ai/portale/icon-plus.svg" alt="" />
        <span className={styles.moreText}>More</span>
      </Link>

      <p className={styles.text} data-ready="text" data-ready-item>
        We connect growing businesses with skilled, reliable virtual professionals, giving you back the time, energy,
        and space to focus on what matters most.
      </p>

      <Link to="/contact-us" className={styles.dark} data-ready="button" data-ready-item>
        <span className={styles.darkText}>Book a Discovery Call</span>
      </Link>

      <p className={styles.scroll} data-ready="scroll" data-ready-item>
        Scroll down for more ↓
      </p>
    </section>
  );
}
