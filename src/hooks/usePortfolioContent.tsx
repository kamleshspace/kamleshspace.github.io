import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  EXPERIENCE_TIMELINE,
  INTERACTIVE_KITS,
  MOTION_VIDEOS,
  TEMOSOUND_CHAPTERS,
  type InteractiveKitProject,
  type MotionVideoProject,
  type TemoSoundChapter,
  type TimelineEntry,
} from "../data/portfolioData";
import type { CustomSectionBlock, PortfolioCMSPayload } from "../types/contentSchema";

interface ResolvedPortfolioContent {
  temosoundChapters: TemoSoundChapter[];
  motionVideos: MotionVideoProject[];
  interactiveKits: InteractiveKitProject[];
  experienceTimeline: TimelineEntry[];
  customSections: CustomSectionBlock[];
}

const DEFAULT_CONTENT: ResolvedPortfolioContent = {
  temosoundChapters: TEMOSOUND_CHAPTERS,
  motionVideos: MOTION_VIDEOS,
  interactiveKits: INTERACTIVE_KITS,
  experienceTimeline: EXPERIENCE_TIMELINE,
  customSections: [],
};

const PortfolioContentContext = createContext<ResolvedPortfolioContent>(DEFAULT_CONTENT);

function applyVisibilityAndOrder<T extends { id: string }>(
  builtIn: T[],
  extras: T[] | undefined,
  hiddenIds: Set<string>,
  orderIds?: string[]
): T[] {
  const combined = [...builtIn, ...(Array.isArray(extras) ? extras : [])].filter(
    (item) => !hiddenIds.has(item.id)
  );
  if (!orderIds || orderIds.length === 0) return combined;
  const rank = new Map(orderIds.map((id, idx) => [id, idx]));
  return [...combined].sort((a, b) => {
    const ra = rank.has(a.id) ? rank.get(a.id)! : Number.MAX_SAFE_INTEGER;
    const rb = rank.has(b.id) ? rank.get(b.id)! : Number.MAX_SAFE_INTEGER;
    return ra - rb;
  });
}

export function PortfolioContentProvider({ children }: { children: ReactNode }) {
  const [cmsOverride, setCmsOverride] = useState<Partial<PortfolioCMSPayload> | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Non-blocking dynamic feed fetch for future Admin-added items/sections
    fetch("./content/portfolio-content.json", { cache: "no-cache" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: Partial<PortfolioCMSPayload> | null) => {
        if (!cancelled && json && typeof json === "object") {
          setCmsOverride(json);
        }
      })
      .catch(() => {
        // Offline / slow network gracefully stays on built-in static bundle defaults
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<ResolvedPortfolioContent>(() => {
    if (!cmsOverride) return DEFAULT_CONTENT;
    const hidden = new Set(Array.isArray(cmsOverride.hiddenItemIds) ? cmsOverride.hiddenItemIds : []);
    const orderMap = cmsOverride.itemOrder || {};
    return {
      temosoundChapters: applyVisibilityAndOrder(
        TEMOSOUND_CHAPTERS,
        cmsOverride.extraTemoSoundChapters,
        hidden,
        orderMap.temosound
      ),
      motionVideos: applyVisibilityAndOrder(
        MOTION_VIDEOS,
        cmsOverride.extraMotionVideos,
        hidden,
        orderMap.motionVideos
      ),
      interactiveKits: applyVisibilityAndOrder(
        INTERACTIVE_KITS,
        cmsOverride.extraInteractiveKits,
        hidden,
        orderMap.interactiveKits
      ),
      experienceTimeline: applyVisibilityAndOrder(
        EXPERIENCE_TIMELINE,
        cmsOverride.extraTimelineEntries,
        hidden,
        orderMap.experienceTimeline
      ),
      customSections: Array.isArray(cmsOverride.customSections)
        ? cmsOverride.customSections.filter((s) => !hidden.has(s.id))
        : [],
    };
  }, [cmsOverride]);

  return (
    <PortfolioContentContext.Provider value={value}>{children}</PortfolioContentContext.Provider>
  );
}

export function usePortfolioContent() {
  return useContext(PortfolioContentContext);
}
