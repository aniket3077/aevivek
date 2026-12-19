import aboutPortrait from "@/assets/about-portrait.png";
import { VideoPortfolio } from "@/components/portfolio/VideoPortfolio";
import { CreativeToolkit } from "@/components/toolkit/CreativeToolkit";
import { KeyframeDiamond } from "./EditingDecor";
import { AeTile, CcTile, PrTile } from "./ToolLogos";
import { AboutMotionTiles } from "./AboutMotionTiles";

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <KeyframeDiamond className="border-white/80 bg-white/30" />
      <p className="label-mono text-white/60">{children}</p>
    </div>
  );
}

/* ---------------- TOOLS ---------------- */

export function Tools() {
  return <CreativeToolkit />;
}

/* ---------------- WORK ---------------- */

export function Work() {
  return <VideoPortfolio />;
}

/* ---------------- ABOUT ---------------- */

const SKILLS = [
  "Nature Film Editing",
  "Wildlife Sequencing",
  "Landscape Edits",
  "Nature Reels",
  "Documentary Editing",
  "Cinematic Editing",
  "Color Grading",
  "Transitions",
  "Kinetic Typography",
  "Sound Sync",
];

export function About() {
  return (
    <section
      id="about"
      className="grain relative z-10 border-t border-white/10 bg-[#060608]/85 py-24 md:py-32"
    >
      <div className="mx-auto grid max-w-[1400px] gap-14 px-6 md:px-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div data-reveal className="reveal relative">
          <div className="relative overflow-hidden border border-white/15 bg-[#0c0c10] p-2">
            <div className="relative overflow-hidden">
              <img
                src={aboutPortrait}
                alt="AE.VIVEK editing nature footage at his studio desk"
                loading="lazy"
                width={1024}
                height={1280}
                className="aspect-[4/5] w-full object-cover grayscale transition-all duration-700 hover:scale-[1.03] hover:grayscale-0"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>
            <PrTile className="float-soft absolute top-5 left-5 h-12 w-12 text-xs shadow-xl" />
            <AeTile className="absolute right-5 bottom-5 h-12 w-12 text-xs shadow-xl" />
            <CcTile className="absolute top-5 right-5 h-10 w-10 text-[0.65rem] shadow-xl" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="label-mono text-white/60">AE.VIVEK — Studio</span>
            <span className="font-mono text-[0.6rem] tracking-widest text-white/80">EST. 2026</span>
          </div>
        </div>

        <div>
          <SectionLabel>About</SectionLabel>
          <h2 className="display-xl max-w-2xl text-[clamp(2.4rem,6.4vw,5rem)] text-white">
            The wild, in the <span className="silver-text">edit.</span>
          </h2>
          <p className="editorial mt-8 max-w-2xl text-xl text-white/70 md:text-2xl">
            I&apos;m AE.VIVEK, a nature videographer and video editor focused on transforming raw
            wilderness footage into immersive visual stories. I work across Premiere Pro, After
            Effects, and CapCut to craft wildlife films, landscape edits, nature reels, and outdoor
            documentaries.
          </p>

          <p className="label-mono mt-12 text-white/60">What I do</p>
          <ul className="mt-5 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
            {SKILLS.map((s) => (
              <li
                key={s}
                className="flex items-center gap-3 bg-[#09090d] px-4 py-3 text-sm text-white/80 transition-colors hover:bg-[#121218]"
              >
                <KeyframeDiamond className="scale-75 border-white/70 bg-white/30" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3D Isometric Motion Tiles Scroll Section */}
      <div className="mt-16 border-t border-white/10">
        <AboutMotionTiles />
      </div>
    </section>
  );
}

/* ---------------- PROCESS ---------------- */

const STEPS = [
  { n: "01", title: "Footage", copy: "Review and organize the raw field material." },
  {
    n: "02",
    title: "Story",
    copy: "Build the narrative and select the strongest moments in the wild.",
  },
  { n: "03", title: "Edit", copy: "Create rhythm, pacing, cuts, transitions, and structure." },
  {
    n: "04",
    title: "Motion",
    copy: "Add After Effects motion graphics, animation, typography, and VFX.",
  },
  {
    n: "05",
    title: "Finish",
    copy: "Sound design, color, captions, final corrections, and export.",
  },
];

export function Process() {
  return (
    <section
      id="process"
      className="relative z-10 border-t border-white/10 bg-[#060608]/90 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <SectionLabel>Process</SectionLabel>
        <h2 className="display-xl text-[clamp(2.2rem,6.6vw,5.4rem)] text-white">
          Raw Footage <span className="silver-text">→</span> Final Cut
        </h2>
        <p className="editorial mt-6 max-w-xl text-lg text-white/70 md:text-xl">
          From memory card to finished nature film — a calm, deliberate process.
        </p>

        <div className="relative mt-16">
          <span className="absolute top-3 left-0 hidden h-[1px] w-full bg-white/15 md:block" />
          <div className="grid gap-10 md:grid-cols-5 md:gap-6">
            {STEPS.map((s, i) => (
              <div
                key={s.n}
                data-reveal
                className="reveal relative"
                style={{ transitionDelay: `${i * 110}ms` }}
              >
                <div className="mb-6 flex items-center gap-3 md:block">
                  <span className="relative z-10 block h-[7px] w-[7px] rotate-45 bg-white md:mb-6" />
                  <span className="font-mono text-[0.65rem] tracking-[0.22em] text-white/75">
                    {s.n}
                  </span>
                </div>
                <h3 className="display-xl text-3xl text-white md:text-4xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{s.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- SERVICES ---------------- */

const SERVICES = [
  {
    n: "01",
    title: "Nature Reels",
    copy: "Instagram Reels and YouTube Shorts cut from wildlife and landscape footage.",
  },
  {
    n: "02",
    title: "Wildlife Films",
    copy: "Story-driven editing with music sync, pacing, color, and natural sound design.",
  },
  {
    n: "03",
    title: "Landscape Edits",
    copy: "After Effects animation, kinetic typography, transitions, and visual effects.",
  },
  {
    n: "04",
    title: "Nature Documentaries",
    copy: "Long-form CapCut and Premiere Pro edits for outdoor and environmental films.",
  },
];

export function Services() {
  return (
    <section
      id="services"
      className="grain relative z-10 border-t border-white/10 bg-[#060608]/90 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <SectionLabel>Services</SectionLabel>
        <div className="mt-4 border-t border-white/10">
          {SERVICES.map((s, i) => (
            <a
              key={s.n}
              href="#contact"
              data-reveal
              className="reveal group grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-5 gap-y-3 border-b border-white/10 py-8 transition-colors duration-500 hover:bg-white/[0.03] md:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:items-center md:px-4"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <span className="font-mono text-[0.65rem] tracking-[0.22em] text-white/75">
                {s.n}
              </span>
              <h3 className="display-xl text-[clamp(1.9rem,5vw,3.6rem)] text-white transition-transform duration-500 md:group-hover:translate-x-2">
                {s.title}
              </h3>
              <p className="col-span-2 max-w-md text-sm leading-relaxed text-white/60 md:col-span-1">
                {s.copy}
              </p>
              <span className="label-mono col-span-2 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:col-span-1 md:text-right">
                Enquire →
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
