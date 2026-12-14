const warmedUrls = new Set<string>();

/**
 * Fetches the opening faststart range chunk (~512 KB) of an MP4 clip into the browser cache
 * so clicking Play starts playback immediately while respecting slow 2G/3G & Save-Data connections.
 */
export function prewarmVideoChunk(src: string, forceOnInteraction = false): void {
  if (!src || warmedUrls.has(src) || typeof window === "undefined") return;

  const nav = navigator as Navigator & {
    connection?: { effectiveType?: string; saveData?: boolean };
  };
  const net = nav.connection?.effectiveType || "";
  const isSlowNet =
    Boolean(nav.connection?.saveData) || net === "slow-2g" || net === "2g" || net === "3g";

  if (!forceOnInteraction && isSlowNet) return;

  warmedUrls.add(src);
  fetch(src, {
    headers: { Range: "bytes=0-524287" },
    credentials: "same-origin",
  }).catch(() => {
    warmedUrls.delete(src);
  });
}
