import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import {
  ArrowUpRight,
  ExternalLink,
  Film,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  DRIVE_PORTFOLIO_URL,
  VIDEO_CATEGORIES,
  VIDEO_PROJECTS,
  type VideoCategory,
  type VideoProject,
} from "@/data/videos";
import { KeyframeDiamond } from "@/components/site/EditingDecor";
import { prefersReducedMotion } from "@/lib/motion";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type FilterOption = "All Projects" | VideoCategory;

function VideoCard({
  video,
  index,
  onSelect,
}: {
  video: VideoProject;
  index: number;
  onSelect: (video: VideoProject) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const [imgSrc, setImgSrc] = useState(video.thumbnailUrl);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleError = () => {
    if (imgSrc !== video.fallbackThumbnailUrl) {
      setImgSrc(video.fallbackThumbnailUrl);
    } else {
      setFailed(true);
      setLoaded(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = -py * 8;
    const ry = px * 8;
    el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.style.transform = "";
      return;
    }
    animate(el, {
      rotateX: 0,
      rotateY: 0,
      translateZ: 0,
      duration: 550,
      ease: "outExpo",
    });
  };

  return (
    <article
      ref={cardRef}
      data-portfolio-card
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: "preserve-3d" }}
      className="group relative flex flex-col border border-white/12 bg-[#0c0c10] transition-colors duration-500 will-change-transform hover:border-white/40"
    >
      <button
        type="button"
        data-cursor="play"
        onClick={() => onSelect(video)}
        aria-label={`Play ${video.title} (${video.category})`}
        className="relative block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        {/* 16:9 Thumbnail Frame */}
        <div className="relative aspect-video w-full overflow-hidden bg-[#141418]">
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/[0.03] via-white/[0.09] to-white/[0.03]"
            />
          )}

          {!failed ? (
            <img
              src={imgSrc}
              alt={`${video.title} — ${video.category} video thumbnail`}
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={handleError}
              className={`h-full w-full object-cover grayscale contrast-[1.08] brightness-[0.88] transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:grayscale-0 group-hover:brightness-100 ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#121216] text-white/40">
              <Film className="h-7 w-7" />
              <span className="font-mono text-[0.6rem] tracking-[0.2em] uppercase">Preview</span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35 transition-opacity duration-500 group-hover:opacity-75"
          />

          {/* Top Metadata */}
          <div className="pointer-events-none absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[0.6rem] tracking-[0.22em] text-white/75">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="border border-white/20 bg-black/60 px-2.5 py-1 font-mono text-[0.55rem] tracking-[0.18em] text-white/85 uppercase backdrop-blur-sm">
              {video.category}
            </span>
          </div>

          {/* Center Play Button */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/35 bg-black/55 text-white shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-white group-hover:text-black">
              <Play className="ml-0.5 h-5 w-5 fill-current transition-transform duration-300 group-hover:scale-105" />
            </span>
          </div>

          {/* Bottom Sweep Accent */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-zinc-400 to-white transition-all duration-500 ease-out group-hover:w-full"
          />
        </div>

        {/* Card Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-sans text-base font-semibold tracking-tight text-white md:text-lg">
              {video.title}
            </h3>
            <p className="mt-0.5 font-mono text-[0.6rem] tracking-[0.18em] text-white/50 uppercase">
              {video.category}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[0.6rem] tracking-[0.2em] text-white/50 uppercase transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white">
            Watch →
          </span>
        </div>
      </button>
    </article>
  );
}

export function VideoModal({
  video,
  onClose,
}: {
  video: VideoProject | null;
  onClose: () => void;
}) {
  const [mediaReady, setMediaReady] = useState(false);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [isMutedAutoplay, setIsMutedAutoplay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const attemptAutoplay = useCallback(async () => {
    const el = videoRef.current;
    if (!el || !el.paused) return;
    try {
      el.muted = false;
      await el.play();
      setIsMutedAutoplay(false);
    } catch {
      try {
        el.muted = true;
        await el.play();
        setIsMutedAutoplay(true);
      } catch {
        // Native controls remain available if browser blocks autoplay
      }
    }
  }, []);

  useEffect(() => {
    setMediaReady(false);
    setUseIframeFallback(false);
    setIsMutedAutoplay(false);
    if (!video) return;
    const id = requestAnimationFrame(() => {
      void attemptAutoplay();
    });
    return () => cancelAnimationFrame(id);
  }, [video, attemptAutoplay]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const handleUnmute = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = false;
    setIsMutedAutoplay(false);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Native fullscreen control remains available
    }
  }, []);

  return (
    <Dialog open={Boolean(video)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] max-w-5xl gap-0 overflow-hidden rounded-none border border-white/20 bg-[#0a0a0e] p-0 text-white shadow-[0_32px_90px_rgba(0,0,0,0.9)] sm:rounded-none [&>button:last-child]:hidden">
        {video && (
          <div ref={playerContainerRef} className="flex flex-col bg-[#0a0a0e]">
            {/* Modal Header Toolbar */}
            <div className="flex items-center justify-between gap-4 border-b border-white/12 px-4 py-3.5 md:px-6">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <KeyframeDiamond className="border-white/80 bg-white/30" />
                  <DialogDescription className="font-mono text-[0.6rem] tracking-[0.22em] text-white/60 uppercase">
                    {video.category}
                  </DialogDescription>
                </div>
                <DialogTitle className="mt-1 truncate font-sans text-base font-semibold tracking-tight text-white md:text-lg">
                  {video.title}
                </DialogTitle>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!useIframeFallback && isMutedAutoplay && (
                  <button
                    type="button"
                    onClick={handleUnmute}
                    aria-label="Unmute video audio"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/30 bg-white px-3 font-mono text-[0.6rem] tracking-[0.16em] text-black uppercase transition-colors hover:bg-white/90"
                  >
                    <VolumeX className="h-3.5 w-3.5" />
                    <span>Unmute</span>
                  </button>
                )}

                {!useIframeFallback && !isMutedAutoplay && mediaReady && (
                  <span className="hidden h-9 items-center gap-1.5 border border-white/10 bg-white/[0.03] px-3 font-mono text-[0.58rem] tracking-[0.16em] text-white/55 uppercase sm:inline-flex">
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Audio On</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 bg-white/[0.04] px-3 font-mono text-[0.6rem] tracking-[0.16em] text-white/80 uppercase transition-colors hover:border-white/40 hover:bg-white hover:text-black"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">{isFullscreen ? "Exit" : "Fullscreen"}</span>
                </button>

                <a
                  href={video.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 border border-white/15 bg-white/[0.04] px-3 font-mono text-[0.6rem] tracking-[0.16em] text-white/80 uppercase transition-colors hover:border-white/40 hover:bg-white hover:text-black"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Drive</span>
                </a>

                <DialogClose asChild>
                  <button
                    type="button"
                    aria-label="Close video player"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 bg-white/[0.04] text-white/80 transition-colors hover:border-white hover:bg-white hover:text-black"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </DialogClose>
              </div>
            </div>

            {/* 16:9 Player Frame */}
            <div className="relative aspect-video w-full flex-1 bg-black">
              {!mediaReady && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#08080a]/90">
                  <Loader2 className="h-8 w-8 animate-spin text-white/80" />
                  <p className="font-mono text-[0.65rem] tracking-[0.22em] text-white/60 uppercase">
                    Starting playback...
                  </p>
                </div>
              )}

              {!useIframeFallback ? (
                <video
                  ref={videoRef}
                  key={video.id}
                  src={video.streamUrl}
                  poster={video.thumbnailUrl}
                  autoPlay
                  controls
                  playsInline
                  preload="auto"
                  onLoadedData={() => {
                    setMediaReady(true);
                    void attemptAutoplay();
                  }}
                  onCanPlay={() => {
                    setMediaReady(true);
                    void attemptAutoplay();
                  }}
                  onPlaying={() => setMediaReady(true)}
                  onError={() => {
                    setMediaReady(false);
                    setUseIframeFallback(true);
                  }}
                  className="block h-full w-full bg-black object-contain"
                />
              ) : (
                <iframe
                  key={`${video.id}-iframe`}
                  src={`${video.previewUrl}?autoplay=1`}
                  title={video.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  onLoad={() => setMediaReady(true)}
                  className="block h-full w-full border-0"
                />
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function VideoPortfolio() {
  const [activeCategory, setActiveCategory] = useState<FilterOption>("All Projects");
  const [selectedVideo, setSelectedVideo] = useState<VideoProject | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterOption, number> = {
      "All Projects": VIDEO_PROJECTS.length,
      Commercials: 0,
      "Cultural & Heritage": 0,
      Events: 0,
      "Real Estate Edits": 0,
      "Wet'nJoy": 0,
    };
    for (const project of VIDEO_PROJECTS) {
      counts[project.category] += 1;
    }
    return counts;
  }, []);

  const filteredVideos = useMemo(() => {
    if (activeCategory === "All Projects") return VIDEO_PROJECTS;
    return VIDEO_PROJECTS.filter((v) => v.category === activeCategory);
  }, [activeCategory]);

  // Anime.js staggered category transition whenever activeCategory changes
  useEffect(() => {
    if (!gridRef.current || prefersReducedMotion()) return;
    const cards = gridRef.current.querySelectorAll("[data-portfolio-card]");
    if (cards.length === 0) return;

    animate(cards, {
      opacity: [0, 1],
      translateY: [22, 0],
      scale: [0.97, 1],
      duration: 600,
      delay: stagger(40),
      ease: "outExpo",
    });
  }, [activeCategory]);

  return (
    <section
      id="work"
      className="relative z-10 overflow-hidden border-y border-white/10 bg-[#07070a]/90 py-24 text-white backdrop-blur-[2px] md:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.055),transparent_62%)]"
      />

      <div className="relative mx-auto max-w-[1400px] px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <KeyframeDiamond className="border-white/80 bg-white/30" />
              <p className="font-mono text-[0.68rem] tracking-[0.24em] text-white/55 uppercase">
                Portfolio
              </p>
            </div>
            <h2 className="display-xl silver-text text-[clamp(2.8rem,8vw,6.5rem)]">
              Selected Works
            </h2>
            <p className="editorial mt-5 max-w-xl text-xl text-white/70 md:text-2xl">
              Turning raw footage into powerful visual experiences.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <span className="font-mono text-[0.62rem] tracking-[0.22em] text-white/45 uppercase">
              {VIDEO_PROJECTS.length} Films // Google Drive Archive
            </span>
            <a
              href={DRIVE_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full border border-white/25 bg-gradient-to-br from-white to-zinc-300 px-7 py-4 font-mono text-[0.68rem] tracking-[0.22em] text-[#060608] uppercase transition-all duration-300 hover:from-transparent hover:to-transparent hover:text-white"
            >
              <span>View Full Portfolio</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-12 flex flex-nowrap items-center gap-2.5 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {VIDEO_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2.5 border px-4 py-2.5 font-mono text-[0.65rem] tracking-[0.18em] uppercase transition-all duration-300 ${
                  active
                    ? "border-white bg-white text-[#060608]"
                    : "border-white/15 bg-white/[0.03] text-white/70 hover:border-white/40 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[0.58rem] ${active ? "text-[#060608]/65" : "text-white/40"}`}
                >
                  {String(categoryCounts[category]).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        {/* 16:9 Responsive 3D Tilt Video Grid */}
        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {filteredVideos.map((video, idx) => (
            <VideoCard key={video.id} video={video} index={idx} onSelect={setSelectedVideo} />
          ))}
        </div>

        {/* Bottom Archive Bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="font-mono text-[0.64rem] tracking-[0.2em] text-white/50 uppercase">
            Showing {filteredVideos.length} of {VIDEO_PROJECTS.length} works in{" "}
            <span className="text-white">{activeCategory}</span>
          </p>
          <a
            href={DRIVE_PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.2em] text-white/80 underline decoration-white/30 underline-offset-4 uppercase transition-colors hover:text-white hover:decoration-white"
          >
            <span>View Full Portfolio</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Fullscreen-Capable Modal Player */}
      <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </section>
  );
}
