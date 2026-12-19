import { useEffect, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import portrait from "@/assets/hero-cutout.png";
import brush from "@/assets/brush-stroke.png";
import { MagneticButton } from "./MagneticButton";
import { prefersReducedMotion } from "@/lib/motion";
import {
  AeTile,
  CcTile,
  ClapperGlyph,
  FilmPlayGlyph,
  PrTile,
  ScissorsGlyph,
  TimelineGlyph,
} from "./ToolLogos";

const PILLARS = [
  {
    title: "Natural Rhythm",
    copy: "Letting landscapes and wildlife breathe — pacing edits to the pulse of the wild.",
  },
  {
    title: "Cinematic Wilderness",
    copy: "Color grading and motion design that turn raw nature footage into immersive films.",
  },
];

function StaggerLetters({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex overflow-hidden ${className}`} aria-label={text}>
      {text.split("").map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          data-hero-letter
          aria-hidden="true"
          className="inline-block will-change-transform"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const [mounted, setMounted] = useState(false);
  const scope = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!scope.current || prefersReducedMotion()) return;
    const letters = scope.current.querySelectorAll("[data-hero-letter]");
    const introItems = scope.current.querySelectorAll("[data-hero-stagger]");

    animate(letters, {
      opacity: [0, 1],
      translateY: ["100%", "0%"],
      duration: 900,
      delay: stagger(32, { start: 120 }),
      ease: "outExpo",
    });

    animate(introItems, {
      opacity: [0, 1],
      translateY: [24, 0],
      duration: 850,
      delay: stagger(90, { start: 320 }),
      ease: "outExpo",
    });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const onMove = (e: PointerEvent) => {
      setPointer({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const drift = (depth: number) => ({
    transform: `translate3d(${pointer.x * depth}px, ${pointer.y * depth}px, 0)`,
    transition: "transform 0.6s cubic-bezier(0.2,0.7,0.2,1)",
  });

  return (
    <section
      ref={scope}
      id="top"
      className="grain relative z-10 overflow-hidden pt-28 pb-16 md:pt-36 md:pb-20"
    >
      <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-14 px-6 md:px-12 lg:grid-cols-[1.04fr_0.96fr]">
        {/* Copy */}
        <div className="order-2 lg:order-1">
          <div data-hero-stagger className="mb-6 flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
              <span className="ml-[3px] block h-0 w-0 border-y-[7px] border-l-[11px] border-y-transparent border-l-white" />
            </span>
            <span>
              <span className="label-mono block text-[0.6rem] text-white/60">
                Nature Videographer / Video Editor
              </span>
              <span className="display-xl silver-text block text-2xl tracking-wide md:text-3xl">
                Curated by AE.Vivek
              </span>
            </span>
          </div>

          <h1 className="display-xl text-[clamp(3.8rem,11vw,8.6rem)] text-white">
            <span className="block">
              <StaggerLetters text="Nature" />
            </span>
            <span className="flex items-center gap-4">
              <StaggerLetters text="Editor" className="silver-text" />
              <span className="mt-2 flex h-[0.42em] w-[0.42em] shrink-0 items-center justify-center rounded-full border border-white/25 bg-white text-[#060608] shadow-[0_0_32px_rgba(255,255,255,0.22)]">
                <FilmPlayGlyph className="h-[52%] w-[52%] text-[#060608]" />
              </span>
            </span>
          </h1>

          <p
            data-hero-stagger
            className="editorial mt-7 max-w-xl text-xl text-white/70 md:text-2xl"
          >
            Turning raw wilderness footage into cinematic nature stories through{" "}
            <span className="font-sans font-semibold text-white underline decoration-white/40 decoration-2 underline-offset-4 not-italic">
              RHYTHMIC EDITING
            </span>{" "}
            — wildlife, landscapes, and the outdoors, cut with intention.
          </p>

          <div data-hero-stagger className="mt-10 grid max-w-2xl gap-8 sm:grid-cols-2">
            {PILLARS.map((p) => (
              <div key={p.title} className="border-l border-white/15 pl-4">
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  <p className="label-mono text-white">{p.title}</p>
                </div>
                <p className="text-sm leading-relaxed text-white/60">{p.copy}</p>
              </div>
            ))}
          </div>

          <div data-hero-stagger className="mt-11 flex flex-wrap items-center gap-5">
            <MagneticButton href="#work" className="rounded-full">
              Explore My Work
            </MagneticButton>
            <MagneticButton href="#contact" variant="outline" className="rounded-full">
              Initiate Project
            </MagneticButton>
          </div>
        </div>

        {/* Layered Portrait + Rim Lighting + Floating Tool Marks */}
        <div className="relative order-1 lg:order-2">
          <div
            className="relative mx-auto aspect-[3/4] w-full max-w-[520px] overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-b from-[#141419] via-[#0b0b0f] to-[#060608] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] lg:max-w-none"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "none" : "scale(1.03)",
              transition: "opacity 1s ease, transform 1s cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            {/* Cinematic rim lighting & ambient glow behind subject */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.16),transparent_62%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-64 w-64 rounded-full bg-white/[0.08] blur-3xl"
            />

            {/* Background texture layer */}
            <img
              src={brush}
              alt=""
              aria-hidden="true"
              width={1024}
              height={1024}
              className="absolute top-[6%] left-[4%] w-[92%] opacity-30 mix-blend-screen contrast-125"
              style={drift(-6)}
            />

            {/* Midground: Original transparent full-body portrait preserved */}
            <img
              src={portrait}
              alt="AE.VIVEK, nature videographer and video editor"
              width={1024}
              height={1408}
              className="relative z-10 mx-auto mt-auto h-[96%] w-auto max-w-none object-contain drop-shadow-[0_18px_45px_rgba(0,0,0,0.85)]"
              style={{ ...drift(6), position: "absolute", left: 0, right: 0, bottom: 0 }}
            />

            {/* Foreground floating tool marks */}
            <ClapperGlyph
              className="float-soft absolute top-[16%] left-[6%] z-20 h-14 w-14 text-white/80 md:h-20 md:w-20"
              style={drift(-14)}
            />
            <FilmPlayGlyph
              className="absolute top-[13%] right-[6%] z-20 h-12 w-12 text-white/75 md:h-16 md:w-16"
              style={drift(12)}
            />
            <ScissorsGlyph
              className="absolute top-[45%] left-[4%] z-20 h-11 w-11 text-white/70 md:h-14 md:w-14"
              style={drift(-9)}
            />
            <TimelineGlyph
              className="float-soft absolute top-[38%] right-[3%] z-20 h-12 w-16 text-white/75 md:h-16 md:w-24"
              style={drift(16)}
            />
            <PrTile
              className="absolute bottom-[26%] left-[3%] z-20 h-14 w-14 text-[0.85rem] md:h-20 md:w-20 md:text-[1.1rem]"
              style={drift(-18)}
            />
            <AeTile
              className="absolute bottom-[24%] right-[2%] z-20 h-14 w-14 text-[0.85rem] md:h-20 md:w-20 md:text-[1.1rem]"
              style={drift(20)}
            />
            <CcTile
              className="absolute top-[4%] right-[34%] z-20 hidden h-12 w-12 text-[0.75rem] md:flex"
              style={drift(8)}
            />

            <div
              className="absolute bottom-[6%] left-[8%] z-20 rotate-[-6deg] rounded-xl border border-white/15 bg-[#0c0c10]/90 px-4 py-3 backdrop-blur-md shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]"
              style={drift(-6)}
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                <span className="label-mono text-[0.5rem] text-white/70">Rec / Studio Active</span>
              </div>
              <p className="display-xl mt-1 text-lg text-white">00:04:12:08</p>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <div className="mx-auto mt-12 flex max-w-[1400px] items-center justify-center px-6">
        <a
          href="#showreel"
          aria-label="Scroll to showreel"
          className="group flex flex-col items-center gap-2 text-white/50 transition-colors hover:text-white"
        >
          <span className="font-mono text-[0.55rem] tracking-[0.28em] uppercase">Scroll</span>
          <span className="relative h-9 w-[1px] overflow-hidden bg-white/20">
            <span className="absolute top-0 left-0 h-4 w-full animate-bounce bg-white" />
          </span>
        </a>
      </div>

      {/* Marquee */}
      <div className="mt-12 overflow-hidden border-y border-white/10 bg-[#0c0c10] py-4">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex gap-10">
              {[
                "Wildlife Films",
                "Landscape Edits",
                "Nature Reels",
                "Cinematic Color",
                "Sound of the Wild",
                "Outdoor Storytelling",
              ].map((t) => (
                <span key={t} className="label-mono flex items-center gap-10 text-white/75">
                  {t}
                  <span className="h-1.5 w-1.5 rotate-45 bg-white/50" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
