import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { segment as seg } from "../lib/quad";
import { blobToDecodedUrl, fetchBlobs, loadFonts } from "../lib/fetchBlobs";
import { blurIn } from "../lib/motion";
import { prefersReduced } from "../router";
import SiteNav from "../shared/SiteNav";
import Cursor from "../shared/Cursor";
import Footer from "../shared/Footer";
import Portal, { type PortalState } from "./Portal";
import Preloader from "./Preloader";
import HeroCopy from "./HeroCopy";
import Ready from "./Ready";
import HomeSections from "./HomeSections";
import styles from "./HomePage.module.css";

gsap.registerPlugin(ScrollTrigger);

const DESERT = "https://assets.uberdesigner.ai/portale/desert.webp";
const BANK_CARD = "https://assets.uberdesigner.ai/portale/bank-card.webp";

// Motion numbers
const SCROLL_SCREENS = 1.5; // how much scrolling the transition takes
const SCRUB = 0.6;
const COPY_RISE = 120; // design px the hero copy moves up
const COPY_RISE_RANGE: [number, number] = [0.2, 0.8];
const READY_FADE: [number, number] = [0.79, 0.81];
const NAV_DARK_AT = 0.76;
const REVEAL_AT = 0.8;
const REVEAL_BACK_AT = 0.74;
const TILT_X = 8; // degrees
const TILT_Y = 6;

const setCount = (root: HTMLElement, v: number) => {
  const el = root.querySelector("[data-count]");
  if (el) el.textContent = String(Math.round(v)).padStart(2, "0");
};

export default function HomePage() {
  const root = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const state = useRef<PortalState>({ scale: 0, face: 0, flash: 0, p: 0 });
  const counter = useRef({ v: 0 });
  const [photos, setPhotos] = useState<{ desert: string; card: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<"photo" | "white">("photo");

  // Loading: both photos with byte progress, then fonts and decoding
  useEffect(() => {
    let stale = false;
    const objectUrls: string[] = [];
    const el = root.current!;
    const c = counter.current;
    const follow = gsap.quickTo(c, "v", { duration: 0.4, ease: "power1.out", onUpdate: () => setCount(el, c.v) });
    let best = 0;
    const [desertP, cardP] = fetchBlobs([DESERT, BANK_CARD], (p) => {
      best = Math.max(best, p);
      follow(best * 90); // never reaches 100 before everything is ready
    });
    (async () => {
      try {
        const fonts = loadFonts(['300 1em "Geist"', '400 1em "Geist"', '500 1em "Geist"']);
        const [desertBlob, cardBlob] = await Promise.all([desertP, cardP]);
        const [desert, card] = await Promise.all([
          blobToDecodedUrl(desertBlob, objectUrls),
          blobToDecodedUrl(cardBlob, objectUrls),
        ]);
        await fonts;
        if (stale) return;
        setPhotos({ desert, card });
      } catch (err) {
        console.error(err); // still play the intro
      }
      if (!stale) setReady(true);
    })();
    return () => {
      stale = true;
      gsap.killTweensOf(c);
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Intro (t = 0 is when everything has loaded)
  useEffect(() => {
    if (!ready) return;
    const reduced = prefersReduced();
    const el = root.current!;
    const s = state.current;
    const $ = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
    const unlock = () => {
      delete document.documentElement.dataset.locked;
      ScrollTrigger.refresh();
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      if (reduced) {
        s.scale = 1;
        s.face = 1;
        const hidden = [
          '[data-layer="media"]',
          '[data-intro="nav"]',
          '[data-intro="badge"]',
          '[data-intro="headline"]',
          '[data-intro="buttons"]',
          '[data-intro="lead"]',
        ].join(",");
        tl.fromTo($(hidden), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, 0);
        tl.call(unlock, [], 0.4);
        return;
      }

      const c = counter.current;
      tl.to(c, { v: 100, duration: 0.5, ease: "power1.out", onUpdate: () => setCount(el, c.v) }, 0);
      tl.to($('[data-intro="counter"]'), { opacity: 0, duration: 0.15, ease: "power1.in" }, 0.5);
      tl.to(s, { scale: 1, duration: 0.85, ease: "power2.out" }, 0.6);
      tl.to($('[data-intro="wordmark"]'), { opacity: 0, duration: 0.4, ease: "power1.out" }, 0.7);
      tl.to(s, { keyframes: { face: [0, 0.8, 0.15, 1, 0.55, 1] }, duration: 0.45, ease: "none" }, 1.05);
      tl.to(s, { keyframes: { flash: [0, 1, 0] }, duration: 0.7, ease: "power1.out" }, 1.05);
      blurIn(tl, $('[data-intro="badge"]'), 1.1, 10);
      blurIn(tl, $('[data-intro="nav"]'), 1.15, 8);
      tl.set($('[data-intro="headline"]'), { opacity: 1 }, 1.25);
      tl.fromTo(
        $('[data-intro="headline"] [data-word]'),
        { opacity: 0, filter: "blur(12px)", yPercent: 25 },
        {
          opacity: 1,
          filter: "blur(0px)",
          yPercent: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.09,
          clearProps: "filter,transform",
        },
        1.25
      );
      blurIn(tl, $('[data-intro="buttons"]'), 1.55, 10);
      blurIn(tl, $('[data-intro="lead"]'), 1.85, 10);
      tl.call(unlock, [], 2.3);
    }, root);

    return () => ctx.revert();
  }, [ready]);

  // Scroll: pin, the portal, the second screen, nav theme, links
  useEffect(() => {
    const reduced = prefersReduced();
    const html = document.documentElement;
    history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    html.dataset.locked = "true";

    // All links go to "#": a jump would rewind the pinned page.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href="#"]')) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const el = root.current!;
    const one = (sel: string) => el.querySelector<HTMLElement>(sel)!;
    const all = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
    let onPointer: ((e: PointerEvent) => void) | null = null;

    const ctx = gsap.context(() => {
      const copy = one('[data-hero="copy"]');
      const readySection = one('[data-ready="section"]');
      const items = all("[data-ready-item]");
      const s = state.current;
      let dark = false;
      let revealed = false;
      let shown = false;

      // M4: the second screen's reveal (paused, played and reversed by the scroll)
      const rt = gsap.timeline({ paused: true });
      if (!reduced) {
        const words = (name: string) => all(`[data-ready="${name}"] [data-word]`);
        const wordsIn = (name: string, at: number) => {
          rt.set(one(`[data-ready="${name}"]`), { opacity: 1 }, at);
          rt.fromTo(
            words(name),
            { opacity: 0, filter: "blur(12px)", yPercent: 25 },
            {
              opacity: 1,
              filter: "blur(0px)",
              yPercent: 0,
              duration: 0.7,
              ease: "power2.out",
              stagger: 0.09,
              clearProps: "filter,transform",
            },
            at
          );
        };
        rt.fromTo(one('[data-ready="card"]'), { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0);
        rt.fromTo(
          one('[data-ready="float"]'),
          { rotationY: -70, rotation: 18, scale: 0.75, filter: "blur(16px) brightness(1.6)" },
          {
            rotationY: 0,
            rotation: 0,
            scale: 1,
            filter: "blur(0px) brightness(1)",
            duration: 1.4,
            ease: "power3.out",
            clearProps: "filter",
          },
          0
        );
        wordsIn("h2a", 0.15);
        wordsIn("h2b", 0.3);
        rt.fromTo(one('[data-ready="wordmark"]'), { opacity: 0 }, { opacity: 1, duration: 1, ease: "power1.out" }, 0.4);
        blurIn(rt, one('[data-ready="more"]'), 0.55, 10);
        blurIn(rt, one('[data-ready="text"]'), 0.65, 10);
        blurIn(rt, one('[data-ready="button"]'), 0.75, 10);
        blurIn(rt, one('[data-ready="scroll"]'), 0.9, 10);

        // The card floats all the time and tilts towards the pointer (on the <img>, not the turning wrapper)
        const img = el.querySelector<HTMLElement>('[data-ready="img"]');
        if (img) {
          gsap.set(img, { transformPerspective: 1200 });
          gsap.fromTo(
            img,
            { yPercent: 0.75, rotation: -0.75 },
            { yPercent: -0.75, rotation: 0.75, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 }
          );
          const rotY = gsap.quickTo(img, "rotationY", { duration: 0.8, ease: "power2.out" });
          const rotX = gsap.quickTo(img, "rotationX", { duration: 0.8, ease: "power2.out" });
          onPointer = (e) => {
            rotY((e.clientX / innerWidth - 0.5) * 2 * TILT_X);
            rotX(-(e.clientY / innerHeight - 0.5) * 2 * TILT_Y);
          };
          window.addEventListener("pointermove", onPointer);
        }
      }

      const apply = (p: number) => {
        s.p = p;
        if (reduced) {
          const o = seg(p, 0.3, 0.6);
          readySection.style.opacity = String(o);
          readySection.style.visibility = o > 0 ? "visible" : "hidden";
          if (!shown && p >= 0.6) {
            shown = true;
            gsap.to(items, { opacity: 1, duration: 0.4, ease: "power1.out", overwrite: "auto" });
          } else if (shown && p < 0.3) {
            shown = false;
            gsap.to(items, { opacity: 0, duration: 0.4, ease: "power1.out", overwrite: "auto" });
          }
          const d = p >= 0.6;
          if (d !== dark) {
            dark = d;
            setTheme(d ? "white" : "photo");
          }
          return;
        }
        copy.style.transform = `translateY(calc(-${COPY_RISE} * ${seg(p, COPY_RISE_RANGE[0], COPY_RISE_RANGE[1])} * var(--u)))`;
        const o = seg(p, READY_FADE[0], READY_FADE[1]);
        readySection.style.opacity = String(o);
        readySection.style.visibility = o > 0 ? "visible" : "hidden";
        const d = p >= NAV_DARK_AT;
        if (d !== dark) {
          dark = d;
          setTheme(d ? "white" : "photo");
        }
        if (!revealed && p >= REVEAL_AT) {
          revealed = true;
          rt.timeScale(1).play();
        } else if (revealed && p < REVEAL_BACK_AT) {
          revealed = false;
          rt.timeScale(2).reverse();
        }
      };

      const proxy = { p: 0 };
      gsap.to(proxy, {
        p: 1,
        ease: "none",
        onUpdate: () => apply(proxy.p),
        scrollTrigger: {
          trigger: mainRef.current!,
          start: "top top",
          end: () => "+=" + innerHeight * SCROLL_SCREENS,
          pin: true,
          scrub: reduced ? true : SCRUB,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => {
      ctx.revert();
      document.removeEventListener("click", onClick);
      if (onPointer) window.removeEventListener("pointermove", onPointer);
      delete html.dataset.locked;
    };
  }, []);

  return (
    <div className="theme-portale" ref={root}>
      <SiteNav theme={theme} active="/" intro />
      {/* ScrollTrigger moves the pinned <main> into a spacer: keep it inside a plain div so React never removes a moved node */}
      <div>
        <main ref={mainRef} className={styles.main}>
          <Preloader />
          <Portal state={state} desert={photos?.desert ?? null} />
          <HeroCopy />
          <Ready card={photos?.card ?? null} />
        </main>
      </div>
      <HomeSections />
      <Footer />
      <Cursor />
    </div>
  );
}
