import type { ReactNode } from "react";
import { Link } from "../router";
import Reveal from "../shared/Reveal";
import { DISCOVERY_URL } from "../content";
import { ArrowUpRight } from "./Icons";
import StatCard from "./StatCard";
import s from "./Story.module.css";

const CHAPTERS = [
  {
    n: "01",
    title: "Raised in the Philippines",
    text: "I was born and raised in the Philippines, and that will always be an important part of my story. Growing up there gave me a personal appreciation for the talent, resilience, and strong work ethic of Filipino people — qualities I’ve seen time and time again throughout my own life and career.",
  },
  {
    n: "02",
    title: "Learning what people need",
    text: "I’ve spent years in client- and customer-facing roles across different industries, learning how to communicate with different people, solve problems, build relationships, and understand what businesses and their customers truly need.",
  },
  {
    n: "03",
    title: "Three months became seven years",
    text: "I sold my belongings and set off on what was supposed to be a three-month backpacking adventure. Somehow, that turned into seven years of travel, work, volunteering, learning, and growth. I volunteered with businesses and charities in exchange for food and accommodation, took on personal fundraising projects, and worked in a variety of customer support roles, including online work.",
  },
  {
    n: "04",
    title: "The freedom of remote work",
    text: "That online work was particularly meaningful because it gave me something I valued deeply: freedom. It helped make some of my travels possible and showed me that work didn’t always have to be tied to one place — not just for the person doing the work, but for businesses looking for talented people beyond their own backyard.",
  },
];

const BELIEFS = [
  {
    value: "Help",
    text: "I believe you shouldn’t have to do everything yourself to grow a business.",
    index: "01",
    variant: "light" as const,
  },
  {
    value: "Space",
    text: "Asking for help creates space for better things: more time with your family, more time with your clients, more energy for your ideas, or simply a little more breathing room.",
    index: "02",
    variant: "light" as const,
  },
  {
    value: "Lives",
    text: "Success isn’t just about how much a business can grow. It’s about how many lives we can positively impact along the way.",
    index: "03",
    variant: "blue" as const,
  },
];

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className={s.section}>
      <Reveal as="h2" className={s.title}>
        {title}
      </Reveal>
      <div className={s.body}>{children}</div>
    </section>
  );
}

export default function Story() {
  return (
    <div className={s.story}>
      <Section
        title={
          <>
            <span className={s.tl}>The long way</span>
            <span className={s.tl}>
              <span className={s.sf}>here</span>
            </span>
          </>
        }
      >
        <Reveal as="p" className={s.lead}>
          My career journey didn’t happen in a straight line. This company is a reflection of many different chapters of
          my life: my work, my travels, the people I’ve met, and the experiences that shaped the way I see work,
          opportunity, and what it means to build a business.
        </Reveal>
        <ol className={s.chapters}>
          {CHAPTERS.map((c) => (
            <Reveal as="li" key={c.n} className={s.chapter}>
              <span className={s.num}>{c.n}</span>
              <div>
                <h3 className={s.chapterTitle}>{c.title}</h3>
                <p className={s.text}>{c.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <Reveal as="p" className={s.text}>
          Looking back, I can see how each chapter brought me a little closer to where I am today. That journey
          eventually led me here — to Behind the Business.
        </Reveal>
      </Section>

      <Section
        title={
          <>
            <span className={s.tl}>And then</span>
            <span className={s.tl}>
              <span className={s.sf}>it clicked</span>
            </span>
          </>
        }
      >
        <Reveal as="p" className={s.lead}>
          I wanted to create something that could give people some of the same opportunities that had meant so much to
          me.
        </Reveal>
        <Reveal as="p" className={s.text}>
          I wanted to help business owners get the support they need so they can spend more time on the things that
          truly matter to them. And I wanted to create opportunities for talented people in the Philippines to have
          meaningful online work — work that can support their goals, give them flexibility, and, hopefully, allow them
          to experience some of the freedom and possibilities that remote work gave me.
        </Reveal>
        <Reveal as="blockquote" className={s.quote}>
          Work can be more than a paycheck. It can give you independence. It can give you choices.
        </Reveal>
        <Reveal as="p" className={s.text}>
          It can give you the ability to support yourself while seeing the world, spending more time with the people you
          love, or simply creating a life that feels more like your own. That is the kind of impact I hope Behind the
          Business can have.
        </Reveal>
      </Section>

      <Section
        title={
          <>
            <span className={s.tl}>Why the</span>
            <span className={s.tl}>
              <span className={s.sf}>Philippines?</span>
            </span>
          </>
        }
      >
        <Reveal as="p" className={s.lead}>
          The Philippines is an important part of my story, and it naturally became an important part of Behind the
          Business’ story too.
        </Reveal>
        <Reveal as="p" className={s.text}>
          I believe there is an incredible amount of talent, dedication, warmth, and potential among Filipino
          professionals. But for me, this has never been about simply finding people to complete tasks.
        </Reveal>
        <Reveal as="p" className={s.text}>
          I want our virtual assistants to feel valued, respected, and proud of the work they do. I want them to have
          opportunities to grow professionally while also having the flexibility to build a life beyond their work: to
          work online, support themselves and their families, pursue their own goals, and maybe even pack a bag and see
          a little more of the world along the way.
        </Reveal>
        <Reveal as="p" className={s.text}>
          Because I’ve been fortunate enough to experience that freedom myself, and I know how life-changing it can be.
        </Reveal>
      </Section>

      <section className={s.beliefsSection}>
        <Reveal as="h2" className={`${s.title} ${s.beliefsTitle}`}>
          <span className={s.tl}>
            What I <span className={s.sf}>believe</span>
          </span>
        </Reveal>
        <div className={s.beliefs}>
          {BELIEFS.map((c, i) => (
            <Reveal key={c.index} delay={i * 0.12} className={s.beliefWrap}>
              <StatCard {...c} />
            </Reveal>
          ))}
        </div>
        <Reveal as="p" className={`${s.text} ${s.beliefsNote}`}>
          If Behind the Business can help a business owner reclaim their time while giving a talented professional the
          opportunity to build a career, support their loved ones, travel, or create a life they genuinely enjoy —
          that’s meaningful to me.
        </Reveal>
      </section>

      <section className={s.closing}>
        <Reveal as="h2" className={s.closingTitle}>
          <span className={s.tl}>
            I’m glad 
            <span className={s.sf}>
              you’re here
            </span>
          </span>
        </Reveal>
        <Reveal delay={0.1} className={s.closingBody}>
          <p className={s.lead}>
            Whether you’re a business owner looking for support or a talented professional looking for an opportunity,
            thank you for being here.
          </p>
          <p className={s.text}>
            There’s a lot more to work than work — and I hope Behind the Business can help make room for more of the
            life you want, too.
          </p>
          <div className={s.actions}>
            <a className={s.cta} href={DISCOVERY_URL} target="_blank" rel="noreferrer">
              <span className={s.ctaPill}>Book a Free Call</span>
              <span className={s.ctaCircle}>
                <ArrowUpRight className={s.arrow} />
              </span>
            </a>
            <Link to="/why-work-with-us" className={s.ghost}>
              Why work with us
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
