import { useState } from "react";
import { Play } from "lucide-react";
import showreelImg from "@/assets/showreel.jpg";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { KeyframeDiamond } from "@/components/site/EditingDecor";
import { VideoModal } from "./VideoPortfolio";

export function ShowreelSection() {
  const { portfolio } = usePortfolioData();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Use the first verified Drive portfolio film as the playable preview for the modal
  const featuredPreview = portfolio.projects[0] ?? null;

  return (
    <section
      id="showreel"
      className="relative z-10 overflow-hidden border-t border-white/10 bg-[#060608] py-24 md:py-32"
    >
      {/* Background dimming overlay on hover/playback */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 bg-black/60 transition-opacity duration-500 ${
          hovered || open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="relative z-20 mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <KeyframeDiamond className="border-white/80 bg-white/30" />
              <p className="label-mono text-white/60">Featured Cut</p>
            </div>
            <h2 className="display-xl text-[clamp(2.6rem,7.5vw,6rem)] text-white">
              Showreel <span className="silver-text">2026</span>
            </h2>
          </div>
          <p className="max-w-xs font-mono text-[0.66rem] leading-relaxed tracking-[0.18em] text-white/55 uppercase">
            Cinematic pacing, sound design &amp; color grading in one cut.
          </p>
        </div>

        {/* Floating decorative film-frame accents + large 16:9 container */}
        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 -left-5 hidden h-20 w-32 border border-white/20 bg-white/[0.02] backdrop-blur-sm md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -bottom-5 hidden h-20 w-32 border border-white/20 bg-white/[0.02] backdrop-blur-sm md:block"
          />

          <button
            type="button"
            data-cursor="play"
            onClick={() => setOpen(true)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label="Play AE.VIVEK Showreel 2026 in fullscreen player"
            className="group relative block w-full cursor-pointer overflow-hidden border border-white/15 bg-[#0c0c10] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={showreelImg}
                alt="Cinematic still from the AE.VIVEK nature showreel 2026"
                loading="lazy"
                width={1600}
                height={900}
                className="h-full w-full scale-[1.02] object-cover grayscale contrast-110 brightness-90 transition-all duration-[900ms] ease-out group-hover:scale-[1.07] group-hover:grayscale-0 group-hover:brightness-100"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/45" />

              {/* Animated circular play button */}
              <span className="absolute inset-0 grid place-items-center">
                <span className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/40 bg-black/55 text-white shadow-[0_16px_60px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-[#060608]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full border border-white/25 opacity-40"
                  />
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </span>
              </span>

              <span className="label-mono absolute top-5 left-5 text-white/80">
                AE.VIVEK // SHOWREEL 2026
              </span>
              <span className="label-mono absolute top-5 right-5 hidden text-white/60 sm:inline">
                16:9 MASTER CUT
              </span>

              <span className="absolute bottom-0 left-0 h-[2px] w-full bg-white/15">
                <span className="block h-full w-1/4 bg-white transition-all duration-700 group-hover:w-full" />
              </span>
            </div>
          </button>
        </div>
      </div>

      <VideoModal video={open ? featuredPreview : null} onClose={() => setOpen(false)} />
    </section>
  );
}
