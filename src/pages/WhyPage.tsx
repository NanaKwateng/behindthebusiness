import { Link } from "../router";
import Reveal from "../shared/Reveal";
import Shell from "../shared/Shell";
import { BookButton, Cta, Hero, Steps, b } from "../shared/blocks";

const FEATURES = [
  {
    n: "01",
    title: "Personally Vetted Talent",
    text: [
      "Because of my connection to the Philippines, I have a personal understanding of the talent, culture, and work ethic that exists there. Our VAs aren’t simply selected from a database and handed over to you.",
      "Our HR team personally vets candidates and provides in-person training, helping ensure that the professionals we introduce have the skills, professionalism, communication, and readiness to support your business.",
    ],
  },
  {
    n: "02",
    title: "Support Doesn’t End After the Match",
    text: [
      "Finding the right VA is only the beginning.",
      "You’re not left on your own once the introduction is made. We provide ongoing support throughout the relationship, so you have someone to turn to as questions come up, your needs change, or you simply need an extra layer of support.",
      "Our goal is to build a partnership that continues to work well for you — not just make a placement and walk away.",
    ],
  },
  {
    n: "03",
    title: "Flexible Support That Fits Your Business",
    text: [
      "Every business is different, and your support should be too.",
      "Your needs may change as you grow, which is why we take a flexible, client-focused approach. Whether you need support with a specific set of tasks, ongoing day-to-day assistance, or a changing combination of responsibilities, we’ll work with you to find an arrangement that makes sense for your business.",
    ],
  },
];

const SWAPS: [string, string][] = [
  ["Picked from a database and handed over", "Personally vetted by our HR team"],
  ["Skills assumed", "In-person training before you meet"],
  ["An introduction, then you’re on your own", "Ongoing support throughout the relationship"],
  ["One fixed arrangement", "Support that changes as your business does"],
];

export default function WhyPage() {
  return (
    <Shell active="/why-work-with-us">
      <Hero
        eyebrow="Why work with us"
        lines={["More Than Just", "a VA Match"]}
        lead="There are plenty of virtual assistant agencies out there. What I want Behind the Business to offer is something more personal."
      >
        <BookButton />
        <Link to="/investment" className={`${b.btn} ${b.outline}`}>
          See pricing
        </Link>
      </Hero>

      <section className={b.section}>
        <div className={b.wrap}>
          <Reveal>
            <span className={b.eyebrow}>What sets us apart</span>
            <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))", maxWidth: "calc(900 * var(--v))" }}>
              Something more personal
            </h2>
          </Reveal>
          <div style={{ marginTop: "calc(70 * var(--v))" }}>
            {FEATURES.map((f) => (
              <Reveal key={f.n} className={b.feature}>
                <div className={b.featureHead}>
                  <span className={b.num}>{f.n}</span>
                  <h3 className={b.h2} style={{ fontSize: "calc(46 * var(--fit-display) * var(--v))" }}>
                    {f.title}
                  </h3>
                </div>
                <div className={b.featureBody}>
                  {f.text.map((t) => (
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

      <section className={`${b.section} ${b.sectionTint}`}>
        <div className={b.wrap}>
          <Reveal>
            <span className={b.eyebrow}>What that means for you</span>
            <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))" }}>
              Not just a placement
            </h2>
          </Reveal>
          <div className={b.compare}>
            <Reveal className={b.col}>
              <p className={b.colTitle}>Instead of…</p>
              {SWAPS.map(([a]) => (
                <p key={a} className={b.line}>
                  {a}
                </p>
              ))}
            </Reveal>
            <Reveal delay={0.1} className={`${b.col} ${b.colStrong}`}>
              <p className={b.colTitle}>You get…</p>
              {SWAPS.map(([, c]) => (
                <p key={c} className={b.line}>
                  {c}
                </p>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <Steps eyebrow="From hello to handed off" title="What working together looks like" />

      <section className={b.section}>
        <div className={b.wrap}>
          <Reveal>
            <p className={b.quote}>
              “I believe the people supporting your business should benefit from that relationship too.”
            </p>
            <p className={b.quoteBy}>Path, Founder of Behind the Business</p>
            <div className={b.actions} style={{ marginTop: "calc(40 * var(--v))" }}>
              <Link to="/about-us" className={`${b.btn} ${b.dark}`}>
                Read Path’s story
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Cta />
    </Shell>
  );
}
