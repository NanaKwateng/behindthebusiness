import { useEffect, useRef, useState } from "react";
import { Link } from "../router";
import Reveal from "../shared/Reveal";
import Shell from "../shared/Shell";
import { Cta, b } from "../shared/blocks";
import { DISCOVERY_URL, EMAIL, PRICING, STEPS, WHATSAPP, WHATSAPP_URL } from "../content";
import { OgletPhone } from "../oglet/OgletPhone";
import s from "./ContactPage.module.css";

interface HighlightCardData {
  id: string;
  eyebrow: string;
  metric: string;
  caption: string;
  title: string;
  description: string;
  highlights: string[];
  topicPrefill: string;
  nextStepLabel: string;
}

const FLIP_PROMPTS = [
  "Use the buttons below to jump across Left, Center & Right",
  "Slide between Channels, the OLED Form & Plans effortlessly",
  "Tap Left, Center, or Right to focus any grid column",
] as const;

const HIGHLIGHT_CARDS: HighlightCardData[] = [
  {
    id: "turnaround",
    eyebrow: "Matching Turnaround",
    metric: "5 - 7",
    caption: "business days to match you with the right virtual assistant",
    title: "Curated Talent Matching",
    description:
      "We scope your workflows, screen top-tier candidates, and pair you with an assistant tailored to your tools and timezone.",
    highlights: [
      "Tailored workflow & tool alignment",
      "Vetted communication & reliability",
      "Guided onboarding handoff",
    ],
    topicPrefill: "Interested in the 5–7 business day VA matching process.",
    nextStepLabel: "Start Matching via Form",
  },
  {
    id: "part-time",
    eyebrow: "Part-Time Plan",
    metric: PRICING.partTime.price,
    caption: "per month: where part-time support starts",
    title: "Part-Time Dedicated Support",
    description:
      "Ideal for founders delegating recurring inbox triage, scheduling, research, and daily operational tasks without full-time overhead.",
    highlights: [
      "Consistent weekly hours on key priorities",
      "Direct async updates & task tracking",
      "Flexible scaling as workload grows",
    ],
    topicPrefill: `Interested in Part-Time support (starting at ${PRICING.partTime.price}/mo).`,
    nextStepLabel: "Enter Part-Time Details",
  },
  {
    id: "full-time",
    eyebrow: "Full-Time Plan",
    metric: PRICING.fullTime.price,
    caption: "per month: where full-time support starts",
    title: "Full-Time Embedded Operations",
    description:
      "Designed for high-volume teams needing end-to-end daily execution across operations, client coordination, and systems.",
    highlights: [
      "Dedicated full-schedule coverage",
      "Proactive SOP documentation & follow-through",
      "Seamless integration with your stack",
    ],
    topicPrefill: `Interested in Full-Time support (starting at ${PRICING.fullTime.price}/mo).`,
    nextStepLabel: "Enter Full-Time Details",
  },
];

const FACTS = [
  { k: "5 - 7", v: "business days to match you with the right virtual assistant" },
  { k: PRICING.partTime.price, v: "per month: where part-time support starts" },
  { k: PRICING.fullTime.price, v: "per month: where full-time support starts" },
];

export default function ContactPage() {
  const [activeSheetCardId, setActiveSheetCardId] = useState<string | null>(null);
  const [prefillTopic, setPrefillTopic] = useState<string>("");
  const [focusTrigger, setFocusTrigger] = useState<number>(0);
  const [activePane, setActivePane] = useState<0 | 1 | 2>(1);
  const [flipIndex, setFlipIndex] = useState<number>(0);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const phoneAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIsFlipping(true);
      window.setTimeout(() => {
        setFlipIndex((prev) => (prev + 1) % FLIP_PROMPTS.length);
        setIsFlipping(false);
      }, 260);
    }, 3400);

    return () => window.clearInterval(interval);
  }, []);

  const slideToPane = (index: 0 | 1 | 2) => {
    setActivePane(index);
    const el = gridRef.current;
    if (!el) return;
    const targetLeft = (el.scrollWidth - el.clientWidth) * (index / 2);
    el.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  };

  const handleOpenFormFromCard = (card: HighlightCardData) => {
    setPrefillTopic(card.topicPrefill);
    setActiveSheetCardId(null);
    slideToPane(1);
    phoneAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setFocusTrigger((n) => n + 1);
  };

  return (
    <Shell active="/contact-us">
      <section className={s.heroSection}>
        {/* Navigation Prompt + Left / Center / Right Switcher (mb-8 / 32px bottom margin) */}
        <div className={s.navBannerWrap}>
          <div className={s.flipStage} aria-live="polite">
            <h2
              className={`${s.flipHeading} ${isFlipping ? s.flipHeadingOut : s.flipHeadingIn}`}
            >
              {FLIP_PROMPTS[flipIndex]}
            </h2>
          </div>

          <div className={s.mobileSliderBar} role="tablist" aria-label="Navigate grid sections">
            <button
              type="button"
              role="tab"
              aria-selected={activePane === 0}
              className={`${s.sliderPill} ${activePane === 0 ? s.sliderPillActive : ""}`}
              onClick={() => slideToPane(0)}
            >
              ← Left · Channels
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePane === 1}
              className={`${s.sliderPill} ${activePane === 1 ? s.sliderPillActive : ""}`}
              onClick={() => slideToPane(1)}
            >
              Center · OLED Form
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activePane === 2}
              className={`${s.sliderPill} ${activePane === 2 ? s.sliderPillActive : ""}`}
              onClick={() => slideToPane(2)}
            >
              Right · Plans →
            </button>
          </div>
        </div>

        {/* 3-Column Grid: Left Info | Center OLED Phone | Right Interactive Cards */}
        <div ref={gridRef} className={s.threeColGrid}>
          {/* LEFT COLUMN */}
          <div className={s.leftCol}>
            <Reveal>
              <h1 className={s.h1}>
                Let&apos;s Talk. <br />
                <span className={s.h1Accent}>Behind the Scenes.</span>
              </h1>
              <p className={s.lead}>
                Have a little too much on your plate? Send a note in the OLED screen in the
                center or pick a channel below.
              </p>
            </Reveal>

            <div className={s.channelCards}>
              <Reveal delay={0.1} className={`${s.channelCard} ${s.channelCardPrimary}`}>
                <div className={s.cardHeader}>
                  <span className={s.cardTag}>Instant Schedule</span>
                  <span className={s.arrowIcon}>↗</span>
                </div>
                <div>
                  <h3 className={s.cardTitle}>Book a Free Discovery Call</h3>
                  <p className={s.cardSub}>Pick a 20-minute slot on our calendar</p>
                </div>
                <a
                  className={`${b.btn} ${b.light} ${s.cardBtn}`}
                  href={DISCOVERY_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Booking Calendar
                </a>
              </Reveal>

              <div className={s.subGrid}>
                <Reveal delay={0.2} className={s.channelCard}>
                  <span className={s.cardTag}>Email Us</span>
                  <a className={s.cardLinkText} href={`mailto:${EMAIL}`}>
                    {EMAIL}
                  </a>
                  <p className={s.cardSub}>Direct inbox delivery</p>
                </Reveal>

                <Reveal delay={0.3} className={s.channelCard}>
                  <span className={s.cardTag}>WhatsApp</span>
                  <a
                    className={s.cardLinkText}
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {WHATSAPP}
                  </a>
                  <p className={s.cardSub}>Fast response chat</p>
                </Reveal>
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: OLED PHONE */}
          <div ref={phoneAnchorRef} className={s.centerCol}>
            <Reveal delay={0.15}>
              <OgletPhone prefillTopic={prefillTopic} focusTrigger={focusTrigger} />
            </Reveal>
          </div>

          {/* RIGHT COLUMN: CARDS + APPLE SPRING BOTTOM SHEET */}
          <div className={s.rightCol}>
            <div className={s.rightHeader}>
              <span className={s.rightEyebrow}>Tap a card for details</span>
              <p className={s.rightSub}>
                Explore turnaround and monthly starting rates with an interactive sheet.
              </p>
            </div>

            <div className={s.stackList}>
              {HIGHLIGHT_CARDS.map((card) => {
                const isOpen = activeSheetCardId === card.id;
                return (
                  <div
                    key={card.id}
                    className={`${s.sheetCard} ${isOpen ? s.sheetCardExpanded : ""}`}
                    onClick={() => {
                      if (!isOpen) setActiveSheetCardId(card.id);
                    }}
                  >
                    <div className={s.sheetCardTopBar}>
                      <span>{card.eyebrow}</span>
                      <span className={s.sheetPillAction}>
                        {isOpen ? "Sheet Open" : "Tap to Expand"}
                      </span>
                    </div>

                    <div className={s.sheetCardSurface}>
                      <div className={s.sheetMetric}>{card.metric}</div>
                      <p className={s.sheetCaption}>{card.caption}</p>
                      <button
                        type="button"
                        className={s.inspectBtn}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setActiveSheetCardId(isOpen ? null : card.id);
                        }}
                      >
                        {isOpen ? "Close Details" : "View Details"}
                      </button>
                    </div>

                    <div className={s.sheetCardFooter}>
                      <span>Action</span>
                      <strong>Fill form with {card.metric}</strong>
                    </div>

                    <div
                      className={`${s.appleBottomSheet} ${
                        isOpen ? s.appleBottomSheetOpen : ""
                      }`}
                      onClick={(ev) => ev.stopPropagation()}
                    >
                      <div className={s.grabberWrap}>
                        <span className={s.grabber} />
                      </div>
                      <div className={s.sheetContent}>
                        <div className={s.sheetHeaderRow}>
                          <div>
                            <span className={s.sheetBadge}>{card.metric}</span>
                            <h3 className={s.sheetTitle}>{card.title}</h3>
                          </div>
                          <button
                            type="button"
                            className={s.closeSheetBtn}
                            aria-label="Close bottom sheet"
                            onClick={() => setActiveSheetCardId(null)}
                          >
                            ✕
                          </button>
                        </div>

                        <p className={s.sheetDescription}>{card.description}</p>

                        <ul className={s.sheetList}>
                          {card.highlights.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>

                        <button
                          type="button"
                          className={s.sheetCtaBtn}
                          onClick={() => handleOpenFormFromCard(card)}
                        >
                          {card.nextStepLabel} →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* <section className={`${b.section} ${b.sectionTint}`}>
        <div className={b.wrap}>
          <Reveal>
            <span className={b.eyebrow}>What happens next</span>
            <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))" }}>
              From your first message to your first task
            </h2>
          </Reveal>
          <div className={b.cards}>
            {STEPS.slice(0, 3).map((step, i) => (
              <Reveal key={step.n} delay={i * 0.1} className={b.card}>
                <span className={b.cardTag}>{step.n}</span>
                <div>
                  <h3 className={b.h3}>{step.title}</h3>
                  <p className={b.cardText}>{step.text[0]}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={b.section}>
        <div className={b.wrap}>
          <Reveal>
            <span className={b.eyebrow}>Good to know</span>
            <h2 className={b.h2} style={{ marginTop: "calc(28 * var(--v))" }}>
              Before you reach out
            </h2>
          </Reveal>
          <div className={b.cards}>
            {FACTS.map((f, i) => (
              <Reveal key={f.k} delay={i * 0.1} className={b.card}>
                <span
                  className={b.priceValue}
                  style={{ fontSize: "calc(72 * var(--fit-display) * var(--v))" }}
                >
                  {f.k}
                </span>
                <p className={b.cardText} style={{ marginTop: 0 }}>
                  {f.v}
                </p>
              </Reveal>
            ))}
          </div>
          <Reveal className={b.cardLink}>
            <Link to="/investment" className={`${b.btn} ${b.dark}`}>
              See how pricing works
            </Link>
          </Reveal>
        </div>
      </section> */}

      {/* <Cta title="Ready to take a little more off your plate?" /> */}
    </Shell>
  );
}