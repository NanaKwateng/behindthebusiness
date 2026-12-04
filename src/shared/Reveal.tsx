import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { prefersReduced } from "../router";
import styles from "./Reveal.module.css";

type Props = { as?: ElementType; delay?: number; className?: string; children: ReactNode };

/** Blurs and rises in once when it scrolls into view. */
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      setOn(true);
      setDone(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`${styles.r} ${on ? styles.on : ""} ${done ? styles.done : ""} ${className}`}
      style={{ "--d": `${delay}s` } as CSSProperties}
      onTransitionEnd={(e: React.TransitionEvent) => {
        if (e.target === e.currentTarget && e.propertyName === "filter") setDone(true);
      }}
    >
      {children}
    </Tag>
  );
}
