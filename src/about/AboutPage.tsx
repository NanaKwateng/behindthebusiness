import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { blobToDecodedUrl, fetchBlobs, loadFonts } from "../lib/fetchBlobs";
import { blurIn } from "../lib/motion";
import { prefersReduced } from "../router";
import Footer from "../shared/Footer";
import Nav from "./Nav";
import Scene from "./Scene";
import Hero from "./Hero";
import Clarity from "./Clarity";
import Story from "./Story";
import Preloader, { type PreloaderAssets, type WipeState } from "./Preloader";
import { RING_L, RING_PERCENT } from "./LensCard";

const NIGHT = "https://assets.uberdesigner.ai/lucid/night.webp";
const HAND = "https://assets.uberdesigner.ai/lucid/hand.webp";
const DAY = "https://assets.uberdesigner.ai/lucid/day.webp";

// Motion numbers
const THEME_AT = 0.1; // nav turns light, section 2 reveals, when its top is within this fraction of the viewport
const CARD_DELAYS = [0.6, 0.8, 1.0];
const REVEAL_SIMPLE = '[data-reveal]:not([data-reveal^="clarity"])';

const unlock = () => {
  delete document.documentElement.dataset.locked;
};

export default function AboutPage() {
  const root = useRef<HTMLDivElement>(null);
  const sceneRoot = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const section2 = useRef<HTMLElement>(null);
  const preRoot = useRef<HTMLDivElement>(null);
  const wipe = useRef<WipeState>({ loaded: 0, ready: false, shown: 0, expand: 1 });
  const failedRef = useRef(false);

  const [reduced] = useState(prefersReduced);
  const [assets, setAssets] = useState<PreloaderAssets | null>(null);
  const [night, setNight] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [showPre, setShowPre] = useState(!reduced);
  const [wiped, setWiped] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const onWiped = useCallback(() => setWiped(true), []);

  const setRing = useCallback((v: number) => {
    root.current
      ?.querySelector("[data-ring]")
      ?.setAttribute("stroke-dasharray", `${(RING_L * v) / 100} ${RING_L}`);
  }, []);

  // M0 · Loading
  useEffect(() => {
    let stale = false;
    const objectUrls: string[] = [];
    const html = document.documentElement;
    const w = wipe.current;
    history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    html.dataset.locked = "true";

    const [nightP, handP, dayP] = fetchBlobs([NIGHT, HAND, DAY], (p) => {
      w.loaded = Math.max(w.loaded, p);
    });
    const fonts = loadFonts(['400 1em "Geist"', '500 1em "Geist"', 'italic 400 1em "Instrument Serif"']);

    (async () => {
      try {
        const [nightBlob, handBlob] = await Promise.all([nightP, handP]);
        const bitmap = await createImageBitmap(nightBlob);
        if (stale) {
          bitmap.close();
          return;
        }
        const nightUrl = URL.createObjectURL(nightBlob);
        const handUrl = URL.createObjectURL(handBlob);
        objectUrls.push(nightUrl, handUrl);
        setNight(nightUrl);
        setAssets({ bitmap, hand: handUrl });

        const dayBlob = await dayP;
        const dayUrl = await blobToDecodedUrl(dayBlob, objectUrls);
        await fonts;
        if (stale) return;
        setDay(dayUrl);
        w.loaded = 1;
        w.ready = true;
        setReady(true);
      } catch (err) {
        console.error(err); // skip the preloader and reveal the page as with reduced motion
        if (stale) return;
        failedRef.current = true;
        w.ready = true;
        setFailed(true);
        setShowPre(false);
        setReady(true);
      }
    })();

    return () => {
      stale = true;
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
      unlock();
    };
  }, []);

  // Reduced motion (or a failed load): show the day field and fade everything in together
  useEffect(() => {
    if (!ready || !(reduced || failed)) return;
    const ctx = gsap.context(() => {
      sceneRoot.current?.style.setProperty("--sun", "1");
      setRing(RING_PERCENT);
      gsap.to(root.current!.querySelectorAll(REVEAL_SIMPLE), { opacity: 1, duration: 0.4, ease: "power1.out" });
    }, root);
    unlock();
    return () => ctx.revert();
  }, [ready, reduced, failed, setRing]);

  // M2 · Intro, from t = 0 (the wipe has finished). Keyed only on `wiped`, so unmounting the preloader doesn't revert it.
  useEffect(() => {
    if (!wiped) return;
    const el = root.current!;
    const w = wipe.current;
    const $ = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      setRing(0);
      tl.to($("[data-hand]"), { y: "+=900", duration: 0.55, ease: "power2.in" }, 0);
      tl.to($("[data-counter]"), { opacity: 0, duration: 0.35, ease: "power1.in" }, 0.1);
      blurIn(tl, $('[data-reveal="nav"]'), 0.2, 8, 0.5);
      tl.to(
        w,
        {
          expand: 7,
          duration: 0.7,
          ease: "power2.in",
          onComplete: () => {
            setShowPre(false);
            unlock();
          },
        },
        0.3
      );

      tl.set($('[data-reveal="headline"]'), { opacity: 1 }, 0.75);
      $('[data-reveal="headline"] [data-line]').forEach((line) => {
        tl.fromTo(
          line.querySelectorAll("[data-char]"),
          { opacity: 0, filter: "blur(18px)", xPercent: -30 },
          {
            opacity: 1,
            filter: "blur(0px)",
            xPercent: 0,
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.035,
            clearProps: "filter,transform",
          },
          0.75
        );
      });
      blurIn(tl, $('[data-reveal="lead"]'), 1.3, 10);
      blurIn(tl, $('[data-reveal="demo"]'), 1.5, 10);

      tl.to(glow.current, { opacity: 1, duration: 0.45, ease: "power1.out" }, 1.6);
      tl.to(glow.current, { opacity: 0, duration: 0.9, ease: "power1.inOut" }, 2.05);
      tl.to(sceneRoot.current, { "--sun": 1, duration: 1.1, ease: "power2.inOut" }, 1.75);

      tl.fromTo(
        $('[data-reveal="card"]'),
        { opacity: 0, filter: "blur(10px)", yPercent: 6 },
        { opacity: 1, filter: "blur(0px)", yPercent: 0, duration: 0.7, ease: "power2.out", clearProps: "filter" },
        1.9
      );
      blurIn(tl, $('[data-reveal="discover"]'), 1.95, 10);

      const ring = { v: 0 };
      tl.to(ring, { v: RING_PERCENT, duration: 1.2, ease: "power2.out", onUpdate: () => setRing(ring.v) }, 2.1);
    }, root);

    return () => ctx.revert();
  }, [wiped, setRing]);

  // M3 · nav theme and M4 · section 2 reveal (both on scroll)
  useEffect(() => {
    const el = root.current!;
    const section = section2.current!;
    const observers: IntersectionObserver[] = [];
    const ctx = gsap.context(() => undefined, root);
    let raf = 0;
    let played = false;

    const $ = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));

    const riseCard = (card: HTMLElement, at: number) =>
      gsap.fromTo(card, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", delay: at });

    const play = () => {
      const clarity = $('[data-reveal^="clarity"]');
      if (prefersReduced() || failedRef.current) {
        gsap.to(clarity, { opacity: 1, duration: 0.4, ease: "power1.out" });
        return;
      }
      const tl = gsap.timeline();
      tl.set($('[data-reveal="clarity-headline"]'), { opacity: 1 }, 0);
      $('[data-reveal="clarity-headline"] [data-line]').forEach((line) => {
        tl.fromTo(
          line.querySelectorAll("[data-char]"),
          { opacity: 0, filter: "blur(18px)", xPercent: -30 },
          {
            opacity: 1,
            filter: "blur(0px)",
            xPercent: 0,
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.035,
            clearProps: "filter,transform",
          },
          0
        );
      });
      blurIn(tl, $('[data-reveal="clarity-text"]'), 0.45, 10);
      $('[data-reveal="clarity-card"]').forEach((card, i) => {
        const at = CARD_DELAYS[i] ?? 1;
        if (card.getBoundingClientRect().top < innerHeight) {
          tl.add(riseCard(card, 0), at);
        } else {
          const io = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            io.disconnect();
            ctx.add(() => riseCard(card, 0));
          });
          io.observe(card);
          observers.push(io);
        }
      });
    };

    const check = () => {
      raf = 0;
      const top = section.getBoundingClientRect().top;
      const light = top <= innerHeight * THEME_AT;
      setTheme(light ? "light" : "dark");
      if (light && !played) {
        played = true;
        ctx.add(play);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    check();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observers.forEach((o) => o.disconnect());
      ctx.revert();
    };
  }, []);

  const sceneVisible = reduced || failed ? ready : !!assets;

  return (
    <div className="theme-lucid" ref={root}>
      <Scene
        night={night}
        day={day}
        visible={sceneVisible}
        rootRef={sceneRoot}
        glowRef={glow}
        sectionRef={section2}
      />
      <Nav theme={theme} />
      <main>
        <Hero />
        <Clarity sectionRef={section2} />
        <Story />
      </main>
      <Footer />
      {showPre && <Preloader rootRef={preRoot} w={wipe} assets={assets} onWiped={onWiped} />}
    </div>
  );
}
