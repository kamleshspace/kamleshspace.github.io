import { Suspense, lazy, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Preloader } from "./components/Preloader";
import { CustomCursor } from "./components/CustomCursor";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { WhatIDoSection } from "./components/WhatIDoSection";
import { TemoSound3DShowcase } from "./components/TemoSound3DShowcase";
import { ProjectsShowcase } from "./components/ProjectsShowcase";
import { ExperienceSection } from "./components/ExperienceSection";
import { TechStack3D } from "./components/TechStack3D";
import { CreativeLab3D } from "./components/CreativeLab3D";
import { GrowthVision3D } from "./components/GrowthVision3D";
import { DynamicSections } from "./components/DynamicSections";
import { ContactSection } from "./components/ContactSection";
import { ScrollStoryMeshBackdrop } from "./components/ScrollStoryMeshBackdrop";
import { PortfolioContentProvider } from "./hooks/usePortfolioContent";
import { useDoubleBackToExit } from "./hooks/useDoubleBackToExit";
import { getDevicePerfProfile } from "./utils/deviceTier";
import { gameAudio } from "./utils/gameAudio";

gsap.registerPlugin(ScrollTrigger);

const HologramAvatarModal = lazy(() =>
  import("./components/HologramAvatarModal").then((m) => ({ default: m.HologramAvatarModal }))
);

export function App() {
  const [characterReady, setCharacterReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(12);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [exitToastVisible, setExitToastVisible] = useState(false);
  // Always open in Dark Mode by default; user can switch to Light Mode anytime via toggle
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const lenisRef = useRef<Lenis | null>(null);

  useDoubleBackToExit(setExitToastVisible);

  const handleOpenAvatar = () => {
    gameAudio.unlock();
    gameAudio.uiButtonClick();
    gameAudio.hologramIgnition();
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore speech pre-cancel fallback
    }
    setAvatarOpen(true);
  };

  const handleCloseAvatar = () => {
    gameAudio.stopGreetingTrack();
    gameAudio.hologramShutdown();
    setAvatarOpen(false);
  };

  useEffect(() => {
    if (avatarOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [avatarOpen]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    getDevicePerfProfile();
    const t1 = window.setTimeout(() => setLoadProgress((p) => Math.max(p, 78)), 140);
    const t2 = window.setTimeout(() => {
      setLoadProgress(100);
      setCharacterReady(true);
    }, 380);
    const t3 = window.setTimeout(() => {
      import("./components/HologramAvatarModal").catch(() => {});
    }, 850);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  // Smooth scrolling synced with GSAP ScrollTrigger on desktop; pure native 60fps momentum on touch mobile/tablet
  useEffect(() => {
    const perf = getDevicePerfProfile();
    const isTouch = perf.isTouch;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    let rafTick: ((time: number) => void) | null = null;

    if (!isTouch && !prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on("scroll", ScrollTrigger.update);
      rafTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafTick);
      gsap.ticker.lagSmoothing(0);
    }

    if (!prefersReduced) {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("section.section-shell")
      );

      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        // Mark sections below the initial viewport fold to animate in 3D once on scroll entry
        if (rect.top > window.innerHeight * 0.9) {
          sec.dataset.scroll3d = "wait";
        } else {
          sec.dataset.scroll3d = "done";
        }
      });

      const timers: number[] = [];

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const sec = entry.target as HTMLElement;
            io.unobserve(sec);
            if (sec.dataset.scroll3d === "done") return;

            sec.dataset.scroll3d = "enter";
            const timer = window.setTimeout(() => {
              sec.dataset.scroll3d = "done";
            }, 900);
            timers.push(timer);
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px -4% 0px" }
      );

      sections.forEach((sec) => {
        if (sec.dataset.scroll3d === "wait") {
          io.observe(sec);
        }
      });

      return () => {
        timers.forEach((t) => window.clearTimeout(t));
        if (rafTick) gsap.ticker.remove(rafTick);
        lenisRef.current = null;
        lenis?.destroy();
        io.disconnect();
        ScrollTrigger.getAll().forEach((st) => st.kill());
      };
    }

    return () => {
      if (rafTick) gsap.ticker.remove(rafTick);
      lenisRef.current = null;
      lenis?.destroy();
      ScrollTrigger.getAll().forEach((st) => st.kill());
    };
  }, []);

  return (
    <PortfolioContentProvider>
      <div className="theme-root relative min-h-screen bg-[#07050f] text-slate-100 selection:bg-purple-500/40 selection:text-white">
        <Preloader ready={characterReady} progress={loadProgress} />
        <CustomCursor />

        <div className="cosmic-backdrop" aria-hidden="true" />
        <div className="grid-overlay" aria-hidden="true" />
        <ScrollStoryMeshBackdrop theme={theme} />

        <Navbar theme={theme} onToggleTheme={handleToggleTheme} />

        <main className="relative z-10">
          <HeroSection
            onCharacterLoaded={() => setCharacterReady(true)}
            onCharacterProgress={setLoadProgress}
            onOpenAvatar={handleOpenAvatar}
          />
          <WhatIDoSection />
          <TemoSound3DShowcase />
          <ProjectsShowcase onOpenAvatar={handleOpenAvatar} />
          <ExperienceSection />
          <TechStack3D />
          <CreativeLab3D />
          <GrowthVision3D />
          <DynamicSections />
          <ContactSection />
        </main>

        <Suspense fallback={null}>
          {avatarOpen && (
            <HologramAvatarModal
              open={avatarOpen}
              theme={theme}
              onClose={handleCloseAvatar}
            />
          )}
        </Suspense>

        {exitToastVisible && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 left-1/2 z-[320] -translate-x-1/2 whitespace-nowrap rounded-full border px-5 py-2.5 text-xs sm:text-sm font-semibold backdrop-blur-xl transition-all ${
              theme === "light"
                ? "border-violet-400/40 bg-white/95 text-slate-900 shadow-[0_14px_36px_rgba(109,40,217,0.22)]"
                : "border-cyan-400/45 bg-[#0b0918]/95 text-white shadow-[0_14px_36px_rgba(0,0,0,0.65)]"
            }`}
          >
            Please press back again to exit.
          </div>
        )}
      </div>
    </PortfolioContentProvider>
  );
}

export default App;
