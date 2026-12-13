const warmedUrls = new Set<string>();

/**
 * Fetches the opening faststart range chunk (~512 KB) of an MP4 clip into the browser cache
 * so clicking Play starts playback immediately even on slower connections.
 */
export function prewarmVideoChunk(src: string, forceOnInteraction = false): void {
  if (!src || warmedUrls.has(src) || typeof window === "undefined") return;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (!forceOnInteraction && nav.connection?.saveData) return;

  warmedUrls.add(src);
  fetch(src, {
    headers: { Range: "bytes=0-524287" },
    credentials: "same-origin",
  }).catch(() => {
    warmedUrls.delete(src);
  });
}
