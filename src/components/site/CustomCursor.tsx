import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "hover" | "play">("default");

  useEffect(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    setEnabled(true);

    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-cursor='play']")) {
        setMode("play");
      } else if (target.closest("a, button, [role='button'], input, select, textarea")) {
        setMode("hover");
      } else {
        setMode("default");
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      pos.x += (pos.tx - pos.x) * 0.22;
      pos.y += (pos.ty - pos.y) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mouseover", onOver);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[100] hidden items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 md:flex ${
        mode === "play"
          ? "h-14 w-14 border-white bg-white text-[#060608] mix-blend-normal"
          : mode === "hover"
            ? "h-10 w-10 border-white/80 bg-white/10 backdrop-blur-[1px]"
            : "h-4 w-4 border-white/60 bg-transparent"
      }`}
    >
      {mode === "play" && (
        <span className="font-mono text-[0.55rem] font-semibold tracking-[0.2em] uppercase">
          Play
        </span>
      )}
    </div>
  );
}
