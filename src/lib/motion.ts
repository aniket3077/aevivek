import { animate, stagger } from "animejs";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateStaggerReveal(
  targets: string | Element | Element[] | NodeListOf<Element>,
  options?: {
    delay?: number;
    staggerMs?: number;
    duration?: number;
    y?: number;
  },
) {
  if (prefersReducedMotion()) return;
  const { delay = 0, staggerMs = 35, duration = 850, y = 26 } = options ?? {};
  animate(targets, {
    opacity: [0, 1],
    translateY: [y, 0],
    duration,
    delay: stagger(staggerMs, { start: delay }),
    ease: "outExpo",
  });
}
