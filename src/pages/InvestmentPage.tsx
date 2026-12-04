import { Link } from "../router";
import Reveal from "../shared/Reveal";
import Shell from "../shared/Shell";
import { BookButton, Cta, Hero, Pricing, Services, Split, b } from "../shared/blocks";

const FACTORS = [
  "The role you need filled",
  "The responsibilities involved",
  "The services required",
  "The number of hours (part-time)",
  "The level of support your business needs",
];

const START = [
  {
    n: "01",
    title: "Tell us what you need",
    text: "Share your business, the tasks you want off your plate, and the type of support you’re looking for.",
  },
  {
    n: "02",
    title: "Give us 5 - 7 business days",
    text: "We review your needs and match you with a qualified virtual assistant based on skills, experience, and level of support.",
  },
  {
    n: "03",
    title: "Get started",
    text: "Your assistant is set up with the information, systems, and priorities they need to begin working with you.",
  },
];

export default function InvestmentPage() {
  return (
    <Shell active="/investment">
      <Hero
        eyebrow="Investment"
        lines={["Simple, Flexible", "Pricing"]}
        lead="A lot of the work that keeps a business moving happens behind the scenes. We’re here to take some of that work off your plate, connecting you with reliable people who can handle the details while you focus on what matters most."
      >
        <BookButton />
        <a className={`${b.btn} ${b.outline}`} href="#pricing" onClick={(e) => {
          e.preventDefault();
          document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
        }}>
          Jump to pricing
        </a>
      </Hero>

      <Services />

      <div id="pricing">
        <Pricing />
      </div>

      <Split eyebrow="What shapes your final price" title="Tailored to your needs">
        <p className={b.lead}>
          Final pricing is tailored to your needs and may vary depending on the role, responsibilities, and services
          required.
        </p>
        <ul style={{ marginTop: "calc(36 * var(--v))" }}>
          {FACTORS.map((f) => (
            <li key={f} className={b.line} style={{ fontSize: "calc(22 * var(--fit) * var(--v))" }}>
              {f}
            </li>
          ))}
        </ul>
      </Split>

      <section className={`${b.section} ${b.sectionTint}`}>
        <div className={b.wrap}>
          <Reveal>
            <span className={b.eyebrow}>Getting started</span>
            <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))" }}>
              From first chat to first task
            </h2>
          </Reveal>
          <div className={b.cards}>
            {START.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.1} className={b.card}>
                <span className={b.cardTag}>{s.n}</span>
                <div>
                  <h3 className={b.h3}>{s.title}</h3>
                  <p className={b.cardText}>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className={b.cardLink}>
            <Link to="/why-work-with-us" className={`${b.btn} ${b.dark}`}>
              Why work with us
            </Link>
          </Reveal>
        </div>
      </section>

      <Cta lead="Ready to take a little more off your plate? Let’s chat about what’s keeping you busy and how we can help take care of it behind the scenes." title="Let’s take care of it behind the scenes" />
    </Shell>
  );
}
