import gsap from "gsap";

type Timeline = ReturnType<typeof gsap.timeline>;
type Target = Parameters<typeof gsap.fromTo>[0];

/**
 * opacity 0 + blur → 1 + no blur, ending with clearProps so no `filter: blur(0px)` is left behind
 * (a leftover filter would make the element a backdrop root and stop glass inside it from blurring).
 */
export function blurIn(tl: Timeline, target: Target, at: number, blur: number, duration = 0.6) {
  return tl.fromTo(
    target,
    { opacity: 0, filter: `blur(${blur}px)` },
    { opacity: 1, filter: "blur(0px)", duration, ease: "power2.out", clearProps: "filter" },
    at
  );
}
