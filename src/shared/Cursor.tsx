import { useEffect, useRef } from "react";
import styles from "./Cursor.module.css";

export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.dataset.cursor = "custom";

    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let first = true;
    let last = performance.now();
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (first) {
        pos.x = target.x;
        pos.y = target.y;
        first = false;
      }
      el.dataset.on = "true";
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) el.dataset.on = "false";
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(100, now - last);
      last = now;
      const k = 1 - Math.pow(0.7, dt / 16.67);
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    window.addEventListener("pointermove", onMove);
    document.addEventListener("mouseout", onOut);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onOut);
      delete document.documentElement.dataset.cursor;
    };
  }, []);

  return <div ref={ref} className={styles.cursor} data-on="false" aria-hidden="true" />;
}
