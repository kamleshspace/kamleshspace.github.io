import type {
  InteractiveKitProject,
  MotionVideoProject,
  TemoSoundChapter,
  TimelineEntry,
} from "../data/portfolioData";

export type CustomSectionKind = "video" | "presentation" | "project" | "showcase";

export interface CustomMediaSlide {
  id: string;
  mediaType: "image" | "video";
  src: string;
  poster?: string;
  caption?: string;
}

export interface CustomSectionBlock {
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  description: string;
  kind: CustomSectionKind;
  tags?: string[];
  slides: CustomMediaSlide[];
  externalUrl?: string;
  createdAt?: string;
}

/**
 * Unified JSON schema designed for a future WordPress / TikTok / Instagram-style
 * visual Admin Panel. Pushing media & updating `public/content/portfolio-content.json`
 * automatically publishes new projects, videos, presentations, and custom sections
 * without editing React code.
 */
export interface PortfolioCMSPayload {
  schemaVersion: number;
  updatedAt: string;
  /** IDs of built-in items hidden/removed from future Admin Panel */
  hiddenItemIds: string[];
  /** Built-in section IDs hidden from future Admin Panel */
  hiddenSectionIds: string[];
  /** Optional custom ordering per section/group for drag-and-drop future Admin */
  itemOrder: Record<string, string[]>;
  extraTemoSoundChapters: TemoSoundChapter[];
  extraMotionVideos: MotionVideoProject[];
  extraInteractiveKits: InteractiveKitProject[];
  extraTimelineEntries: TimelineEntry[];
  customSections: CustomSectionBlock[];
}
