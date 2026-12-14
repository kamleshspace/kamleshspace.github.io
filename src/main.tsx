import { Component, type ErrorInfo, type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

class AppSafeBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Prevent unhandled blank white screen
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            background: "#07050f",
            color: "#f8fafc",
            fontFamily: "system-ui, sans-serif",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "8px" }}>
            Kamlesh Space Portfolio
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.95rem", marginBottom: "20px" }}>
            Something interrupted page rendering. Tap below to reload cleanly.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "10px 22px",
              borderRadius: "9999px",
              border: "1px solid rgba(56,189,248,0.5)",
              background: "linear-gradient(135deg, #7c3aed, #0284c7)",
              color: "#ffffff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reload Portfolio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Auto-recover once per session if a cached tab requests a superseded Vite chunk after deploy
window.addEventListener("vite:preloadError", () => {
  try {
    const key = "ks-chunk-recovered";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppSafeBoundary>
      <App />
    </AppSafeBoundary>
  </StrictMode>
);

// Production-only Service Worker so refreshes and low-internet visits reuse cached 3D models & images
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
  });
}
