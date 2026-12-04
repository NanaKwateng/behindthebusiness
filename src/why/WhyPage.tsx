import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SiteNav from "../shared/SiteNav";
import Footer from "../shared/Footer";
import Cursor from "../shared/Cursor";
import { prefersReduced } from "../router";
import { fetchBlobs, loadFonts } from "../lib/fetchBlobs";
import PortraitCanvas, { type View } from "./PortraitCanvas";
import Hud from "./Hud";
import LensStack from "./LensStack";
import Hero from "./Hero";
import Features from "./Features";
import { FONT_SPECS, PORTRAIT_URL } from "./copy";
import "./tokens.css";
import styles from "./WhyPage.module.css";

gsap.registerPlugin(ScrollTrigger);

type Target = gsap.TweenTarget;
type Timeline = gsap.core.Timeline;

const EASE = "power2.out";

/** Scroll scene: [start, duration] in units. 1 unit = one screen of scrolling. */
const T = {
  zoom: [0, 1],
  hudIn: [0.65, 0.4],
  ring: [0.65, 1.05],
  scan: [0.75, 0.3],
  mesh: [0.95, 0.25],
  track: [1.0, 0.7],
  extra: [1.4, 0.35],
  wash: [1.4, 0.35],
  hudOut: [1.4, 0.3],
  lens: [1.5, 0.4],
  spread: [2.2, 0.6],
  end: 3,
} as const;

export default function WhyPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ zoom: 0, extra: 0 });
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  const enter = useCallback((i: number) => setActive(i), []);
  const leave = useCallback((i: number) => setActive((a) => (a === i ? null : a)), []);

  /* Load the portrait and the fonts. t = 0 of the intro is when both are ready. */
  useEffect(() => {
    let stale = false;
    let loaded: ImageBitmap | null = null;
    (async () => {
      const [bmp] = await Promise.all([
        fetchBlobs([PORTRAIT_URL], () => {})[0]
          .then((blob) => createImageBitmap(blob))
          .catch((err) => {
            console.error(err);
            return null;
          }),
        loadFonts(FONT_SPECS).catch((err) => console.warn(err)),
      ]);
      if (stale) {
        bmp?.close();
        return;
      }
      loaded = bmp;
      setBitmap(bmp);
      setReady(true);
    })();
    return () => {
      stale = true;
      loaded?.close();
    };
  }, []);

  /* Intro (M1) */
  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root) return;
    const q = gsap.utils.selector(root);
    const reduced = prefersReduced();

    const canvas = q('[data-scene="portrait"]');
    const nav = q('[data-intro="nav"]');
    const label = q('[data-reveal="label"]');
    const headline = q('[data-reveal="headline"]');
    const body = q('[data-reveal="body"]');
    const buttons = q('[data-reveal="buttons"]');
    const scroll = q('[data-reveal="scroll"]');
    const callout = q('[data-reveal="callout"]');

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.fromTo(
          [...canvas, ...nav, ...label, ...headline, ...body, ...buttons, ...scroll, ...callout],
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: "power1.out" }
        );
        return;
      }

      const tl: Timeline = gsap.timeline({ defaults: { ease: EASE } });
      const rise = (target: Target, at: number, y: number, blur: number, duration: number) =>
        tl.fromTo(
          target,
          { opacity: 0, y, filter: `blur(${blur}px)` },
          { opacity: 1, y: 0, filter: "blur(0px)", duration, clearProps: "filter,transform" },
          at
        );
      const chars = (target: Target, at: number) =>
        tl.fromTo(
          target,
          { opacity: 0, yPercent: 35, filter: "blur(12px)" },
          { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: 0.4, stagger: 0.02, clearProps: "filter,transform" },
          at
        );

      tl.fromTo(
        canvas,
        { opacity: 0, filter: "blur(40px)" },
        { opacity: 1, filter: "blur(0px)", duration: 0.6, clearProps: "filter" },
        0
      );
      rise(nav, 0.1, 24, 8, 0.45);
      rise(label, 0.1, 20, 8, 0.45);
      rise(body, 0.35, 30, 8, 0.5);
      tl.set(headline, { opacity: 1 }, 0.35);
      chars(q('[data-line="1"] [data-char]'), 0.35);
      chars(q('[data-line="2"] [data-char]'), 0.47);
      rise(buttons, 0.55, 20, 8, 0.5);
      rise(scroll, 0.6, 20, 8, 0.5);
      rise(callout, 0.95, 16, 10, 0.4);
    }, root);

    return () => ctx.revert();
  }, [ready]);

  /* Scroll scene (M2) */
  useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    if (!root || !scene) return;
    const q = gsap.utils.selector(root);
    const reduced = prefersReduced();
    const v = view.current;
    const lens = q('[data-scene="lens"]')[0] as HTMLElement;
    const track = q('[data-scene="track"]');
    const wash = q('[data-scene="wash"]');
    const hud = q('[data-scene="hud"]');
    const ring = q('[data-scene="hud-ring"]');
    const scan = q('[data-scene="hud-scan"]');
    const mesh = q('[data-scene="hud-mesh"]');
    const strokes = q("[data-draw]");
    const blur = { px: 16 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: 1 },
      });

      const [trackAt, trackDur] = T.track;
      const [washAt, washDur] = T.wash;
      const [lensAt, lensDur] = T.lens;

      if (reduced) {
        gsap.set(lens, { "--spread": 1 });
        tl.fromTo(track, { yPercent: 0 }, { yPercent: -50, duration: trackDur, ease: "power1.inOut" }, trackAt)
          .fromTo(wash, { opacity: 0 }, { opacity: 1, duration: washDur }, washAt)
          .fromTo(lens, { opacity: 0 }, { opacity: 1, duration: lensDur }, lensAt)
          .set({}, {}, T.end);
        return;
      }

      tl.to(v, { zoom: 1, duration: T.zoom[1], ease: "power1.inOut" }, T.zoom[0])
        .fromTo(hud, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: T.hudIn[1], ease: EASE }, T.hudIn[0])
        .fromTo(strokes, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: T.hudIn[1], ease: EASE }, T.hudIn[0])
        .fromTo(
          ring,
          { rotation: -20, svgOrigin: "0 0" },
          { rotation: 25, svgOrigin: "0 0", duration: T.ring[1] },
          T.ring[0]
        )
        .fromTo(scan, { opacity: 0 }, { opacity: 1, duration: T.scan[1] }, T.scan[0])
        .fromTo(
          mesh,
          { opacity: 0, scale: 0.92, svgOrigin: "0 0" },
          { opacity: 1, scale: 1, svgOrigin: "0 0", duration: T.mesh[1], ease: EASE },
          T.mesh[0]
        )
        .fromTo(track, { yPercent: 0 }, { yPercent: -50, duration: trackDur, ease: "power1.inOut" }, trackAt)
        .to(v, { extra: 1, duration: T.extra[1], ease: "power1.in" }, T.extra[0])
        .fromTo(wash, { opacity: 0 }, { opacity: 1, duration: washDur, ease: "power1.inOut" }, washAt)
        // .to(), not .fromTo(): the scanner was already started by the row above
        .to(hud, { opacity: 0, scale: 1.3, duration: T.hudOut[1], ease: "power1.in" }, T.hudOut[0])
        .fromTo(lens, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: lensDur, ease: EASE }, lensAt)
        .fromTo(
          blur,
          { px: 16 },
          {
            px: 0,
            duration: lensDur,
            ease: EASE,
            onUpdate: () => {
              // no filter layer while the lens is hidden or already sharp
              lens.style.filter = blur.px > 0.05 && blur.px < 15.95 ? `blur(${blur.px}px)` : "";
            },
          },
          lensAt
        )
        .fromTo(lens, { "--spread": 0 }, { "--spread": 1, duration: T.spread[1], ease: "power2.inOut" }, T.spread[0])
        .set({}, {}, T.end);
    }, root);

    return () => {
      ctx.revert();
      lens.style.filter = "";
    };
  }, []);

  return (
    <div className="theme-portale" ref={rootRef}>
      <SiteNav theme="white" active="/why-work-with-us" intro />
      <main>
        <div className={`why ${styles.scene}`} ref={sceneRef}>
          <div className={styles.pin}>
            <div className={styles.stage}>
              <PortraitCanvas bitmap={bitmap} view={view} />
              <div className={styles.wash} data-scene="wash" />
              <Hud />
              <LensStack active={active} />
            </div>
            <div className={styles.track} data-scene="track">
              <Hero />
              <Features active={active} onEnter={enter} onLeave={leave} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <Cursor />
    </div>
  );
}