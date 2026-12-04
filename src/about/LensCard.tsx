import { useId } from "react";
import { ArrowLeft, ArrowRight } from "./Icons";
import s from "./LensCard.module.css";

export const RING_R = 85.29;
export const RING_L = 2 * Math.PI * RING_R;
export const RING_PERCENT = 100;

const METRICS = [
  ["Planned trip", "3 months"],
  ["Actual journey", "7 years"],
  ["Home", "Philippines"],
];

export default function LensCard() {
  const gradient = useId();
  return (
    <aside className={s.card} data-reveal="card">
      <div className={s.header}>
        <p className={s.title}>The journey so far</p>
        <div className={s.rule} />
        <div className={s.row}>
          <div className={s.group}>
            <span className={s.idx}>01</span>
            <span className={s.name}>A trip that never ended</span>
          </div>
          <div className={s.buttons}>
            <button type="button" className={s.btn} aria-label="Previous">
              <ArrowLeft />
            </button>
            <button type="button" className={s.btn} aria-label="Next">
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>

      <div className={s.content}>
        <div className={s.visual}>
          <svg viewBox="0 0 175.694 175.694" className={s.svg} aria-hidden="true">
            <defs>
              <linearGradient
                id={gradient}
                gradientUnits="userSpaceOnUse"
                x1="87.8473"
                y1="0"
                x2="19.1388"
                y2="27.334"
                gradientTransform="rotate(90 87.847 87.847)"
              >
                <stop stopColor="#40A3FF" />
                <stop offset="1" stopColor="#006FFF" />
              </linearGradient>
            </defs>
            <circle cx="87.847" cy="87.847" r="87.847" fill="rgba(255,255,255,0.15)" />
            <circle
              data-ring
              cx="87.847"
              cy="87.847"
              r={RING_R}
              fill="none"
              stroke={`url(#${gradient})`}
              strokeWidth="5.12"
              strokeDasharray={`0 ${RING_L}`}
              transform="rotate(-90 87.847 87.847)"
            />
          </svg>
          <div className={s.center}>
            <span className={s.score}>7</span>
            <span className={s.label}>Years Abroad</span>
          </div>
        </div>

        <dl className={s.metrics}>
          {METRICS.map(([k, v]) => (
            <div key={k} className={s.metric}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
