import { useEffect, useRef } from "react";

let overlaySeq = 0;
const pendingBackTimers = new Map<string, { timer: number; token: string }>();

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
        const prevState =
          window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {};
        window.history.pushState({ ...prevState, ksOverlay: token }, "");
      } catch {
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
        onCloseRef.current();
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (closedByPopRef.current) return;

      const timer = window.setTimeout(() => {
        pendingBackTimers.delete(label);
        if (getCurrentToken() === token) {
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
