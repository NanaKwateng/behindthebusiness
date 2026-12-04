import Wordmark from "../shared/Wordmark";
import styles from "./Preloader.module.css";

export default function Preloader() {
  return (
    <div className={styles.root} data-preloader>
      <div className={styles.wordmark} data-intro="wordmark">
        <Wordmark />
      </div>
      <p className={styles.counter} data-intro="counter">
        <span data-count>00</span>%
      </p>
    </div>
  );
}
