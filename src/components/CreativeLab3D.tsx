import { useState } from "react";
import { CircleDot, Cpu, Crown, Film, Layers, Palette, Volume2, VolumeX } from "lucide-react";
import { PeepalTaashGame } from "./PeepalTaashGame";
import { GaonKancheGame } from "./GaonKancheGame";
import { gameAudio } from "../utils/gameAudio";

type GameTab = "taash" | "kanche";

const CREATIVE_PILLARS = [
  {
    id: "prompt",
    label: "AI Prompting",
    title: "Understanding & Directing AI Intelligently",
    quote:
      "I know how to communicate with AI systems through structured prompts—controlling tone, composition, lighting, and creative intent so AI works reliably as a smart creative partner.",
    color: "#c481ff",
    icon: Cpu,
  },
  {
    id: "brand",
    label: "Brand Identity",
    title: "Clean & Memorable Branding",
    quote:
      "From Rangoza streetwear to Vezora drinks, I craft logos, color systems, and campaign mockups that give every brand a clear visual voice.",
    color: "#f59e0b",
    icon: Palette,
  },
  {
    id: "motion",
    label: "Motion Flow",
    title: "Smooth Motion Storytelling",
    quote:
      "I create short promo reels and CGI-style logo reveals with sharp opening hooks and rhythmic cuts that hold viewer attention.",
    color: "#ec4899",
    icon: Film,
  },
  {
    id: "ui",
    label: "UI Architecture",
    title: "Clear Visual Hierarchy",
    quote:
      "I design distraction-free app screens and interface layouts where breathing space and a single clear action guide the user naturally.",
    color: "#38bdf8",
    icon: Layers,
  },
];

export function CreativeLab3D() {
  const [activeGame, setActiveGame] = useState<GameTab>("taash");
  const [muted, setMuted] = useState(false);
  const [activePillarId, setActivePillarId] = useState("prompt");

  const toggleMute = () => {
    const next = !muted;
    gameAudio.muted = next;
    setMuted(next);
  };

  const activePillar =
    CREATIVE_PILLARS.find((p) => p.id === activePillarId) ?? CREATIVE_PILLARS[0];

  return (
    <section id="creative-games" className="section-shell">
      <div className="glass-panel relative overflow-hidden rounded-[36px] p-5 sm:p-8 lg:p-10 space-y-8">
        {/* Top Section Header + Game Switcher + Sound Toggle */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">
              Kamlesh Space · 3D Skill Arena
            </span>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Interactive <span className="text-gradient">Design &amp; Skill Games</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Do nostalgia-filled 3D games—khel kar dekho aur check karo aapki AI Prompting, Brand
              Design, UI/UX aur Motion Video ki samajh kitni sharp hai!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Game 1 & Game 2 Tabs */}
            <div className="surface-pill inline-flex flex-wrap items-center gap-1 rounded-full p-1">
              <button
                type="button"
                onClick={() => setActiveGame("taash")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  activeGame === "taash"
                    ? "keep-white bg-gradient-to-r from-amber-500 to-rose-600 text-white shadow-md"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Crown className="h-3.5 w-3.5" />
                Peepal Gatta Taash Deck
              </button>
              <button
                type="button"
                onClick={() => setActiveGame("kanche")}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  activeGame === "kanche"
                    ? "keep-white bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <CircleDot className="h-3.5 w-3.5" />
                Gaon Ki Mitti Kanche
              </button>
            </div>

            {/* Tactile Audio Mute / Unmute */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute game sound" : "Mute game sound"}
              className="surface-pill inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition hover:border-purple-400/50"
            >
              {muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  <span>Sound Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Sound On</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Active 3D Interactive Game */}
        <div>
          {activeGame === "taash" ? <PeepalTaashGame /> : <GaonKancheGame />}
        </div>

        {/* Professional AI Prompting & Creative Approach Pillars */}
        <div className="border-t border-white/10 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.25em] text-purple-300">
              How I Approach Creative &amp; AI Work
            </span>
            <div className="flex flex-wrap gap-2">
              {CREATIVE_PILLARS.map((p) => {
                const Icon = p.icon;
                const active = p.id === activePillar.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePillarId(p.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-purple-400/60 bg-purple-500/20 text-white"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-purple-400/35"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" style={{ color: p.color }} />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <h3 className="font-display text-lg sm:text-xl font-bold text-white">
              {activePillar.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{activePillar.quote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
