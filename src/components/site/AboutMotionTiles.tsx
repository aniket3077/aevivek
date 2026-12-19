import { useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { DRIVE_PORTFOLIO_URL, type VideoProject } from "@/data/videos";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import { VideoModal } from "@/components/portfolio/VideoPortfolio";

const FEATURED_DRIVE_IDS = [
  "1NxVAiKr2Fb5iUleBtTb9urHqjBM-egAT", // Humsafar Travels (Commercials)
  "1EoxZEP_HLDfHjl780xPF_rNrxpxn9KAY", // The Soul Store (Commercials)
  "1kB5RsHzRb4P-ZdbvC6tmo811gISv5dUU", // Kranti Chowk 1 (Cultural & Heritage)
  "1OrWoaxRaPqpVuE47IgUsE34hgNv9gSqZ", // Maharaja (Cultural & Heritage)
  "1V3M-6sGy6Ek3l00xyWcB5vW3fvmq4QEl", // Garba Edit (Events)
  "1patdMmjVTl872O0-p974yCgItJcSyqFi", // Pawar SkyOra 5 (Real Estate Edits)
  "13NQhC7CL3bXmx3erORElQDkWj2xF6kKy", // WetnJoy 1 (Wet'nJoy)
] as const;

function TileThumbnail({ video }: { video: VideoProject }) {
  const [src, setSrc] = useState(video.thumbnailUrl);

  return (
    <img
      src={src}
      alt={`${video.title} — ${video.category}`}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (src !== video.fallbackThumbnailUrl) {
          setSrc(video.fallbackThumbnailUrl);
        }
      }}
      className="h-full w-full object-cover grayscale-[30%] transition-transform duration-700 group-hover:scale-105 group-hover:grayscale-0"
    />
  );
}

export function AboutMotionTiles() {
  const { portfolio } = usePortfolioData();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [playingVideo, setPlayingVideo] = useState<VideoProject | null>(null);

  const tiles = useMemo(() => {
    const preferred = FEATURED_DRIVE_IDS.map((id) =>
      portfolio.projects.find((v) => v.id === id),
    ).filter((v): v is VideoProject => Boolean(v));
    const seen = new Set(preferred.map((v) => v.id));
    const extras = portfolio.projects.filter((v) => !seen.has(v.id));
    return [...preferred, ...extras].slice(0, 7);
  }, [portfolio.projects]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const rawIndex = useTransform(scrollYProgress, [0, 1], [0, Math.max(0, tiles.length - 1)]);

  useMotionValueEvent(rawIndex, "change", (latest) => {
    const rounded = Math.min(tiles.length - 1, Math.max(0, Math.round(latest)));
    if (rounded !== activeIndex) {
      setActiveIndex(rounded);
    }
  });

  const handleCardClick = (tile: VideoProject, idx: number) => {
    setActiveIndex(idx);
    setPlayingVideo(tile);
  };

  return (
    <div ref={containerRef} className="grain relative h-[260vh] w-full">
      {/* Sticky viewport frame */}
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-6 py-12 md:px-16 md:py-16">
        {/* Header Text & Real Project Selector */}
        <div className="mx-auto w-full max-w-4xl text-center md:text-left">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-4 md:justify-between">
            <p className="label-mono text-primary">Selected Works in Motion</p>
            <a
              href={DRIVE_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] tracking-[0.18em] text-white/60 uppercase transition-colors hover:text-white"
            >
              <span>Google Drive Archive</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
          <h3 className="display-xl text-2xl text-foreground md:text-4xl">
            Real edits from the archive, including:
          </h3>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-lg md:justify-start md:text-2xl">
            {tiles.map((tile, i) => {
              const isActive = i === activeIndex;
              const isLast = i === tiles.length - 1;
              return (
                <button
                  key={tile.id}
                  data-cursor="play"
                  onClick={() => {
                    setActiveIndex(i);
                    setPlayingVideo(tile);
                  }}
                  type="button"
                  className={`inline-block cursor-pointer transition-all duration-300 ${
                    isActive
                      ? "scale-105 font-bold text-foreground underline decoration-primary underline-offset-8"
                      : "font-normal text-muted-foreground/45 hover:text-muted-foreground"
                  }`}
                >
                  {tile.title}
                  {!isLast && <span className="ml-2 font-normal text-muted-foreground/30">,</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Isometric Stacked Deck Container */}
        <div className="relative mx-auto my-auto flex h-[340px] w-full max-w-5xl items-center justify-center md:h-[420px]">
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              perspective: "1400px",
              perspectiveOrigin: "50% 40%",
            }}
          >
            <div
              className="relative h-[220px] w-[320px] sm:h-[280px] sm:w-[440px] md:h-[320px] md:w-[520px]"
              style={{
                transformStyle: "preserve-3d",
                transform: "rotateX(22deg) rotateY(-18deg) rotateZ(8deg)",
              }}
            >
              {tiles.map((tile, i) => {
                const isActive = i === activeIndex;
                const offset = i - activeIndex;

                const xOffset = i * 65 - activeIndex * 35;
                const yOffset = -i * 12 + activeIndex * 10;
                const zOffset = -Math.abs(offset) * 70 + (isActive ? 90 : 0);
                const scale = isActive ? 1.08 : Math.max(0.82, 1 - Math.abs(offset) * 0.05);
                const opacity = isActive ? 1 : Math.max(0.35, 1 - Math.abs(offset) * 0.18);
                const zIndex = tiles.length - Math.abs(offset) + (isActive ? 20 : 0);

                return (
                  <motion.div
                    key={tile.id}
                    data-cursor="play"
                    onClick={() => handleCardClick(tile, i)}
                    animate={{
                      x: xOffset,
                      y: yOffset,
                      z: zOffset,
                      scale,
                      opacity,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 26,
                    }}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      zIndex,
                      transformStyle: "preserve-3d",
                    }}
                    className={`group cursor-pointer overflow-hidden rounded-xl border shadow-2xl transition-shadow duration-500 ${
                      isActive
                        ? "border-primary ring-2 ring-primary/40 shadow-primary/20"
                        : "border-white/15 hover:border-white/40"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-[280px] bg-black sm:w-[380px] md:w-[460px]">
                      <TileThumbnail video={tile} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                      {/* Play badge on active card */}
                      {isActive && (
                        <div className="pointer-events-none absolute inset-0 grid place-items-center">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/45 bg-black/55 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-black">
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          </span>
                        </div>
                      )}

                      {/* Card Content Overlay */}
                      <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <span className="label-mono inline-block border border-primary/30 bg-black/70 px-2 py-0.5 text-[0.58rem] text-primary">
                            {tile.category}
                          </span>
                          <h4 className="display-xl mt-1.5 truncate text-lg text-white md:text-xl">
                            {tile.title}
                          </h4>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-white/70">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scroll Progress Indicator Bar */}
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-4 border-t border-border/60 pt-4">
          <span className="font-mono text-[0.65rem] tracking-widest text-muted-foreground uppercase">
            Scroll or Click to Play
          </span>
          <div className="relative h-1 flex-1 overflow-hidden bg-border">
            <motion.div
              className="h-full bg-primary"
              style={{
                width: `${((activeIndex + 1) / tiles.length) * 100}%`,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>
          <span className="font-mono text-[0.65rem] font-bold tracking-widest text-primary">
            {String(activeIndex + 1).padStart(2, "0")} / {String(tiles.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Real Google Drive Fullscreen Video Modal */}
      <VideoModal video={playingVideo} onClose={() => setPlayingVideo(null)} />
    </div>
  );
}
