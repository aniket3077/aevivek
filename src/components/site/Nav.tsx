import { useState } from "react";

const LINKS = [
  { label: "Showreel", sub: "2026 Cut", href: "#showreel" },
  { label: "Work", sub: "Selected", href: "#work" },
  { label: "About", sub: "Filmmaker", href: "#about" },
  { label: "Process", sub: "Workflow", href: "#process" },
  { label: "Studio", sub: "Connect", href: "#contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-4 md:px-10">
        <a
          href="#top"
          className="flex items-center gap-3 rounded-2xl border border-white/12 bg-[#0c0c10]/80 px-4 py-2.5 backdrop-blur-xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[26%] bg-gradient-to-br from-white to-zinc-400">
            <span className="font-display text-lg leading-none text-[#060608]">V</span>
          </span>
          <span className="display-xl text-xl tracking-wide text-white">AE.Vivek.</span>
        </a>

        <nav className="hidden items-center gap-7 rounded-2xl border border-white/12 bg-[#0c0c10]/80 px-7 py-2.5 backdrop-blur-xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)] md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="group relative block py-1 text-center">
              <span className="label-mono block text-[0.66rem] font-semibold text-white/80 transition-colors group-hover:text-white">
                {l.label}
              </span>
              <span className="label-mono block text-[0.5rem] text-white/40">{l.sub}</span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-gradient-to-r from-white to-zinc-400 transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-12 w-12 flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-[#0c0c10]/85 backdrop-blur-xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)] md:hidden"
        >
          <span
            className={`h-[2px] w-5 bg-white transition-transform ${open ? "translate-y-[3px] rotate-45" : ""}`}
          />
          <span
            className={`h-[2px] w-5 bg-white transition-transform ${open ? "-translate-y-[4px] -rotate-45" : ""}`}
          />
        </button>
      </div>

      {open && (
        <nav className="animate-fade-in mx-4 rounded-2xl border border-white/12 bg-[#0c0c10]/95 px-6 pb-4 backdrop-blur-xl shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)] md:hidden">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="display-xl block border-b border-white/10 py-4 text-3xl text-white last:border-0"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
