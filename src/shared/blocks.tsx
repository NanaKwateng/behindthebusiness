import type { ReactNode } from "react";
import { Link } from "../router";
import Reveal from "./Reveal";
import Wordmark from "./Wordmark";
import { DISCOVERY_URL, PRICING, SERVICES, STEPS } from "../content";
import b from "./blocks.module.css";

export { b };

/** Page hero used by the inner pages. */
export function Hero({
  eyebrow,
  lines,
  lead,
  children,
}: {
  eyebrow: string;
  lines: string[];
  lead: string;
  children?: ReactNode;
}) {
  return (
    <header className={b.hero}>
      <div className={`${b.wrap} ${b.heroInner}`}>
        <Reveal>
          <span className={b.eyebrow}>{eyebrow}</span>
        </Reveal>
        <h1 className={b.h1} aria-label={lines.join(" ")}>
          {lines.map((l, i) => (
            <Reveal key={l} as="span" className={b.block} delay={0.1 + i * 0.12}>
              <span aria-hidden="true">{l}</span>
            </Reveal>
          ))}
        </h1>
        <Reveal delay={0.35}>
          <p className={b.lead}>{lead}</p>
        </Reveal>
        {children && (
          <Reveal delay={0.5}>
            <div className={b.actions}>{children}</div>
          </Reveal>
        )}
      </div>
      <div className={b.ghost}>
        <Wordmark />
      </div>
    </header>
  );
}

export function BookButton({ light = false, label = "Book a Free Discovery Call" }: { light?: boolean; label?: string }) {
  return (
    <a
      className={`${b.btn} ${light ? b.light : b.dark}`}
      href={DISCOVERY_URL}
      target="_blank"
      rel="noreferrer"
    >
      {label}
    </a>
  );
}

export function Split({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className={b.section}>
      <div className={`${b.wrap} ${b.split}`}>
        <Reveal>
          <span className={b.eyebrow}>{eyebrow}</span>
          <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))" }}>
            {title}
          </h2>
        </Reveal>
        <Reveal delay={0.12}>{children}</Reveal>
      </div>
    </section>
  );
}

export function Steps({ eyebrow = "How it works", title = "Let me walk you through how this works" }) {
  return (
    <section className={b.section}>
      <div className={b.wrap}>
        <Reveal>
          <span className={b.eyebrow}>{eyebrow}</span>
          <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))", maxWidth: "calc(900 * var(--v))" }}>
            {title}
          </h2>
        </Reveal>
        <div className={b.rows}>
          {STEPS.map((s) => (
            <Reveal key={s.n} className={b.row}>
              <span className={b.num}>{s.n}</span>
              <h3 className={b.h3}>{s.title}</h3>
              <div className={b.rowText}>
                {s.text.map((t) => (
                  <p key={t} className={b.body}>
                    {t}
                  </p>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Services({ title = "Here are some of the ways we can help behind the scenes", withLink = false }) {
  return (
    <section className={b.section}>
      <div className={b.wrap}>
        <Reveal>
          <span className={b.eyebrow}>Services</span>
          <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))", maxWidth: "calc(980 * var(--v))" }}>
            {title}
          </h2>
        </Reveal>
        <div className={`${b.cards} ${b.cards6}`}>
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 0.08} className={b.card}>
              <span className={b.cardTag}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className={b.h3}>{s.title}</h3>
                <p className={b.cardText}>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        {withLink && (
          <Reveal className={b.cardLink}>
            <Link to="/investment" className={`${b.btn} ${b.dark}`}>
              See pricing
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Pricing({ withLink = false }: { withLink?: boolean }) {
  const cards = [PRICING.partTime, PRICING.fullTime];
  return (
    <section className={b.section}>
      <div className={b.wrap}>
        <Reveal>
          <span className={b.eyebrow}>Investment</span>
          <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))" }}>
            Simple, Flexible Pricing
          </h2>
          <p className={b.lead} style={{ marginTop: "calc(30 * var(--v))" }}>
            {PRICING.intro}
          </p>
        </Reveal>
        <div className={b.pricing}>
          {cards.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.1} className={`${b.price} ${i === 1 ? b.priceDark : ""}`}>
              <div className={b.priceLabel}>
                <span>{c.label}</span>
                <span className={b.priceFrom}>Starting at</span>
              </div>
              <div>
                <div className={b.priceValue}>
                  {c.price}
                  <small>/mo</small>
                </div>
                <p className={b.priceNote}>{c.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
        {withLink && (
          <Reveal className={b.cardLink}>
            <Link to="/investment" className={`${b.btn} ${b.dark}`}>
              How pricing works
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Cta({
  title = "Ready to take a little more off your plate?",
  lead = "Let’s chat about what’s keeping you busy and how we can help take care of it behind the scenes.",
}) {
  return (
    <section className={b.ctaSection}>
      <div className={b.wrap}>
        <Reveal className={b.cta}>
          <h2 className={b.h2}>{title}</h2>
          <p className={b.lead}>{lead}</p>
          <div className={b.actions}>
            <BookButton light />
            <Link to="/contact-us" className={`${b.btn} ${b.outline}`}>
              Contact Us
            </Link>
          </div>
          <div className={b.ghost}>
            <Wordmark />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
