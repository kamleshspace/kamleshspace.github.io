import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Grid,
  LayoutTemplate,
  List,
  Monitor,
  Palette,
  Play,
  Smartphone,
  Sparkles,
  Tablet,
  X,
} from "lucide-react";
import {
  type InteractiveKitProject,
  type MotionVideoProject,
} from "../data/portfolioData";
import { usePortfolioContent } from "../hooks/usePortfolioContent";
import { useOverlayHistoryBack } from "../hooks/useOverlayHistoryBack";
import { Tilt3DCard } from "./Tilt3DCard";
import { prewarmVideoChunk } from "../utils/mediaPrewarm";

type FilterTab = "all" | "motion" | "branding" | "uiux";
type ViewMode = "grid" | "list";
type PreviewViewport = "desktop" | "tablet" | "mobile";

const KIT_VISUAL_META: Record<
  string,
  { bg: string; swatches: string[]; emblem: string; sub: string }
> = {
  "rangoza-kit": {
    bg: "from-[#1B2559] via-[#2b1236] to-[#0f172a]",
    swatches: ["#1B2559", "#F2A900", "#D13B2E", "#F7EFDD"],
    emblem: "RANGOZA",
    sub: "Desi Roots · Streetwear Kit",
  },
  "vezora-kit": {
    bg: "from-[#4A1D96] via-[#27104e] to-[#064e3b]",
    swatches: ["#4A1D96", "#8B5CF6", "#34D399", "#F4F0FB"],
    emblem: "VEZORA",
    sub: "Beverages · 15+ Mockups",
  },
  "temosound-app-ui": {
    bg: "from-[#111827] via-[#132a2e] to-[#1e1b2e]",
    swatches: ["#1C1C1C", "#D6EBEE", "#F2A584", "#D9F3A2"],
    emblem: "TEMOSOUND APP",
    sub: "12 Mobile Screens · 2 Themes",
  },
  "temosound-web-3d": {
    bg: "from-[#060918] via-[#1a1040] to-[#082f49]",
    swatches: ["#060918", "#F5A623", "#D63F8C", "#5EE6EE"],
    emblem: "TEMOSOUND Ai",
    sub: "Interactive 3D Web Concept",
  },
};

export function ProjectsShowcase({ onOpenAvatar }: { onOpenAvatar?: () => void }) {
  const { motionVideos, interactiveKits } = usePortfolioContent();
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);
  const [activeKit, setActiveKit] = useState<InteractiveKitProject | null>(null);
  const [kitViewport, setKitViewport] = useState<PreviewViewport>("desktop");

  const showMotion = activeTab === "all" || activeTab === "motion";
  const showBranding = activeTab === "all" || activeTab === "branding";
  const showUiUx = activeTab === "all" || activeTab === "uiux";

  const brandKits = interactiveKits.filter((k) => k.category === "branding");
  const uiKits = interactiveKits.filter((k) => k.category === "uiux");

  useOverlayHistoryBack(
    activeVideoIndex !== null,
    () => setActiveVideoIndex(null),
    "motion-video-modal"
  );
  useOverlayHistoryBack(
    activeKit !== null,
    () => setActiveKit(null),
    "interactive-kit-modal"
  );

  useEffect(() => {
    const isModalOpen = activeVideoIndex !== null || activeKit !== null;
    if (!isModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveVideoIndex(null);
        setActiveKit(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeVideoIndex, activeKit]);

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "All Works", count: motionVideos.length + interactiveKits.length },
    { id: "branding", label: "Logo & Branding", count: brandKits.length },
    { id: "motion", label: "Motion Videos", count: motionVideos.length },
    { id: "uiux", label: "App & Web UI", count: uiKits.length },
  ];

  const activeVideo: MotionVideoProject | null =
    activeVideoIndex !== null ? motionVideos[activeVideoIndex] : null;

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          motionVideos.slice(0, 2).forEach((v) => prewarmVideoChunk(v.src));
          io.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [motionVideos]);

  useEffect(() => {
    if (activeVideoIndex === null) return;
    const nextVid = motionVideos[activeVideoIndex + 1];
    if (nextVid) prewarmVideoChunk(nextVid.src, true);
  }, [activeVideoIndex, motionVideos]);

  const viewportWidthClass =
    kitViewport === "mobile"
      ? "max-w-[390px]"
      : kitViewport === "tablet"
      ? "max-w-[820px]"
      : "max-w-full";

  return (
    <section ref={sectionRef} id="projects" className="section-shell">
      {onOpenAvatar && (
        <div className="mb-5">
          <button
            type="button"
            onClick={onOpenAvatar}
            className="keep-white group inline-flex items-center gap-2 rounded-full border border-cyan-400/45 bg-[#0b1229]/85 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-[0_0_24px_rgba(34,211,238,0.22)] backdrop-blur-md transition hover:scale-[1.02] hover:border-cyan-300 hover:shadow-[0_0_32px_rgba(34,211,238,0.42)]"
          >
            <Bot className="h-4 w-4 text-cyan-300" />
            <span>Talk to AI Avatar</span>
            <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
              Ask About Projects
            </span>
          </button>
        </div>
      )}

      {/* Header + Filter Bar */}
      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-purple-300">
            Selected &amp; Additional Projects
          </span>
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
            Work &amp; <span className="text-gradient">Creative Builds</span>
          </h2>
          <p className="max-w-2xl text-sm sm:text-base text-slate-300">
            Interactive 3D cards across Logo &amp; Branding Kits, Motion Videos, and App/Web UI
            systems—hover to tilt in 3D or click any project to open it instantly.
          </p>
        </div>

        {/* Layout Toggle */}
        <div className="flex items-center gap-2 self-start lg:self-auto rounded-full border border-white/10 bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              viewMode === "list"
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <List className="h-3.5 w-3.5" /> List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              viewMode === "grid"
                ? "bg-purple-600 text-white"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Grid className="h-3.5 w-3.5" /> Grid View
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mb-10 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition ${
                active
                  ? "border-purple-400/60 bg-gradient-to-r from-violet-600/40 to-cyan-500/30 text-white shadow-[0_0_24px_rgba(196,129,255,0.2)]"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-purple-400/35 hover:text-white"
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-14">
        {/* CATEGORY 1: LOGO & BRANDING DESIGN */}
        {showBranding && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/25">
                <Palette className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Logo &amp; Branding Design
                </h3>
                <p className="text-xs text-slate-400">
                  Complete interactive HTML brand identity &amp; packaging kits
                </p>
              </div>
            </div>

            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-6 md:grid-cols-2"
                  : "flex flex-col gap-5"
              }
            >
              {brandKits.map((kit, idx) => (
                <KitCard
                  key={kit.id}
                  kit={kit}
                  index={idx + 1}
                  viewMode={viewMode}
                  onOpen={() => {
                    setKitViewport("desktop");
                    setActiveKit(kit);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* CATEGORY 2: MOTION & VIDEOS */}
        {showMotion && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 border border-purple-400/25">
                <Film className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Motion &amp; Videos
                </h3>
                <p className="text-xs text-slate-400">
                  6 CGI logo reveals &amp; AI-assisted motion clips for a News Media brand
                </p>
              </div>
            </div>

            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  : "flex flex-col gap-4"
              }
            >
              {motionVideos.map((vid, idx) => (
                <div
                  key={vid.id}
                  onPointerEnter={() => prewarmVideoChunk(vid.src, true)}
                  onPointerDown={() => prewarmVideoChunk(vid.src, true)}
                  className="h-full"
                >
                  <Tilt3DCard
                    maxTilt={6}
                    onClick={() => setActiveVideoIndex(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveVideoIndex(idx);
                      }
                    }}
                    className={`glass-panel glass-panel-hover group cursor-pointer overflow-hidden rounded-3xl p-4 ${
                      viewMode === "list"
                        ? "flex flex-col sm:flex-row sm:items-center gap-5"
                        : "flex flex-col gap-4"
                    }`}
                  >
                    <div
                      style={{ transform: "translateZ(20px)" }}
                      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-black ${
                        viewMode === "list"
                          ? "aspect-video w-full sm:w-64 shrink-0"
                          : "aspect-video w-full"
                      }`}
                    >
                      <video
                        src={vid.src}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onMouseEnter={(e) => {
                          e.currentTarget.play().catch(() => {});
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.pause();
                          e.currentTarget.currentTime = 0;
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="keep-white pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/15">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-purple-600/80 text-white shadow-lg backdrop-blur-sm transition group-hover:scale-110">
                          <Play className="h-4 w-4 fill-current ml-0.5" />
                        </span>
                      </div>
                    </div>

                    <div
                      style={{ transform: "translateZ(12px)" }}
                      className="flex flex-1 flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                          <span>{vid.category}</span>
                          <span className="text-slate-400">0{idx + 1}</span>
                        </div>
                        <h4 className="mt-1 font-display text-base sm:text-lg font-bold text-white group-hover:text-purple-200 transition">
                          {vid.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-slate-300/90 line-clamp-2">
                          {vid.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {vid.tools.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Tilt3DCard>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORY 3: OTHER WORK — APP UI & WEB UI */}
        {showUiUx && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 border-b border-white/10 pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-400/25">
                <LayoutTemplate className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  App UI &amp; 3D Web UI Kits
                </h3>
                <p className="text-xs text-slate-400">
                  Interactive mobile application &amp; 3D web interface prototypes for Temosound
                </p>
              </div>
            </div>

            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-6 md:grid-cols-2"
                  : "flex flex-col gap-5"
              }
            >
              {uiKits.map((kit, idx) => (
                <KitCard
                  key={kit.id}
                  kit={kit}
                  index={idx + 1}
                  viewMode={viewMode}
                  onOpen={() => {
                    setKitViewport("desktop");
                    setActiveKit(kit);
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Motion Video Cinema Modal — via Portal */}
      {activeVideo &&
        activeVideoIndex !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/88 p-3 sm:p-5 backdrop-blur-xl"
            onClick={() => setActiveVideoIndex(null)}
          >
            <div
              className="surface-modal w-full max-w-4xl max-h-[92dvh] overflow-y-auto rounded-3xl p-4 sm:p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
                    {activeVideo.category} · {activeVideoIndex + 1} / {motionVideos.length}
                  </span>
                  <h4 className="font-display text-base sm:text-lg font-bold text-white">
                    {activeVideo.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideoIndex(null)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <video
                key={activeVideo.src}
                src={activeVideo.src}
                controls
                autoPlay
                playsInline
                preload="auto"
                onEnded={() => {
                  if (activeVideoIndex < motionVideos.length - 1) {
                    setActiveVideoIndex(activeVideoIndex + 1);
                  } else {
                    setActiveVideoIndex(null);
                  }
                }}
                className="max-h-[62dvh] w-full rounded-2xl bg-black"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                  {activeVideo.description}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeVideoIndex === 0}
                    onClick={() => setActiveVideoIndex(activeVideoIndex - 1)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-purple-500/20 disabled:opacity-35"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  {activeVideoIndex < motionVideos.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveVideoIndex(activeVideoIndex + 1)}
                      className="keep-white inline-flex min-h-[38px] items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-xs font-bold text-white"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveVideoIndex(null)}
                      className="keep-white inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500 px-4 py-1.5 text-xs font-bold text-white"
                    >
                      Close &amp; Return
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Interactive Brand Kit / UI Kit Live Inspector Modal — via Portal */}
      {activeKit &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/88 p-2 sm:p-5 backdrop-blur-xl"
            onClick={() => setActiveKit(null)}
          >
            <div
              className="surface-modal flex h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Inspector Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300">
                    {activeKit.categoryLabel}
                  </span>
                  <h4 className="truncate font-display text-sm sm:text-base font-bold text-white">
                    {activeKit.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  {/* Responsive Viewport Switcher */}
                  <div className="hidden md:flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1">
                    <button
                      type="button"
                      onClick={() => setKitViewport("desktop")}
                      title="Desktop View"
                      className={`rounded-full p-1.5 transition ${
                        kitViewport === "desktop"
                          ? "bg-purple-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setKitViewport("tablet")}
                      title="Tablet View"
                      className={`rounded-full p-1.5 transition ${
                        kitViewport === "tablet"
                          ? "bg-purple-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Tablet className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setKitViewport("mobile")}
                      title="Mobile View"
                      className={`rounded-full p-1.5 transition ${
                        kitViewport === "mobile"
                          ? "bg-purple-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <a
                    href={activeKit.htmlSrc}
                    target="_blank"
                    rel="noreferrer"
                    className="keep-white inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Open Tab <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setActiveKit(null)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Embedded Live HTML Kit */}
              <div className="flex flex-1 items-center justify-center overflow-hidden bg-[#06040c] p-1.5 sm:p-4">
                <iframe
                  src={activeKit.htmlSrc}
                  title={activeKit.title}
                  className={`h-full w-full ${viewportWidthClass} rounded-2xl border border-white/15 bg-white transition-all duration-300`}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

function KitCard({
  kit,
  index,
  viewMode,
  onOpen,
}: {
  kit: InteractiveKitProject;
  index: number;
  viewMode: ViewMode;
  onOpen: () => void;
}) {
  const visual = KIT_VISUAL_META[kit.id] ?? {
    bg: "from-[#18122b] to-[#0a0815]",
    swatches: ["#c481ff", "#38bdf8", "#f59e0b"],
    emblem: kit.title,
    sub: kit.categoryLabel,
  };

  return (
    <Tilt3DCard
      maxTilt={5}
      className={`glass-panel glass-panel-hover group relative overflow-hidden rounded-3xl p-5 sm:p-6 ${
        viewMode === "list"
          ? "flex flex-col lg:flex-row lg:items-center gap-6"
          : "flex flex-col justify-between gap-5"
      }`}
    >
      {/* 3D Pop-Out Visual Showcase Thumbnail */}
      <div
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        style={{ transform: "translateZ(24px)" }}
        className={`keep-white relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${visual.bg} p-5 ${
          viewMode === "list"
            ? "h-52 w-full lg:h-52 lg:w-80 shrink-0"
            : "h-56 w-full"
        }`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl transition duration-500 group-hover:scale-125"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span
            className={`rounded-full bg-gradient-to-r ${kit.accentGradient} px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md`}
          >
            {kit.previewBadge}
          </span>
          <Sparkles className="h-4 w-4 text-white/70" />
        </div>

        <div className="relative z-10 my-auto py-2">
          <h5 className="font-display text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
            {visual.emblem}
          </h5>
          <p className="mt-1 text-xs font-medium text-white/80">{visual.sub}</p>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {visual.swatches.map((hex) => (
              <span
                key={hex}
                title={hex}
                className="h-4 w-4 rounded-full border border-white/40 shadow-sm"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition group-hover:bg-purple-600">
            Open Kit <ExternalLink className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* Details */}
      <div
        style={{ transform: "translateZ(14px)" }}
        className="flex flex-1 flex-col justify-between gap-4"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-purple-300">
            <span>{kit.clientOrType}</span>
            <span className="text-slate-400">0{index}</span>
          </div>
          <h4 className="font-display text-xl font-bold text-white sm:text-2xl">{kit.title}</h4>
          <p className="text-xs sm:text-sm font-medium text-cyan-200/90">{kit.tagline}</p>
          <p className="text-xs sm:text-sm text-slate-300/90">{kit.description}</p>
        </div>

        <ul className="space-y-1 text-xs text-slate-300">
          {kit.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-400" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {kit.tools.map((tool) => (
              <span
                key={tool}
                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-slate-300"
              >
                {tool}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpen}
              className="keep-white inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110"
            >
              Launch Interactive Kit
            </button>
            <a
              href={kit.htmlSrc}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-purple-400/50 hover:text-white"
            >
              New Tab <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </Tilt3DCard>
  );
}
