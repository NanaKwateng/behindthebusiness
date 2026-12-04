import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import s from "./Scene.module.css";

const TILE = { desktop: 180, mobile: 104 };

/** Deterministic shuffle: the same dissolve order on every visit. */
function order(n: number): number[] {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const ranks = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ranks[i], ranks[j]] = [ranks[j], ranks[i]];
  }
  return ranks;
}

type Props = {
  night: string | null;
  day: string | null;
  visible: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  glowRef: RefObject<HTMLDivElement | null>;
  sectionRef: RefObject<HTMLElement | null>;
};

export default function Scene({ night, day, visible, rootRef, glowRef, sectionRef }: Props) {
  const probe = useRef<HTMLDivElement>(null);
  const tilesEl = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ cols: 0, rows: 0, size: 0 });

  // Tile size is in design px: measure the probe (it is 100 design px wide)
  useEffect(() => {
    const measure = () => {
      const u = (probe.current?.getBoundingClientRect().width ?? 100) / 100;
      const size = (window.innerWidth >= 1024 ? TILE.desktop : TILE.mobile) * u;
      setGrid({ cols: Math.ceil(window.innerWidth / size), rows: Math.ceil(window.innerHeight / size), size });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const tiles = useMemo(() => {
    const out: { left: number; top: number; width: number; height: number }[] = [];
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const left = Math.round(c * grid.size);
        const top = Math.round(r * grid.size);
        out.push({
          left,
          top,
          width: Math.round((c + 1) * grid.size) - left,
          height: Math.round((r + 1) * grid.size) - top,
        });
      }
    }
    return out;
  }, [grid]);

  // The tiles whiten in a fixed random order as section 2 scrolls up (scrubbed)
  useEffect(() => {
    const n = tiles.length;
    const host = tilesEl.current;
    if (!n || !host) return;
    const rank = order(n);
    const els = Array.from(host.children) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const section = sectionRef.current;
      if (!section) return;
      const q = Math.min(1, Math.max(0, 1 - section.getBoundingClientRect().top / window.innerHeight));
      els.forEach((el, i) => {
        const start = 0.2 + (0.55 * rank[i]) / Math.max(1, n - 1);
        el.style.opacity = String(Math.min(1, Math.max(0, (q - start) / 0.15)));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [tiles, sectionRef]);

  return (
    <div ref={rootRef} className={s.scene} data-visible={visible} aria-hidden="true">
      {night && <img className={s.img} src={night} alt="" draggable={false} />}
      {day && <img className={`${s.img} ${s.day}`} src={day} alt="" draggable={false} />}
      <div ref={glowRef} className={s.glow} />
      <div className={s.shade} />
      <div ref={tilesEl} className={s.tiles}>
        {tiles.map((t, i) => (
          <div key={i} className={s.tile} style={t} />
        ))}
      </div>
      <div ref={probe} className={s.probe} />
    </div>
  );
}
