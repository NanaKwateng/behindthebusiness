import { useEffect, useState } from "react";
import { Link } from "../router";
import { DISCOVERY_URL, NAV } from "../content";
import styles from "./SiteNav.module.css";

type Props = {
  /** "photo": white text over the photo. "white": ink text on white. */
  theme: "photo" | "white";
  /** Route of the current page, for the active bar. */
  active: string;
  /** The home intro reveals the nav, so it starts hidden there. */
  intro?: boolean;
};

export default function SiteNav({ theme, active, intro = false }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const shown = open ? "white" : theme;

  return (
    <>
      <header
        className={`${styles.nav} ${intro ? styles.hidden : ""}`}
        data-theme={shown}
        data-intro="nav"
      >
        <Link to="/" className={styles.logo} aria-label="Behind the Business home" onClick={() => setOpen(false)}>
          Behind the Business
        </Link>

        <nav className={styles.pill} aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={styles.link}
              aria-current={n.to === active ? "page" : undefined}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className={styles.right}>
          <Link to="/contact-us" className={`${styles.glass} ${styles.account}`}>
            <span className={styles.icon} aria-hidden="true" />
            <span className={styles.ui}>Contact</span>
          </Link>
          <button
            type="button"
            className={`${styles.glass} ${styles.menuBtn}`}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className={styles.ui}>{open ? "Close" : "Menu"}</span>
          </button>
          <a className={styles.cta} href={DISCOVERY_URL} target="_blank" rel="noreferrer">
            <span className={styles.ui}>Book a Call</span>
          </a>
        </div>
      </header>

      <div id="site-menu" className={styles.menu} data-open={open} aria-hidden={!open}>
        <ul>
          {NAV.map((n) => (
            <li key={n.to}>
              <Link
                to={n.to}
                tabIndex={open ? 0 : -1}
                aria-current={n.to === active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
