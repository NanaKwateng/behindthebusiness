import { useEffect, useState } from "react";
import { Link } from "../router";
import { DISCOVERY_URL, NAV } from "../content";
import { ArrowUpRight } from "./Icons";
import s from "./Nav.module.css";

/** "dark": over the field (white logo, white buttons). "light": over section 2 (graphite logo, sky buttons). */
export default function Nav({ theme }: { theme: "dark" | "light" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={s.nav} data-theme={open ? "light" : theme} data-reveal="nav">
        <Link to="/" className={s.logo} aria-label="Behind the Business home" onClick={() => setOpen(false)}>
          <span>Behind</span>
          <span>the Business</span>
        </Link>

        <nav className={s.pill} aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className={s.link} aria-current={n.to === "/about-us" ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className={s.right}>
          <button type="button" className={s.menuBtn} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span>{open ? "Close" : "Menu"}</span>
          </button>
          <a className={s.schedule} href={DISCOVERY_URL} target="_blank" rel="noreferrer">
            <span className={s.label}>Book a call</span>
            <span className={s.circle}>
              <ArrowUpRight className={s.arrow} />
            </span>
          </a>
        </div>
      </header>

      <div className={s.menu} data-open={open} aria-hidden={!open}>
        <ul>
          {NAV.map((n) => (
            <li key={n.to}>
              <Link
                to={n.to}
                tabIndex={open ? 0 : -1}
                aria-current={n.to === "/about-us" ? "page" : undefined}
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
