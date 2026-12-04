import { Link } from "../router";
import { EMAIL, NAV, TAGLINE, WHATSAPP, WHATSAPP_URL } from "../content";
import styles from "./Footer.module.css";

/** Carries its own portale scope so it looks the same under every page. */
export default function Footer() {
  return (
    <footer className={`theme-portale ${styles.footer}`}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <p className={styles.logo}>Behind the Business</p>
          <p className={styles.tag}>{TAGLINE}</p>
        </div>
        <nav className={styles.col} aria-label="Footer">
          <p className={styles.head}>Explore</p>
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={styles.link}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className={styles.col}>
          <p className={styles.head}>Connect with us</p>
          <a className={styles.link} href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <a className={styles.link} href={WHATSAPP_URL} target="_blank" rel="noreferrer">
            WhatsApp: {WHATSAPP}
          </a>
        </div>
      </div>
      <p className={styles.small}>© {new Date().getFullYear()} Behind the Business. All rights reserved.</p>
    </footer>
  );
}
