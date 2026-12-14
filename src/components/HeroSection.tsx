import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Bot, FileText, MapPin, Sparkles } from "lucide-react";
import { OWNER } from "../data/portfolioData";
import { SeatedDeskScene } from "./CharacterScene";

interface HeroSectionProps {
  onCharacterLoaded: () => void;
  onCharacterProgress: (pct: number) => void;
  onOpenAvatar: () => void;
}

export function HeroSection({
  onCharacterLoaded,
  onCharacterProgress,
  onOpenAvatar,
}: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % OWNER.heroRoles.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="hero"
      className="relative z-10 flex min-h-[100dvh] items-center pt-20 pb-10 sm:pt-24"
    >
      <div className="mx-auto grid w-full max-w-[min(2100px,94vw)] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-12">
        {/* Left Identity Column */}
        <div className="order-2 flex flex-col items-start gap-5 lg:order-1 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{OWNER.brandName} · Hello! I&apos;m</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-6xl xl:text-7xl leading-[0.98]">
              {OWNER.firstName.toUpperCase()}
              <span className="block text-gradient">{OWNER.lastName.toUpperCase()}</span>
            </h1>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">
                A
              </span>
              <span className="inline-flex items-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 font-grotesk text-base font-semibold text-cyan-300 sm:text-lg">
                {OWNER.heroRoles[roleIndex]}
              </span>
            </div>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300/90 sm:text-base">
            {OWNER.tagline}
          </p>

          {/* Distinct Futuristic AI Avatar Trigger right above Explore Flagship Work */}
          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenAvatar}
              className="keep-white group relative inline-flex min-h-[44px] items-center gap-2.5 overflow-hidden rounded-full border border-cyan-400/50 bg-[#0b1229]/85 px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(34,211,238,0.28)] backdrop-blur-md transition hover:scale-[1.02] hover:border-cyan-300 hover:shadow-[0_0_38px_rgba(34,211,238,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500/35 to-violet-500/35 ring-1 ring-cyan-400/50">
                <Bot className="h-3.5 w-3.5 text-cyan-300 transition-transform duration-300 group-hover:scale-110" />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-cyan-300" />
              </span>
              <span>Talk to AI Avatar</span>
              <span className="rounded-full border border-cyan-400/30 bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
                3D Avatar
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <a
              href="#temosound"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector("#temosound")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="keep-white inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_32px_rgba(124,58,237,0.4)] transition hover:scale-[1.02] hover:brightness-110"
            >
              Explore Flagship Work <ArrowUpRight className="h-4 w-4" />
            </a>

            <a
              href={OWNER.cvPdf}
              target="_blank"
              rel="noreferrer"
              title="Kamlesh Professional CV"
              className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 backdrop-blur-md transition hover:border-purple-400/60 hover:bg-purple-500/15 hover:text-white"
            >
              <FileText className="h-4 w-4 text-purple-300" />
              Download CV
            </a>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-purple-400" />
              {OWNER.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Available for Creative &amp; AI Roles
            </span>
          </div>
        </div>

        {/* Right 3D Seated Desk Character */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <SeatedDeskScene onLoaded={onCharacterLoaded} onProgress={onCharacterProgress} />
        </div>
      </div>

      {/* Scroll Down Cue */}
      <a
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" });
        }}
        className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-slate-400 transition hover:text-purple-300"
      >
        <span>Scroll to Meet Me</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce text-purple-400" />
      </a>
    </section>
  );
}
