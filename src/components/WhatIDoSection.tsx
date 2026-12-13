import { useState } from "react";
import { ChevronDown, Cpu, Layers, Palette, Video } from "lucide-react";
import { OWNER, WHAT_I_DO } from "../data/portfolioData";
import { MotionCharacterScene } from "./CharacterScene";
import { Tilt3DCard } from "./Tilt3DCard";

const ICONS = [Cpu, Palette, Video, Layers];

export function WhatIDoSection() {
  const [activeId, setActiveId] = useState<string>(WHAT_I_DO[0].id);

  return (
    <section id="about" className="section-shell space-y-16">
      {/* Row 1: Scroll Intro Greeting + 3D Waving Character Side-by-Side */}
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-purple-300">
              About Me · {OWNER.brandName}
            </span>
            <h2 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              Hello! I&apos;m <span className="text-gradient">{OWNER.name}</span>
            </h2>
            <p className="font-grotesk text-sm sm:text-base font-semibold text-cyan-300">
              {OWNER.role}
            </p>
          </div>

          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={OWNER.portrait}
                alt={OWNER.name}
                loading="lazy"
                decoding="async"
                className="h-16 w-16 rounded-2xl object-cover border border-purple-400/30 shadow-md sm:h-20 sm:w-20"
              />
              <div>
                <h3 className="font-display text-lg font-bold text-white">{OWNER.name}</h3>
                <p className="text-xs font-medium text-purple-300">
                  Brand Identity · Motion Media · UI/UX Mockups
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Precision AI Direction · Brand Systems · Concept Architecture
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">{OWNER.profileBio}</p>

            {/* Work & Skills Stats Only */}
            <div className="grid grid-cols-3 gap-2.5 border-t border-white/10 pt-4 text-center">
              <div className="rounded-2xl bg-white/[0.03] px-2 py-3">
                <span className="block font-display text-lg font-bold text-white sm:text-xl">
                  1+
                </span>
                <span className="text-[11px] text-slate-400">Flagship Build</span>
              </div>
              <div className="rounded-2xl bg-white/[0.03] px-2 py-3">
                <span className="block font-display text-lg font-bold text-purple-300 sm:text-xl">
                  4
                </span>
                <span className="text-[11px] text-slate-400">Brand &amp; UI Kits</span>
              </div>
              <div className="rounded-2xl bg-white/[0.03] px-2 py-3">
                <span className="block font-display text-lg font-bold text-cyan-300 sm:text-xl">
                  11+
                </span>
                <span className="text-[11px] text-slate-400">Motion Videos</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                "AI Prompt Engineering",
                "Brand Identity",
                "Motion Videos",
                "Interface Mockups",
                "Storyboarding",
              ].map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: 3D Waving Character in Futuristic Studio */}
        <div className="lg:col-span-6">
          <MotionCharacterScene mode="wave" />
        </div>
      </div>

      {/* Row 2: What I Do — Core Creative Capabilities */}
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
              What I Do
            </span>
            <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
              Core Creative <span className="text-gradient-warm">Capabilities</span>
            </h3>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-slate-400">
            Click any pillar below to inspect tools, deliverables, and workflow focus.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {WHAT_I_DO.map((item, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            const isOpen = activeId === item.id;
            return (
              <Tilt3DCard
                key={item.id}
                maxTilt={4}
                onClick={() => setActiveId(isOpen ? "" : item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(isOpen ? "" : item.id);
                  }
                }}
                className={`glass-panel cursor-pointer rounded-3xl p-5 transition-all duration-300 ${
                  isOpen
                    ? "border-purple-400/50 bg-[#17112b]/90 shadow-[0_0_36px_rgba(196,129,255,0.18)]"
                    : "hover:border-purple-400/30"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-purple-400/25 bg-purple-500/10 text-purple-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="font-grotesk text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-300/80">
                        {item.number} · {item.subtitle}
                      </span>
                      <h4 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                        {item.title}
                      </h4>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-purple-300" : ""
                    }`}
                  />
                </div>

                {isOpen && (
                  <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                    <p className="text-sm text-slate-300">{item.description}</p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300/90">
                      {item.highlights.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-purple-400/20 bg-purple-500/10 px-3 py-1 text-[11px] font-medium text-purple-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </Tilt3DCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
