import { useEffect, useRef } from "react";
import styles from "./PortraitCanvas.module.css";

/** The iris to zoom into, in the portrait's own pixels. Change it when you swap the portrait. */
const IRIS = { x: 2248, y: 907, r: 36 };
const IRIS_ON_SCREEN = { desktop: 210, mobile: 150 }; // design px at zoom = 1
const PUSH_IN = 0.3; // `extra`: a further push-in about the centre
const MOBILE = "(max-width: 1023px)";

export type View = { zoom: number; extra: number };

type Props = { bitmap: ImageBitmap | null; view: { current: View } };

export default function PortraitCanvas({ bitmap, view }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const probe = probeRef.current;
    const ctx = canvas?.getContext("2d");
    if (!bitmap || !canvas || !probe || !ctx) return;
    const img = bitmap;
    const mq = window.matchMedia(MOBILE);

    let W = 0;
    let H = 0;
    let unit = 1;
    let dirty = true;
    let lastZoom = NaN;
    let lastExtra = NaN;
    let raf = 0;

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      unit = probe.getBoundingClientRect().width / 100;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      dirty = true;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    mq.addEventListener("change", measure);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!W || !H) return;
      const { zoom, extra } = view.current;
      if (!dirty && zoom === lastZoom && extra === lastExtra) return;
      dirty = false;
      lastZoom = zoom;
      lastExtra = extra;

      const s0 = Math.max(W / img.width, H / img.height);
      const left0 = (W - img.width * s0) / 2;
      const top0 = (H - img.height * s0) * 0.25;
      const q0 = { x: left0 + IRIS.x * s0, y: top0 + IRIS.y * s0 };
      const irisPx = mq.matches ? IRIS_ON_SCREEN.mobile : IRIS_ON_SCREEN.desktop;
      const s1 = (irisPx * unit) / IRIS.r;
      const s = s0 * Math.pow(s1 / s0, zoom);
      const w = (s - s0) / (s1 - s0);
      const qx = q0.x + (W / 2 - q0.x) * w;
      const qy = q0.y + (H / 2 - q0.y) * w;
      const scale = s * (1 + PUSH_IN * extra);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, IRIS.x - qx / scale, IRIS.y - qy / scale, W / scale, H / scale, 0, 0, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, [bitmap, view]);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} data-scene="portrait" aria-hidden="true" />
      <div ref={probeRef} className={styles.probe} aria-hidden="true" />
    </>
  );
}