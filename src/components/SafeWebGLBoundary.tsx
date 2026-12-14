import { Component, type ErrorInfo, type ReactNode } from "react";

let cachedWebGLSupport: boolean | null = null;

/**
 * Checks whether the current browser/device supports WebGL without leaking an active context.
 */
export function isWebGLSupported(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) {
      cachedWebGLSupport = false;
      return false;
    }
    const loseExt = (gl as WebGLRenderingContext).getExtension?.("WEBGL_lose_context");
    loseExt?.loseContext();
    cachedWebGLSupport = true;
    return true;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

interface SafeWebGLBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface SafeWebGLBoundaryState {
  hasError: boolean;
}

/**
 * Isolates WebGL / Three.js Canvas rendering errors so low-RAM phones, Smart TVs,
 * or WebGL-disabled browsers never crash the rest of the portfolio page.
 */
export class SafeWebGLBoundary extends Component<
  SafeWebGLBoundaryProps,
  SafeWebGLBoundaryState
> {
  state: SafeWebGLBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SafeWebGLBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Graceful silent fallback handled in render()
  }

  render() {
    if (this.state.hasError || !isWebGLSupported()) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}
