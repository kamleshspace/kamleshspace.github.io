import { ArrowUpRight, Film, Image as ImageIcon, Layers } from "lucide-react";
import { usePortfolioContent } from "../hooks/usePortfolioContent";
import { Tilt3DCard } from "./Tilt3DCard";

/**
 * Renders any new sections, video drops, presentations, or projects added later via
 * the future Admin Studio (`./content/portfolio-content.json`). Renders nothing until
 * custom sections exist so current layout and performance remain untouched.
 */
export function DynamicSections() {
  const { customSections } = usePortfolioContent();

  if (customSections.length === 0) return null;

  return (
    <div id="custom-showcase" className="space-y-4">
      {customSections.map((sec) => {
        const KindIcon =
          sec.kind === "video" ? Film : sec.kind === "presentation" ? Layers : ImageIcon;
        return (
          <section key={sec.id} id={`section-${sec.id}`} className="section-shell">
            <div className="glass-panel rounded-[28px] sm:rounded-[36px] p-5 sm:p-8 lg:p-10 space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-2 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 font-grotesk text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
                    <KindIcon className="h-3.5 w-3.5" /> {sec.badge}
                  </span>
                  <h2 className="font-display text-2xl font-extrabold text-white sm:text-4xl">
                    {sec.title}
                  </h2>
                  {sec.subtitle && (
                    <p className="text-xs sm:text-sm font-medium text-purple-300">{sec.subtitle}</p>
                  )}
                  <p className="text-xs sm:text-sm text-slate-300">{sec.description}</p>
                </div>

                {sec.externalUrl && (
                  <a
                    href={sec.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="keep-white inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white"
                  >
                    Explore <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {sec.slides.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {sec.slides.map((slide) => (
                    <Tilt3DCard
                      key={slide.id}
                      maxTilt={5}
                      className="overflow-hidden rounded-2xl border border-white/10 bg-black/40"
                    >
                      {slide.mediaType === "video" ? (
                        <video
                          src={slide.src}
                          poster={slide.poster}
                          controls
                          playsInline
                          preload="metadata"
                          className="aspect-video w-full object-cover bg-black"
                        />
                      ) : (
                        <img
                          src={slide.src}
                          alt={slide.caption || sec.title}
                          loading="lazy"
                          decoding="async"
                          className="aspect-video w-full object-cover"
                        />
                      )}
                      {slide.caption && (
                        <p className="px-3.5 py-2.5 text-xs text-slate-300">{slide.caption}</p>
                      )}
                    </Tilt3DCard>
                  ))}
                </div>
              )}

              {sec.tags && sec.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {sec.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
