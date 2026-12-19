import { useRef, type ReactNode } from "react";
import { animate } from "animejs";
import { prefersReducedMotion } from "@/lib/motion";

type Props = {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline";
  className?: string;
  external?: boolean;
};

export function MagneticButton({
  children,
  href,
  variant = "solid",
  className = "",
  external = false,
}: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  const base =
    "relative inline-flex items-center justify-center gap-2.5 px-7 py-4 font-mono text-[0.7rem] tracking-[0.22em] uppercase transition-colors duration-300 will-change-transform";
  const styles =
    variant === "solid"
      ? "bg-gradient-to-br from-white via-zinc-200 to-zinc-400 text-[#060608] hover:from-white hover:to-white shadow-[0_12px_36px_-14px_rgba(255,255,255,0.45)]"
      : "border border-white/25 bg-white/[0.03] text-white backdrop-blur-md hover:border-white hover:bg-white hover:text-[#060608]";

  return (
    <a
      ref={ref}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`${base} ${styles} ${className}`}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el || prefersReducedMotion()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.24;
        const y = (e.clientY - r.top - r.height / 2) * 0.32;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }}
      onMouseLeave={() => {
        const el = ref.current;
        if (!el) return;
        if (prefersReducedMotion()) {
          el.style.transform = "translate3d(0,0,0)";
          return;
        }
        animate(el, {
          translateX: 0,
          translateY: 0,
          duration: 600,
          ease: "outElastic(1, 0.55)",
        });
      }}
    >
      {children}
    </a>
  );
}
