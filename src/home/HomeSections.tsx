import { Link } from "../router";
import Reveal from "../shared/Reveal";
import Wordmark from "../shared/Wordmark";
import { BookButton, Cta, Pricing, Services, Split, Steps, b } from "../shared/blocks";

/** The sections that follow the two pinned screens. */
export default function HomeSections() {
  return (
    <div className={b.page}>
      <Split eyebrow="You don’t have to do it all yourself" title="Buried in the day-to-day?">
        <p className={b.lead}>
          Are you a small to mid-sized business owner who wants to grow, but finds yourself spending more and more of
          your time buried in the day-to-day?
        </p>
        <p className={`${b.body} ${b.muted}`} style={{ marginTop: "calc(32 * var(--v))" }}>
          Maybe it’s bookkeeping, administration, customer service, data entry, scheduling, or all those little tasks
          that somehow keep finding their way onto your plate.
        </p>
        <p className={`${b.body} ${b.muted}`}>The work needs to get done — but it doesn’t always need to be done by you.</p>
        <p className={`${b.body} ${b.muted}`}>
          Maybe you’re ready for some extra support, but you’re not looking for another full-time employee.
        </p>
      </Split>

      <section className={`${b.section} ${b.statement}`}>
        <div className={b.wrap}>
          <div className={b.statementBody}>
            <Reveal>
              <span className={b.eyebrow}>That’s where Behind the Business comes in</span>
              <h2 className={b.h2}>You take care of the business. We’ll take care of what’s behind it.</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className={b.lead}>
                We connect growing businesses with skilled, reliable virtual professionals who can take meaningful work
                off your plate — giving you back the time, energy, and space to focus on what matters most.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className={b.actions}>
                <Link to="/about-us" className={`${b.btn} ${b.dark}`}>
                  Meet the founder
                </Link>
                <Link to="/why-work-with-us" className={`${b.btn} ${b.outline}`}>
                  Why work with us
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
        <div className={b.ghost}>
          <Wordmark />
        </div>
      </section>

      <Steps />
      <Services title="Ways we can help behind the scenes" withLink />
      <Pricing withLink />

      <section className={b.section}>
        <div className={b.wrap}>
          <Reveal>
            <p className={b.quote}>
              “It’s about how many lives we can positively impact along the way.”
            </p>
            <p className={b.quoteBy}>Path, Founder of Behind the Business</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className={b.actions} style={{ marginTop: "calc(40 * var(--v))" }}>
              <BookButton />
              <Link to="/about-us" className={`${b.btn} ${b.outline}`}>
                Read Path’s story
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Cta />
    </div>
  );
}
