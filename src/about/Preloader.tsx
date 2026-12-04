import { useEffect, useRef, type MutableRefObject, type Ref } from "react";
import gsap from "gsap";
import s from "./Preloader.module.css";

export type WipeState = { loaded: number; ready: boolean; shown: number; expand: number };
export type PreloaderAssets = { bitmap: ImageBitmap; hand: string };

// Motion numbers
const PATH =
  "M919.486 547.507C899.916 481.274 1030.31 451.248 1074.72 498.165C1090.28 514.612 1103.31 591.523 1019.5 625.5" +
  "C927 663 762.922 637.74 788.275 514.612C804.037 438.067 910.59 386.617 961.741 377.257" +
  "C1088.06 354.142 1125.09 413.127 1153 440.379C1230.39 515.943 1236.2 660.976 992.431 730.647" +
  "C831.999 776.5 631.999 620.5 754 448.5";
const CENTER = { x: 958, y: 555 }; // middle of the wiped patch: the origin of the expansion
const RES = 0.5; // fog canvas resolution
const COMP = { w: 1920, h: 1080 };
const BRUSH = 300; // comp px
const FOG_BLUR = 17.3; // comp px
const GRAIN_BLUR = 4.2;
const HAND_OFFSET = { x: 276.9, y: 66.2 }; // keeps the finger pad on the stroke's head
const WIPE_DELAY = 0.8; // s after the start (hand lands at 0.6, wipe starts 0.2 s later)
const WIPE_SPEED = 1 / 1.2; // of the path per second, at full speed
const WIPE_RAMP = 0.35; // s to reach full speed
const MAX_DT = 0.1;
const HAS_FILTER = typeof CanvasRenderingContext2D !== "undefined" && "filter" in CanvasRenderingContext2D.prototype;

const smoothstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

type Props = {
  rootRef: Ref<HTMLDivElement>;
  w: MutableRefObject<WipeState>;
  assets: PreloaderAssets | null;
  onWiped: () => void;
};

export default function Preloader({ rootRef, w, assets, onWiped }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const comp = useRef<HTMLDivElement>(null);
  const handOuter = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const press = useRef<HTMLSpanElement>(null);
  const svgPath = useRef<SVGPathElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const wipedRef = useRef(onWiped);

  useEffect(() => {
    wipedRef.current = onWiped;
  });

  useEffect(() => {
    if (!assets) return;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const path = svgPath.current!;
    const length = path.getTotalLength();
    const stroke = new Path2D(PATH);
    const f = { s: 1, ox: 0, oy: 0 };
    let base: HTMLCanvasElement | null = null;
    let needsBuild = true;

    const layout = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      f.s = Math.max(W / COMP.w, H / COMP.h);
      f.ox = (W - COMP.w * f.s) / 2;
      f.oy = (H - COMP.h * f.s) / 2;
      comp.current!.style.transform = `translate(${f.ox}px, ${f.oy}px) scale(${f.s})`;
      cv.width = Math.max(1, Math.ceil(W * RES));
      cv.height = Math.max(1, Math.ceil(H * RES));
      needsBuild = true;
    };

    // blurred drawing: canvas filter where it exists, a 1/12 size round trip where it doesn't
    const blurDraw = (
      c: CanvasRenderingContext2D,
      src: CanvasImageSource,
      sw: number,
      sh: number,
      dx: number,
      dy: number,
      dw: number,
      dh: number,
      radius: number
    ) => {
      if (HAS_FILTER) {
        c.filter = `blur(${radius}px)`;
        c.drawImage(src, dx, dy, dw, dh);
        c.filter = "none";
      } else {
        const small = document.createElement("canvas");
        small.width = Math.max(1, Math.ceil(dw / 12));
        small.height = Math.max(1, Math.ceil(dh / 12));
        small.getContext("2d")!.drawImage(src, 0, 0, sw, sh, 0, 0, small.width, small.height);
        c.imageSmoothingEnabled = true;
        c.drawImage(small, dx, dy, dw, dh);
      }
    };

    const buildBase = () => {
      const cw = cv.width;
      const ch = cv.height;
      const off = document.createElement("canvas");
      off.width = cw;
      off.height = ch;
      const c = off.getContext("2d")!;
      const blur = FOG_BLUR * f.s * RES;
      const pad = Math.ceil(blur * 3);
      const bw = cw + 2 * pad;
      const bh = ch + 2 * pad;
      const img = assets.bitmap;
      const sc = Math.max(bw / img.width, bh / img.height);
      const dw = img.width * sc;
      const dh = img.height * sc;
      blurDraw(c, img, img.width, img.height, (bw - dw) / 2 - pad, (bh - dh) / 2 - pad, dw, dh, blur);
      c.fillStyle = "rgba(217,217,217,0.15)";
      c.fillRect(0, 0, cw, ch);

      // grain: half the pixels white at alpha 0.1, softened into a faint even haze
      const grain = document.createElement("canvas");
      grain.width = cw;
      grain.height = ch;
      const gc = grain.getContext("2d")!;
      const data = gc.createImageData(cw, ch);
      for (let i = 0; i < data.data.length; i += 4) {
        if (Math.random() < 0.5) {
          data.data[i] = data.data[i + 1] = data.data[i + 2] = 255;
          data.data[i + 3] = 26;
        }
      }
      gc.putImageData(data, 0, 0);
      blurDraw(c, grain, cw, ch, 0, 0, cw, ch, GRAIN_BLUR * f.s * RES);
      base = off;
      needsBuild = false;
    };

    layout();
    window.addEventListener("resize", layout);

    const gctx = gsap.context(() => {
      gsap.to(scene.current, { opacity: 1, duration: 0.6, ease: "power1.out" });
      gsap.fromTo(hand.current, { y: 160, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" });
      gsap.fromTo(press.current, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.4 });
    });

    const state = w.current;
    let raf = 0;
    let t0 = 0;
    let last = 0;
    let done = false;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!t0) {
        t0 = now;
        last = now;
      }
      const dt = Math.min(MAX_DT, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;

      // advance the wipe: never past loaded × 0.9 until everything is ready, never backwards
      if (t >= WIPE_DELAY) {
        const speed = WIPE_SPEED * Math.min(1, (t - WIPE_DELAY) / WIPE_RAMP);
        const cap = state.ready ? 1 : state.loaded * 0.9;
        state.shown = Math.max(state.shown, Math.min(cap, state.shown + speed * dt));
      }
      if (count.current) count.current.textContent = `${String(Math.round(state.shown * 100)).padStart(2, "0")}%`;

      if (cv.width > 0 && cv.height > 0) {
        if (needsBuild || !base) buildBase();
        const drawn = state.shown * length;
        const p = path.getPointAtLength(drawn);
        handOuter.current!.style.transform = `translate(${p.x - HAND_OFFSET.x}px, ${p.y - HAND_OFFSET.y}px)`;
        const e = state.expand;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(base!, 0, 0, cv.width, cv.height);
        if (drawn > 0.5) {
          const k = f.s * e * RES;
          ctx.setTransform(k, 0, 0, k, (f.ox + f.s * CENTER.x * (1 - e)) * RES, (f.oy + f.s * CENTER.y * (1 - e)) * RES);
          ctx.globalCompositeOperation = "destination-out";
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.lineWidth = BRUSH * (0.35 + 0.65 * smoothstep(state.shown / 0.2)); // starts finger-sized
          ctx.setLineDash([drawn, length + 1]);
          ctx.shadowColor = "#000";
          ctx.shadowBlur = GRAIN_BLUR * 2 * k;
          ctx.stroke(stroke);
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;
        }
      }

      if (!done && state.ready && state.shown >= 1) {
        done = true;
        wipedRef.current(); // t = 0 for the intro
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      gctx.revert();
    };
  }, [assets, w]);

  return (
    <div ref={rootRef} className={s.root} aria-hidden="true">
      <div ref={scene} className={s.scene}>
        <canvas ref={canvas} className={s.canvas} />
        <div ref={comp} className={s.comp}>
          <div ref={handOuter} className={s.handOuter}>
            <div ref={hand} className={s.hand} data-hand>
              {assets && <img src={assets.hand} alt="" draggable={false} />}
              <span ref={press} className={s.press} data-press />
            </div>
          </div>
        </div>
      </div>

      <p className={s.counter} data-counter>
        [<span ref={count} className={s.num}>00%</span>]
      </p>

      <svg className={s.hidden}>
        <path ref={svgPath} d={PATH} />
      </svg>
    </div>
  );
}
