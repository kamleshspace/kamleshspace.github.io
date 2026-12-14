import { useEffect, useRef } from "react";

let overlaySeq = 0;
let activeOverlayCount = 0;
let lastOverlayExitAt = 0;
const pendingBackTimers = new Map<string, { timer: number; token: string }>();

/** Used by Home double-back guard so closing an overlay never counts toward site exit */
export function isOverlayHistoryActive(): boolean {
  if (typeof performance === "undefined") return activeOverlayCount > 0;
  return activeOverlayCount > 0 || performance.now() - lastOverlayExitAt < 260;
}

/**
 * Synchronizes modal / overlay open state with browser & mobile hardware Back button history.
 * Uses a StrictMode-safe deferred pop cleanup so async popstate events never immediately close
 * freshly mounted overlays in React 18 StrictMode.
 */
export function useOverlayHistoryBack(
  isOpen: boolean,
  onClose: () => void,
  label: string
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const closedByPopRef = useRef(false);

  useEffect(() => {
    if (!isOpen || typeof window === "undefined") return;

    closedByPopRef.current = false;
    activeOverlayCount += 1;

    const getCurrentToken = (): string | undefined =>
      window.history.state && typeof window.history.state === "object"
        ? (window.history.state as { ksOverlay?: string }).ksOverlay
        : undefined;

    let token: string;
    const pending = pendingBackTimers.get(label);
    if (pending) {
      window.clearTimeout(pending.timer);
      pendingBackTimers.delete(label);
      token = pending.token;
    } else {
      token = `${label}-${++overlaySeq}`;
    }

    if (getCurrentToken() !== token) {
      try {
        const raw =
          window.history.state && typeof window.history.state === "object"
            ? { ...(window.history.state as Record<string, unknown>) }
            : {};
        // Remove ksHomeGuard from overlay entry so backing out lands cleanly back on ksHomeGuard
        delete raw.ksHomeGuard;
        window.history.pushState({ ...raw, ksOverlay: token }, "");
      } catch {
        activeOverlayCount = Math.max(0, activeOverlayCount - 1);
        return;
      }
    }

    const handlePopState = (ev: PopStateEvent) => {
      const activeToken =
        ev.state && typeof ev.state === "object"
          ? (ev.state as { ksOverlay?: string }).ksOverlay
          : undefined;
      if (activeToken !== token) {
        closedByPopRef.current = true;
        lastOverlayExitAt = performance.now();
        onCloseRef.current();
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      activeOverlayCount = Math.max(0, activeOverlayCount - 1);
      lastOverlayExitAt = performance.now();
      if (closedByPopRef.current) return;

      const timer = window.setTimeout(() => {
        pendingBackTimers.delete(label);
        if (getCurrentToken() === token) {
          lastOverlayExitAt = performance.now();
          try {
            window.history.back();
          } catch {
            // Safe fallback
          }
        }
      }, 35);

      pendingBackTimers.set(label, { timer, token });
    };
  }, [isOpen, label]);
}
