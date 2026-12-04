import { Link } from "../router";
import Words from "../shared/Words";
import styles from "./HeroCopy.module.css";

const LINE_1 = "Enough On Your Plate";
const LINE_2 = "Let Us Handle the Rest";

export default function HeroCopy() {
  return (
    <div className={styles.layer} data-hero="copy">
      <div className={styles.column}>
        <div className={styles.badge} data-intro="badge">
          <span className={styles.square} />
          <span className={styles.badgeText}>Skilled virtual professionals, personally vetted</span>
        </div>
        <h1 className={styles.headline} aria-label={`${LINE_1}. ${LINE_2}`} data-intro="headline">
          <span className={styles.line} aria-hidden="true">
            <Words text={LINE_1} className={styles.word} />
          </span>
          <span className={styles.line} aria-hidden="true">
            <Words text={LINE_2} className={styles.word} />
          </span>
        </h1>
      </div>

      <div className={styles.buttons} data-intro="buttons">
        <Link to="/contact-us" className={`${styles.button} ${styles.light}`}>
          <span className={styles.buttonText}>Book a Discovery Call</span>
        </Link>
        <Link to="/why-work-with-us" className={`${styles.button} ${styles.outline}`}>
          <span className={`${styles.buttonText} ${styles.strong}`}>How It Works</span>
        </Link>
      </div>

      <p className={styles.lead} data-intro="lead">
        Connect with skilled virtual professionals who take meaningful work off your plate, giving you more time,
        space, and freedom to focus on what matters, without stretching your budget.
      </p>
    </div>
  );
}
