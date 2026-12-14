import { ArrowUpRight, FileText, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { OWNER } from "../data/portfolioData";

export function ContactSection() {
  return (
    <section id="contact" className="section-shell pb-16">
      <div className="glass-panel relative overflow-hidden rounded-[28px] sm:rounded-[36px] border border-purple-400/25 p-5 sm:p-10 lg:p-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Call to Action */}
          <div className="lg:col-span-7 space-y-5">
            <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-purple-300">
              Let&apos;s Connect
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              Have a creative idea? <span className="text-gradient">Let&apos;s build it.</span>
            </h2>
            <p className="max-w-xl text-sm sm:text-base text-slate-300">
              Open to creative design roles, AI prompt associate internships/projects, brand
              identity kits, motion reels, and UI/UX concept builds.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={OWNER.cvPdf}
                target="_blank"
                rel="noreferrer"
                title="Kamlesh Professional CV"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-purple-400/35 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-purple-500/20"
              >
                <FileText className="h-4 w-4 text-purple-300" /> Kamlesh Professional CV
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={OWNER.resumePdf}
                target="_blank"
                rel="noreferrer"
                title="Kamlesh Resume"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
              >
                Kamlesh Resume <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right Direct Details */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] uppercase tracking-widest text-slate-400">
                    Email
                  </span>
                  <span className="block truncate text-sm font-semibold text-white">
                    {OWNER.email}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <Phone className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] uppercase tracking-widest text-slate-400">
                    Phone
                  </span>
                  <span className="block text-sm font-semibold text-white">{OWNER.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] uppercase tracking-widest text-slate-400">
                    Location
                  </span>
                  <span className="block text-sm font-semibold text-white">{OWNER.location}</span>
                </div>
              </div>
            </div>

            {OWNER.socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {OWNER.socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-slate-200 hover:border-purple-400/50"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Explicit Portfolio Growth Note requested by Kamlesh */}
        <div className="relative z-10 mt-8 rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p className="text-xs sm:text-sm leading-relaxed text-amber-100/90">
              {OWNER.portfolioNote}
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-slate-400 sm:flex-row sm:text-left">
        <div className="flex items-center gap-2.5">
          <img
            src={OWNER.logo}
            alt={`${OWNER.brandName} Logo`}
            className="h-7 w-7 object-contain drop-shadow-[0_2px_8px_rgba(245,158,11,0.35)]"
          />
          <span>
            © <strong className="text-white">{OWNER.brandName}</strong> · {OWNER.name}. Crafted
            with interactive 3D &amp; motion.
          </span>
        </div>
        <span>Focused on clean visuals, practical AI workflows, and reliable execution.</span>
      </footer>
    </section>
  );
}
