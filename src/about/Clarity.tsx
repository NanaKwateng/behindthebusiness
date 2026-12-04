import type { RefObject } from "react";
import Chars from "./Chars";
import StatCard from "./StatCard";
import d from "./display.module.css";
import s from "./Clarity.module.css";

const CARDS = [
  {
    value: "7 yrs",
    text: "A three-month backpacking adventure turned into seven years of travel, work, volunteering, learning, and growth.",
    index: "01",
    variant: "light" as const,
  },
  {
    value: "5 - 7",
    text: "Business days to match you with the right virtual assistant: the right person, doing the right work, for your business.",
    index: "02",
    variant: "light" as const,
  },
  {
    value: "PH",
    text: "Born and raised in the Philippines, and proud of the talent, resilience, and work ethic of Filipino professionals.",
    index: "03",
    variant: "blue" as const,
  },
];

export default function Clarity({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  return (
    <section ref={sectionRef} className={s.section} id="clarity">
      <h2
        className={`${d.headline} ${s.headline}`}
        aria-label="From Journey to Purpose"
        data-reveal="clarity-headline"
      >
        <span className={d.line} data-line aria-hidden="true">
          <Chars text="From " />
          <span className={d.serif}>
            <Chars text="Journey" />
          </span>
        </span>
        <span className={`${d.line} ${d.sky}`} data-line aria-hidden="true">
          <Chars text="to Purpose" />
        </span>
      </h2>

      <p className={`${d.body} ${s.text}`} data-reveal="clarity-text">
        Every chapter, from the work and the travels to the people I met along the way, led me to Behind the Business:
        a company that gives business owners their time back and gives talented Filipino professionals meaningful
        online work.
      </p>

      <div className={s.cards}>
        {CARDS.map((c) => (
          <div key={c.index} className={s.cardWrap} data-reveal="clarity-card">
            <StatCard {...c} />
          </div>
        ))}
      </div>
    </section>
  );
}
