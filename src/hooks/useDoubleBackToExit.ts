import { useEffect, useRef } from "react";
import { isOverlayHistoryActive } from "./useOverlayHistoryBack";

/**
 * Prevents accidental single Back-button exit from the mobile/tablet home screen.
 * First Back press on home keeps user on the page and shows "Please press back again to exit.";
 * a second Back press within 2.2 seconds exits cleanly.
 */
export function useDoubleBackToExit(onPromptChange: (visible: boolean) => void) {
  const onPromptRef = useRef(onPromptChange);
  onPromptRef.current = onPromptChange;

  const lastBackAtRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);
  const exitingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ensureGuardArmed = () => {
      if (exitingRef.current || isOverlayHistoryActive()) return;
      try {
        const st =
          window.history.state && typeof window.history.state === "object"
            ? (window.history.state as Record<string, unknown>)
            : {};
        if (st.ksOverlay || st.ksHomeGuard) return;

        if (!st.ksHomeBase) {
          window.history.replaceState({ ...st, ksHomeBase: true }, "");
        }
        window.history.pushState({ ksHomeBase: true, ksHomeGuard: true }, "");
      } catch {
        // Ignore history restrictions in sandboxed environments
      }
    };

    ensureGuardArmed();

    // Re-ensure guard right on first user interaction (satisfies mobile Chrome user-activation rule)
    const armOnInteract = () => ensureGuardArmed();
    window.addEventListener("pointerdown", armOnInteract, { passive: true });
    window.addEventListener("keydown", armOnInteract, { passive: true });

    const onPopState = (ev: PopStateEvent) => {
      if (exitingRef.current) return;

      const st =
        ev.state && typeof ev.state === "object"
          ? (ev.state as Record<string, unknown>)
          : {};

      // Never intercept if an overlay just closed cleanly onto ksHomeGuard or another overlay is active
      if (isOverlayHistoryActive() || st.ksHomeGuard || st.ksOverlay) {
        return;
      }

      const now = performance.now();
      if (now - lastBackAtRef.current <= 2200) {
        exitingRef.current = true;
        if (hideTimerRef.current !== null) {
          window.clearTimeout(hideTimerRef.current);
          hideTimerRef.current = null;
        }
        onPromptRef.current(false);
        try {
          window.history.back();
        } catch {
          // Safe fallback
        }
        return;
      }

      // First back press on Home: stay on page, re-arm guard & display confirmation toast
      lastBackAtRef.current = now;
      ensureGuardArmed();
      onPromptRef.current(true);

      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = window.setTimeout(() => {
        onPromptRef.current(false);
        hideTimerRef.current = null;
      }, 2200);
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pointerdown", armOnInteract);
      window.removeEventListener("keydown", armOnInteract);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, []);
}
