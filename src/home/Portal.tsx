import { useEffect, useRef, type MutableRefObject } from "react";
import { lerpQuad, quadToMatrix3d, rectQuad, scaleQuad, segment as seg, type Quad } from "../lib/quad";
import styles from "./Portal.module.css";

export type PortalState = { scale: number; face: number; flash: number; p: number };

// Motion numbers
const IMG_W = 4096;
const IMG_H = 2640;
const CARD_CORNERS: [number, number][] = [
  [1738, 944],
  [2359, 994],
  [2359, 1984],
  [1738, 2052],
];
const CAMERA_DOLLY = 0.18; // the photo grows by this much around the card
const CAMERA_END = 0.7; // ...over this part of the scroll
const TURN_END = 0.45; // the card is upright by here
const TURN_HEIGHT = 1.06; // upright height vs. the average edge height
const GROW_FROM = 0.5;
const GROW_TO = 0.82;
const COVER = 1.2; // the portal overhangs the screen by this much
const LIGHT_FADE: [number, number] = [0.15, 0.4];
const RIM_RISE: [number, number] = [0.1, 0.4];
const FILL_RISE: [number, number] = [0.35, 0.62];
const PLANE_W = 652;
const PLANE_H = 1024;

const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export default function Portal({ state, desert }: { state: MutableRefObject<PortalState>; desert: string | null }) {
  const media = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaEl = media.current!;
    const overEl = over.current!;
    const photoEl = photo.current!;
    const lightEl = light.current!;
    const portalEl = portal.current!;
    const fillEl = fill.current!;
    const rimEl = rim.current!;

    let raf = 0;
    let dirty = true;
    let last = "";
    const markDirty = () => {
      dirty = true;
    };
    const ro = new ResizeObserver(markDirty);
    ro.observe(mediaEl);
    ro.observe(photoEl);
    window.addEventListener("resize", markDirty);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const s = state.current;
      const key = `${s.scale}|${s.face}|${s.flash}|${s.p}`;
      if (!dirty && key === last) return;
      dirty = false;
      last = key;

      // untransformed layout
      const W = mediaEl.offsetWidth;
      const H = mediaEl.offsetHeight;
      const bx = photoEl.offsetLeft;
      const by = photoEl.offsetTop;
      const bw = photoEl.offsetWidth;
      const bh = photoEl.offsetHeight;
      if (!W || !H || !bw) {
        dirty = true;
        return;
      }
      const p = s.p;

      // 1. intro scale around the centre of the screen
      mediaEl.style.transform = overEl.style.transform = `scale(${s.scale})`;

      // 2. the card in the photo
      const base = CARD_CORNERS.map(([x, y]) => ({
        x: bx + (x / IMG_W) * bw,
        y: by + (y / IMG_H) * bh,
      })) as Quad;
      const c = {
        x: base.reduce((a, q) => a + q.x, 0) / 4,
        y: base.reduce((a, q) => a + q.y, 0) / 4,
      };

      // 3. camera move
      const d = 1 + CAMERA_DOLLY * inOut(seg(p, 0, CAMERA_END));
      photoEl.style.transformOrigin = `${c.x - bx}px ${c.y - by}px`;
      photoEl.style.transform = `scale(${d})`;
      const inPhoto = scaleQuad(base, c, d);

      // 4. turn to face the camera
      const h = ((inPhoto[3].y - inPhoto[0].y + inPhoto[2].y - inPhoto[1].y) / 2) * TURN_HEIGHT;
      const turned = lerpQuad(inPhoto, rectQuad(c.x, c.y, (h * PLANE_W) / PLANE_H, h), inOut(seg(p, 0, TURN_END)));

      // 5. grow past the edges of the screen
      const coverH = Math.max(H, (W * PLANE_H) / PLANE_W) * COVER;
      const cover = rectQuad(W / 2, H / 2, (coverH * PLANE_W) / PLANE_H, coverH);
      const quad = lerpQuad(turned, cover, seg(p, GROW_FROM, GROW_TO) ** 3);

      // 6. both planes get the same matrix
      lightEl.style.transform = portalEl.style.transform = quadToMatrix3d(PLANE_W, PLANE_H, quad);

      // 7. opacities
      lightEl.style.opacity = String(s.face * (1 - seg(p, LIGHT_FADE[0], LIGHT_FADE[1])));
      rimEl.style.opacity = String(Math.max(s.flash, seg(p, RIM_RISE[0], RIM_RISE[1])));
      fillEl.style.opacity = String(seg(p, FILL_RISE[0], FILL_RISE[1]));
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", markDirty);
    };
  }, [state]);

  return (
    <>
      <div ref={media} className={styles.media} data-layer="media">
        <div ref={photo} className={styles.photo}>
          {desert && <img src={desert} alt="A glass bank card standing in the desert at sunset" draggable={false} />}
        </div>
        <div ref={light} className={`${styles.plane} ${styles.light}`} aria-hidden="true">
          <div className={styles.face}>
            <img
              className={styles.cardLogo}
              src="https://assets.uberdesigner.ai/portale/card-logo.svg"
              alt=""
            />
            <img
              className={styles.chip}
              src="https://assets.uberdesigner.ai/portale/card-chip.svg"
              alt=""
            />
            <span className={`${styles.cardText} ${styles.name}`}>SEAN GALT</span>
            <span className={`${styles.cardText} ${styles.number}`}>9276 9400 2812 0000</span>
          </div>
        </div>
      </div>

      <div ref={over} className={styles.over} data-layer="over">
        <div ref={portal} className={styles.plane} aria-hidden="true">
          <div ref={fill} className={styles.fill} />
          <div ref={rim} className={styles.rim} />
        </div>
      </div>
    </>
  );
}
