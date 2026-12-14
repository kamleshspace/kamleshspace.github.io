import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Radio,
  Sparkles,
  Thermometer,
  Volume2,
  X,
} from "lucide-react";
import { type TemoSoundChapter } from "../data/portfolioData";
import { usePortfolioContent } from "../hooks/usePortfolioContent";
import { useOverlayHistoryBack } from "../hooks/useOverlayHistoryBack";
import { prewarmVideoChunk } from "../utils/mediaPrewarm";
import { TemoSoundDeckStage } from "./TemoSoundDeckStage";

export function TemoSound3DShowcase() {
  const { temosoundChapters } = usePortfolioContent();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedGalleryImg, setSelectedGalleryImg] = useState<string | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<{
    type: "image" | "video";
    src: string;
    title: string;
    slideIdx: number;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const stageVideoRef = useRef<HTMLVideoElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const chapter: TemoSoundChapter = temosoundChapters[activeIndex];
  const displayImg = selectedGalleryImg || chapter.mediaSrc;
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === temosoundChapters.length - 1;

  useOverlayHistoryBack(
    lightboxMedia !== null,
    () => setLightboxMedia(null),
    "temosound-lightbox"
  );

  useEffect(() => {
    setSelectedGalleryImg(null);
    const cur = temosoundChapters[activeIndex];
    if (cur?.mediaType === "video") prewarmVideoChunk(cur.mediaSrc, true);
    const next = temosoundChapters[activeIndex + 1];
    if (next?.mediaType === "video") prewarmVideoChunk(next.mediaSrc);
  }, [activeIndex, temosoundChapters]);

  // Responsive Auto-Present: image slides advance in 3.5s; video slides autoplay & advance on end (stops cleanly at end!)
  useEffect(() => {
    if (!autoPlay) return;

    if (chapter.mediaType === "video") {
      const vid = stageVideoRef.current;
      if (vid) {
        vid.currentTime = 0;
        vid.muted = true;
        vid.play().catch(() => {});
      }
      // Safety fallback if video fails to trigger onEnded
      const fallback = window.setTimeout(() => {
        if (activeIndex < temosoundChapters.length - 1) {
          setActiveIndex((prev) => prev + 1);
        } else {
          setAutoPlay(false);
        }
      }, 28000);
      return () => window.clearTimeout(fallback);
    }

    const id = window.setTimeout(() => {
      if (activeIndex < temosoundChapters.length - 1) {
        setActiveIndex((prev) => prev + 1);
      } else {
        setAutoPlay(false);
      }
    }, 3500);
    return () => window.clearTimeout(id);
  }, [autoPlay, activeIndex, chapter.mediaType]);

  const toggleAutoPlay = () => {
    if (!autoPlay) {
      if (isLast) setActiveIndex(0);
      setAutoPlay(true);
    } else {
      setAutoPlay(false);
    }
  };

  useEffect(() => {
    if (!lightboxMedia) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxMedia(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxMedia]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(pointer: coarse)").matches || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 8, ry: x * 10 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const prev = () => {
    setAutoPlay(false);
    if (!isFirst) setActiveIndex((i) => i - 1);
  };
  const next = () => {
    setAutoPlay(false);
    if (!isLast) setActiveIndex((i) => i + 1);
  };

  const openLightboxForIndex = (idx: number) => {
    const ch = temosoundChapters[idx];
    setLightboxMedia({
      type: ch.mediaType,
      src: ch.mediaType === "video" ? ch.mediaSrc : idx === activeIndex ? displayImg : ch.mediaSrc,
      title: ch.title,
      slideIdx: idx,
    });
  };

  return (
    <section id="temosound" className="section-shell">
      {/* Section Header */}
      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>Flagship Project · 3D Motion Presentation</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
            TEMO<span className="text-gradient">SOUND</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Smart Temperature Display &amp; Wireless Announcement System — interactive 3D motion
            presentation converted from my project deck, featuring hardware demos, live app
            telemetry, and 5 motion videos.
          </p>
        </div>

        {/* Live Telemetry & Auto-Present Pill */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-purple-400/20 bg-[#120d24]/80 px-4 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
              <Thermometer className="h-3.5 w-3.5" /> 29°C · 92% RH
            </span>
            <span className="h-3 w-px bg-white/15" />
            <span className="inline-flex items-center gap-1.5 text-purple-300 font-semibold">
              <Volume2 className="h-3.5 w-3.5" /> 1000+ Sirens
            </span>
          </div>

          <button
            type="button"
            onClick={toggleAutoPlay}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              autoPlay
                ? "keep-white border-cyan-400 bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_24px_rgba(56,189,248,0.35)]"
                : "border-white/15 bg-white/5 text-slate-300 hover:border-purple-400/40"
            }`}
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoPlay ? "Presenting Live..." : "Auto Present"}
          </button>
        </div>
      </div>

      {/* Interactive 3D Motion Stage */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        className="relative"
        style={{ perspective: "1400px" }}
      >
        <div
          className="glass-panel relative overflow-hidden rounded-[32px] border border-purple-400/25 p-5 sm:p-8 lg:p-10 shadow-[0_25px_90px_rgba(88,28,135,0.28)] transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-cyan-400/20 bg-cyan-500/10 blur-2xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full border border-purple-400/20 bg-violet-600/15 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left 3D Elevated Media Viewport */}
            <div className="lg:col-span-7 space-y-4" style={{ transform: "translateZ(26px)" }}>
              <div className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#05030b] shadow-2xl">
                {chapter.mediaType === "video" ? (
                  <video
                    ref={stageVideoRef}
                    key={chapter.mediaSrc}
                    src={chapter.mediaSrc}
                    poster={chapter.posterSrc}
                    controls
                    autoPlay={autoPlay}
                    muted={autoPlay}
                    playsInline
                    preload="auto"
                    onEnded={() => {
                      if (!autoPlay) return;
                      if (activeIndex < temosoundChapters.length - 1) {
                        setActiveIndex((prev) => prev + 1);
                      } else {
                        setAutoPlay(false);
                      }
                    }}
                    className="h-full w-full object-contain bg-black"
                  />
                ) : (
                  <TemoSoundDeckStage
                    chapter={chapter}
                    selectedGalleryImg={selectedGalleryImg}
                  />
                )}

                <button
                  type="button"
                  onClick={() => openLightboxForIndex(activeIndex)}
                  aria-label="Expand presentation media"
                  className="keep-white absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-purple-600/80"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Expand</span>
                </button>
              </div>

              {chapter.galleryImages && chapter.galleryImages.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setSelectedGalleryImg(null);
                    }}
                    className={`relative flex h-14 shrink-0 items-center justify-center rounded-xl border px-3 text-[11px] font-bold uppercase tracking-wider transition ${
                      !selectedGalleryImg
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 ring-2 ring-cyan-400/30"
                        : "border-white/15 bg-white/5 text-slate-300 opacity-75 hover:opacity-100"
                    }`}
                  >
                    Slide View
                  </button>
                  {chapter.galleryImages.map((imgUrl, idx) => {
                    const active = selectedGalleryImg === imgUrl;
                    return (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => {
                          setAutoPlay(false);
                          setSelectedGalleryImg(imgUrl);
                        }}
                        className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border transition ${
                          active
                            ? "border-cyan-400 ring-2 ring-cyan-400/30"
                            : "border-white/15 opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`Temosound view ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top bg-[#0b0817]"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Slide Content & Soundwave HUD */}
            <div className="lg:col-span-5 space-y-5" style={{ transform: "translateZ(18px)" }}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-semibold text-purple-200">
                  <Sparkles className="h-3 w-3 text-purple-300" />
                  {chapter.badge}
                </span>
                <span className="font-grotesk text-xs font-bold tracking-widest text-cyan-300">
                  SLIDE {chapter.slideRange}
                </span>
              </div>

              <div>
                <p className="font-grotesk text-xs uppercase tracking-[0.2em] text-slate-400">
                  {chapter.subtitle}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                  {chapter.title}
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-slate-300">{chapter.description}</p>

              <ul className="space-y-2 text-xs sm:text-sm text-slate-200/90">
                {chapter.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {/* Soundwave Animation + Non-Looping Slide Arrows */}
              <div className="flex items-center justify-between border-t border-white/10 pt-4">
                <div className="flex h-6 items-end gap-1" aria-hidden="true">
                  {[0.4, 0.8, 0.55, 1, 0.7, 0.9, 0.5, 0.75].map((h, i) => (
                    <span
                      key={i}
                      className="eq-bar w-1 rounded-full bg-gradient-to-t from-violet-500 to-cyan-400"
                      style={{
                        height: `${Math.round(h * 24)}px`,
                        animationDelay: `${i * 0.11}s`,
                      }}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    disabled={isFirst}
                    aria-label="Previous slide"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-purple-400/50 hover:bg-purple-500/20 disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    disabled={isLast}
                    aria-label="Next slide"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-purple-400/50 hover:bg-purple-500/20 disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Chapter Timeline Strip */}
          <div className="relative z-10 mt-7 grid grid-cols-2 gap-2 border-t border-white/10 pt-5 sm:grid-cols-4 lg:grid-cols-8">
            {temosoundChapters.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setActiveIndex(idx);
                  }}
                  className={`group rounded-2xl border p-2.5 text-left transition ${
                    active
                      ? "border-cyan-400/60 bg-gradient-to-br from-violet-600/25 to-cyan-500/20 shadow-[0_0_24px_rgba(56,189,248,0.18)]"
                      : "border-white/10 bg-white/[0.02] hover:border-purple-400/35 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className={active ? "text-cyan-300" : "text-slate-400"}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] uppercase ${
                        item.mediaType === "video"
                          ? "bg-purple-500/25 text-purple-200"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {item.mediaType === "video" ? "Video" : "Visual"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-tight text-slate-200">
                    {item.title.replace("TEMOSOUND — ", "")}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Non-Looping Lightbox Modal with Clean Close / Finish Controls */}
      {lightboxMedia &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/88 p-4 backdrop-blur-xl"
            onClick={() => setLightboxMedia(null)}
          >
            <div
              className="surface-modal relative w-full max-w-5xl rounded-3xl p-4 sm:p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
                    Slide {lightboxMedia.slideIdx + 1} / {temosoundChapters.length}
                  </span>
                  <h4 className="font-display text-base sm:text-lg font-bold text-white">
                    {lightboxMedia.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxMedia(null)}
                  aria-label="Close expanded preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {lightboxMedia.type === "video" ? (
                <video
                  key={lightboxMedia.src}
                  src={lightboxMedia.src}
                  controls
                  autoPlay
                  playsInline
                  onEnded={() => {
                    if (lightboxMedia.slideIdx >= temosoundChapters.length - 1) {
                      setLightboxMedia(null);
                    }
                  }}
                  className="max-h-[70dvh] w-full rounded-2xl bg-black"
                />
              ) : (
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                  <TemoSoundDeckStage
                    chapter={temosoundChapters[lightboxMedia.slideIdx] ?? chapter}
                    selectedGalleryImg={
                      lightboxMedia.slideIdx === activeIndex ? selectedGalleryImg : null
                    }
                    expanded
                  />
                </div>
              )}
              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={lightboxMedia.slideIdx === 0}
                  onClick={() => openLightboxForIndex(lightboxMedia.slideIdx - 1)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                {lightboxMedia.slideIdx < temosoundChapters.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => openLightboxForIndex(lightboxMedia.slideIdx + 1)}
                    className="keep-white inline-flex min-h-[38px] items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-1.5 text-xs font-bold text-white"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLightboxMedia(null)}
                    className="keep-white inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-600 to-cyan-500 px-5 py-1.5 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Close Preview
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
