import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { MagneticButton } from "./MagneticButton";
import { KeyframeDiamond } from "./EditingDecor";
import { ContactOrb } from "@/components/three/ContactOrb";
import { animateStaggerReveal } from "@/lib/motion";
import { DRIVE_PORTFOLIO_URL } from "@/data/videos";
import { sendContactEmail, type ContactFormData } from "@/lib/resend";

const FIELD =
  "w-full border-b border-white/15 bg-transparent py-3 text-sm text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors";

const CONTACT_EMAIL = "ig@aevivekk.in";

function buildMailtoHref(data: ContactFormData, toEmail = CONTACT_EMAIL): string {
  const subject = encodeURIComponent(`Project Inquiry: ${data.projectType} (${data.name})`);
  const body = encodeURIComponent(
    [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Mobile No: ${data.phone || "N/A"}`,
      `Project Type: ${data.projectType}`,
      `Budget: ${data.budget}`,
      "",
      "Project Details:",
      data.details,
    ].join("\n"),
  );
  return `mailto:${toEmail}?subject=${subject}&body=${body}`;
}

export function Contact() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          animateStaggerReveal(el.querySelectorAll("[data-contact-line]"), {
            staggerMs: 90,
            duration: 900,
          });
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setSent(false);
    setErrorMsg(null);
    setFallbackMailto(null);

    const formData = new FormData(e.currentTarget);
    const data: ContactFormData = {
      name: (formData.get("name") as string).trim(),
      email: (formData.get("email") as string).trim(),
      phone: (formData.get("phone") as string | null)?.trim() || "",
      projectType: formData.get("projectType") as string,
      budget: formData.get("budget") as string,
      details: (formData.get("details") as string).trim(),
    };

    try {
      const res = await sendContactEmail({ data });
      if (res.success) {
        setSent(true);
        e.currentTarget.reset();
      } else {
        setErrorMsg(res.error || "Failed to send message. Please email directly below.");
        setFallbackMailto(buildMailtoHref(data, res.toEmail || CONTACT_EMAIL));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Direct delivery failed. You can send your inquiry via your email app below.");
      setFallbackMailto(buildMailtoHref(data));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="grain relative z-10 border-t border-white/10 bg-[#060608]/95 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="mb-4 flex items-center gap-3">
          <KeyframeDiamond className="border-white/80 bg-white/30" />
          <p className="label-mono text-white/60">Contact</p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
          <h2
            ref={headingRef}
            className="display-xl max-w-5xl text-[clamp(2.8rem,8.8vw,7.4rem)] text-white"
          >
            <span data-contact-line className="block">
              Let&apos;s Create
            </span>
            <span data-contact-line className="silver-text block">
              Something
            </span>
          </h2>

          <div className="hidden justify-center lg:flex">
            <ContactOrb />
          </div>
        </div>

        <div className="mt-12 grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <p className="editorial max-w-md text-xl text-white/70 md:text-2xl">
              Available for nature film editing, wildlife reels, landscape edits, documentaries, and
              creative collaborations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton href="#contact-form" className="rounded-full">
                Start a Project
              </MagneticButton>
              <MagneticButton
                href={`mailto:${CONTACT_EMAIL}`}
                variant="outline"
                className="rounded-full"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{CONTACT_EMAIL}</span>
              </MagneticButton>
              <MagneticButton
                href="https://www.instagram.com/ae.vivekk"
                variant="outline"
                external
                className="rounded-full"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
              <MagneticButton
                href={DRIVE_PORTFOLIO_URL}
                variant="outline"
                external
                className="rounded-full"
              >
                <span>Drive Archive</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>

            <div className="mt-12 flex gap-[3px]">
              {Array.from({ length: 40 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-6 w-full origin-bottom ${
                    i % 5 === 0 ? "bg-white/60" : "bg-white/10"
                  }`}
                  style={{ height: `${8 + ((i * 11) % 22)}px` }}
                />
              ))}
            </div>
          </div>

          <form
            id="contact-form"
            className="grid gap-6 border border-white/10 bg-[#0c0c10]/80 p-6 backdrop-blur-md sm:grid-cols-2 md:p-8"
            onSubmit={handleSubmit}
          >
            <label className="block">
              <span className="label-mono text-white/60">Name</span>
              <input required name="name" className={FIELD} placeholder="Your name" />
            </label>
            <label className="block">
              <span className="label-mono text-white/60">Email</span>
              <input
                required
                type="email"
                name="email"
                className={FIELD}
                placeholder="you@email.com"
              />
            </label>
            <label className="block">
              <span className="label-mono text-white/60">Mobile No</span>
              <input type="tel" name="phone" className={FIELD} placeholder="+1 (555) 000-0000" />
            </label>
            <label className="block">
              <span className="label-mono text-white/60">Project Type</span>
              <select
                name="projectType"
                defaultValue=""
                className={`${FIELD} bg-[#0c0c10]`}
                required
              >
                <option value="" disabled>
                  Select
                </option>
                <option>Nature Reels / Short-Form</option>
                <option>Wildlife Film</option>
                <option>Landscape Edit</option>
                <option>Nature Documentary</option>
                <option>Social Media Content</option>
              </select>
            </label>
            <label className="block">
              <span className="label-mono text-white/60">Budget</span>
              <select name="budget" defaultValue="" className={`${FIELD} bg-[#0c0c10]`} required>
                <option value="" disabled>
                  Select
                </option>
                <option>Under $250</option>
                <option>$250 – $750</option>
                <option>$750 – $2000</option>
                <option>$2000+</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="label-mono text-white/60">Project Details</span>
              <textarea
                required
                name="details"
                rows={4}
                className={`${FIELD} resize-none`}
                placeholder="Footage length, deadline, style references…"
              />
            </label>

            <div className="flex flex-col gap-3 sm:col-span-2">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="cursor-pointer rounded-full bg-gradient-to-br from-white to-zinc-300 px-8 py-4 font-mono text-[0.7rem] tracking-[0.22em] text-[#060608] uppercase transition-all duration-300 hover:from-white hover:to-white disabled:opacity-50"
                >
                  {loading ? "Sending…" : "Send Inquiry"}
                </button>
                {sent && (
                  <p className="animate-fade-in label-mono text-white">
                    Inquiry sent — I&apos;ll reply shortly.
                  </p>
                )}
              </div>

              {errorMsg && (
                <div className="animate-fade-in flex flex-wrap items-center justify-between gap-3 border border-red-400/25 bg-red-950/20 px-4 py-3">
                  <p className="font-mono text-[0.65rem] tracking-[0.12em] text-red-300">
                    {errorMsg}
                  </p>
                  {fallbackMailto && (
                    <a
                      href={fallbackMailto}
                      className="inline-flex shrink-0 items-center gap-1.5 border border-white/25 bg-white px-3.5 py-2 font-mono text-[0.6rem] tracking-[0.16em] text-[#060608] uppercase transition-colors hover:bg-zinc-200"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Send via Email App</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      <footer className="mx-auto mt-24 max-w-[1400px] border-t border-white/10 px-6 pt-8 md:px-12">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <span className="display-xl text-3xl text-white">
            AE.<span className="silver-text">VIVEK</span>
          </span>
          <p className="label-mono text-white/50">Nature Videographer | Video Editor — © 2026</p>
        </div>
      </footer>
    </section>
  );
}
