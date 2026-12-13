import { Award, Briefcase } from "lucide-react";
import { usePortfolioContent } from "../hooks/usePortfolioContent";
import { MotionCharacterScene } from "./CharacterScene";

export function ExperienceSection() {
  const { experienceTimeline } = usePortfolioContent();
  const iconMap = {
    experience: Briefcase,
    recognition: Award,
  };

  return (
    <section id="experience" className="section-shell">
      <div className="mb-12 max-w-2xl space-y-3">
        <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-purple-300">
          Practical Experience &amp; Recognition
        </span>
        <h2 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
          Experience &amp; <span className="text-gradient">Creative Workflow</span>
        </h2>
        <p className="text-sm sm:text-base text-slate-300">
          Hands-on freelance delivery, independent AI-assisted media production, and client-ready
          graphic &amp; interface builds.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
        {/* Left: 3D Arm Stretching Character in Futuristic Studio */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <MotionCharacterScene mode="stretch" />
        </div>

        {/* Right: Clean Executive Experience Cards */}
        <div className="lg:col-span-7 relative space-y-6 before:absolute before:left-5 before:top-4 before:bottom-4 before:w-[2px] before:bg-gradient-to-b before:from-purple-500 before:via-cyan-400 before:to-transparent">
          {experienceTimeline.map((entry) => {
            const Icon = iconMap[entry.type];
            return (
              <div key={entry.id} className="relative pl-14">
                <span className="absolute left-5 top-6 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-purple-400/50 bg-[#120d24] text-purple-300 shadow-[0_0_24px_rgba(196,129,255,0.45)]">
                  <Icon className="h-4 w-4" />
                </span>

                <div className="glass-panel glass-panel-hover rounded-3xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
                      {entry.period}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-purple-300/80">
                      {entry.type === "experience" ? "Experience" : "Recognition"}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-white sm:text-xl">
                    {entry.role}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-purple-300">
                    {entry.organization}
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-slate-300/90">{entry.summary}</p>

                  <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs sm:text-sm text-slate-300">
                    {entry.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
