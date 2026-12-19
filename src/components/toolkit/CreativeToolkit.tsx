import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, stagger } from "animejs";
import { CREATIVE_TOOLKIT, type ToolkitSoftware } from "@/data/toolkit";
import { KeyframeDiamond } from "@/components/site/EditingDecor";
import { prefersReducedMotion } from "@/lib/motion";
import { CreativeToolkitCanvas } from "./CreativeToolkitCanvas";

function BrandBadge({ tool, size = "md" }: { tool: ToolkitSoftware; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "h-12 w-12 rounded-xl" : "h-16 w-16 rounded-2xl";
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border shadow-[0_14px_34px_-12px_rgba(0,0,0,0.85)] ${dim}`}
      style={{
        backgroundColor: tool.brandBg,
        borderColor: tool.brandAccent,
        boxShadow: `0 12px 32px -14px ${tool.brandAccent}66`,
      }}
    >
      {tool.id === "cc" ? (
        <svg viewBox="0 0 36 36" aria-hidden="true" className="h-7 w-7" fill="none">
          <path
            d="M8 12h11l8 6-8 6H8m0-12 11 6-11 6"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <span
          className="font-sans text-xl font-bold tracking-tight"
          style={{ color: tool.brandAccent }}
        >
          {tool.shortCode}
        </span>
      )}
    </div>
  );
}

export function CreativeToolkit() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const [hoveredId, setHoveredId] = useState<ToolkitSoftware["id"] | null>(null);
  const [selectedId, setSelectedId] = useState<ToolkitSoftware["id"] | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeId = hoveredId ?? selectedId;

  const activeTool = useMemo(
    () => CREATIVE_TOOLKIT.find((t) => t.id === activeId) ?? null,
    [activeId],
  );

  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
  }, []);

  // Anime.js staggered entrance when section enters viewport
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;

        const headingNodes = section.querySelectorAll("[data-toolkit-reveal]");
        const cards = section.querySelectorAll("[data-toolkit-card]");

        if (headingNodes.length > 0) {
          animate(headingNodes, {
            opacity: [0, 1],
            translateY: [26, 0],
            duration: 850,
            delay: stagger(80),
            ease: "outExpo",
          });
        }

        if (cards.length > 0) {
          animate(cards, {
            opacity: [0, 1],
            scale: [0.88, 1],
            translateY: [24, 0],
            duration: 850,
            delay: stagger(95, { start: 180 }),
            ease: "outExpo",
          });
        }

        io.disconnect();
      },
      { threshold: 0.14 },
    );

    io.observe(section);
    return () => io.disconnect();
  }, []);

  // Anime.js card focus/dimming + spotlight text animation
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const container = cardsContainerRef.current;
    if (container) {
      const cardEls = Array.from(container.querySelectorAll<HTMLElement>("[data-toolkit-card]"));
      cardEls.forEach((el) => {
        const id = el.dataset["toolId"];
        const isActive = activeId !== null && id === activeId;
        const isDimmed = activeId !== null && id !== activeId;

        animate(el, {
          scale: isActive ? 1.025 : isDimmed ? 0.985 : 1,
          opacity: isDimmed ? 0.56 : 1,
          duration: 380,
          ease: "outCubic",
        });
      });
    }

    if (spotlightRef.current && activeTool) {
      animate(spotlightRef.current, {
        opacity: [0.35, 1],
        translateY: [6, 0],
        duration: 360,
        ease: "outExpo",
      });
    }
  }, [activeId, activeTool]);

  const handleSelect = useCallback((id: ToolkitSoftware["id"]) => {
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  const handleUnsupported = useCallback(() => {
    setWebglSupported(false);
  }, []);

  const showInteractive3D = webglSupported && !reducedMotion;

  return (
    <section
      ref={sectionRef}
      id="stack"
      className="grain relative z-10 overflow-hidden border-t border-white/10 bg-[#060608]/95 py-24 text-white md:py-32"
    >
      {/* Subtle chrome radial ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.045),transparent_65%)]"
      />

      <div className="relative mx-auto max-w-[1400px] px-6 md:px-12">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div data-toolkit-reveal className="mb-6 flex items-center gap-3">
              <KeyframeDiamond className="border-white/80 bg-white/30" />
              <p className="label-mono text-white/60">Tools of the trade</p>
            </div>
            <h2
              data-toolkit-reveal
              className="display-xl silver-text max-w-3xl text-[clamp(2.8rem,7.5vw,5.8rem)]"
            >
              Creative Toolkit
            </h2>
            <p
              data-toolkit-reveal
              className="editorial mt-5 max-w-xl text-xl text-white/70 md:text-2xl"
            >
              Powerful tools. Creative vision. Cinematic results.
            </p>
          </div>

          <div
            data-toolkit-reveal
            className="flex items-center gap-3 border border-white/12 bg-white/[0.03] px-4 py-2.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-white/80" />
            <span className="font-mono text-[0.62rem] tracking-[0.2em] text-white/70 uppercase">
              {showInteractive3D ? "Interactive 3D Orbit — Hover or Tap" : "Verified Studio Stack"}
            </span>
          </div>
        </div>

        {/* Interactive 3D Orbital Stage OR Accessible Static Fallback */}
        {showInteractive3D ? (
          <div className="relative mt-12 overflow-hidden border border-white/12 bg-gradient-to-b from-[#0b0b10] via-[#07070a] to-[#050507]">
            <CreativeToolkitCanvas
              activeId={activeId}
              onHover={setHoveredId}
              onSelect={handleSelect}
              onUnsupported={handleUnsupported}
            />

            {/* Live Software Name & Specialization Overlay */}
            <div className="flex flex-col gap-3 border-t border-white/10 bg-[#08080c]/90 px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between md:px-8">
              <div ref={spotlightRef} className="flex items-center gap-4">
                {activeTool ? (
                  <>
                    <BrandBadge tool={activeTool} size="sm" />
                    <div>
                      <p className="font-sans text-base font-semibold text-white md:text-lg">
                        {activeTool.name}
                      </p>
                      <p
                        className="font-mono text-[0.64rem] tracking-[0.2em] uppercase"
                        style={{ color: activeTool.brandAccent }}
                      >
                        {activeTool.specialization}
                      </p>
                    </div>
                  </>
                ) : (
                  <div>
                    <p className="font-sans text-sm font-medium text-white/90 md:text-base">
                      Primary Core: Adobe After Effects &amp; Adobe Premiere Pro
                    </p>
                    <p className="font-mono text-[0.6rem] tracking-[0.2em] text-white/50 uppercase">
                      Orbiting: CapCut — Hover or select any logo to inspect
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {CREATIVE_TOOLKIT.map((tool) => {
                  const active = activeId === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(tool.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => handleSelect(tool.id)}
                      aria-pressed={selectedId === tool.id}
                      className={`cursor-pointer border px-3 py-1.5 font-mono text-[0.6rem] tracking-[0.18em] uppercase transition-colors ${
                        active
                          ? "border-white bg-white text-[#060608]"
                          : "border-white/15 bg-white/[0.03] text-white/75 hover:border-white/40 hover:text-white"
                      }`}
                    >
                      {tool.shortCode} · {tool.tier === "primary" ? "Core" : "Orbit"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Static Fallback Banner for Reduced Motion / No WebGL */
          <div className="mt-10 border border-white/12 bg-[#0b0b10] p-6">
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
              {CREATIVE_TOOLKIT.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelect(tool.id)}
                  className="flex cursor-pointer items-center gap-3.5 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3 text-left transition-colors hover:border-white/40"
                >
                  <BrandBadge tool={tool} size="sm" />
                  <div>
                    <p className="font-sans text-sm font-semibold text-white">{tool.name}</p>
                    <p
                      className="font-mono text-[0.58rem] tracking-[0.16em] uppercase"
                      style={{ color: tool.brandAccent }}
                    >
                      {tool.specialization}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Synced Editorial Software Cards */}
        <div
          ref={cardsContainerRef}
          className="mt-8 grid gap-px border border-white/12 bg-white/12 md:grid-cols-3"
        >
          {CREATIVE_TOOLKIT.map((tool, i) => {
            const isActive = activeId === tool.id;
            return (
              <article
                key={tool.id}
                data-toolkit-card
                data-tool-id={tool.id}
                onMouseEnter={() => setHoveredId(tool.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleSelect(tool.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(tool.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={selectedId === tool.id}
                className={`group relative cursor-pointer bg-[#09090d] p-7 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:p-9 ${
                  isActive ? "bg-[#111118]" : "hover:bg-[#0e0e14]"
                }`}
              >
                {/* Top brand-colored accent hairline */}
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 h-[2px] w-full transition-opacity duration-300"
                  style={{
                    backgroundColor: tool.brandAccent,
                    opacity: isActive ? 1 : 0.28,
                  }}
                />

                <div className="flex items-start justify-between gap-4">
                  <BrandBadge tool={tool} />
                  <div className="text-right">
                    <span className="block font-mono text-[0.6rem] tracking-widest text-white/45">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-1 inline-block border border-white/15 px-2 py-0.5 font-mono text-[0.52rem] tracking-[0.18em] text-white/60 uppercase">
                      {tool.tier === "primary" ? "Primary" : "Orbital"}
                    </span>
                  </div>
                </div>

                <h3 className="display-xl mt-8 text-[clamp(1.7rem,3vw,2.35rem)] text-white">
                  {tool.name}
                </h3>
                <p
                  className="mt-2 font-mono text-[0.68rem] tracking-[0.16em] uppercase"
                  style={{ color: tool.brandAccent }}
                >
                  {tool.specialization}
                </p>

                <ul className="mt-7 space-y-2.5">
                  {tool.uses.map((u) => (
                    <li key={u} className="flex items-center gap-3 text-sm text-white/70">
                      <span
                        className="h-[1px] w-4 transition-all duration-300 group-hover:w-6"
                        style={{ backgroundColor: tool.brandAccent }}
                      />
                      {u}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex gap-[3px]">
                  {Array.from({ length: 22 }).map((_, k) => (
                    <span
                      key={k}
                      className="h-3.5 w-full transition-colors duration-300"
                      style={{
                        backgroundColor:
                          k % 4 === 0
                            ? isActive
                              ? tool.brandAccent
                              : `${tool.brandAccent}66`
                            : "rgba(255,255,255,0.06)",
                      }}
                    />
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
