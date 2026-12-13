import { useEffect, useState } from "react";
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
import { PortfolioContentProvider } from "./hooks/usePortfolioContent";
import { getDevicePerfProfile } from "./utils/deviceTier";

gsap.registerPlugin(ScrollTrigger);

function getSystemTheme(): "dark" | "light" {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function App() {
  const [characterReady, setCharacterReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(12);
  const [manualThemeOverride, setManualThemeOverride] = useState<boolean>(() => {
    return window.localStorage.getItem("ks-theme-manual") === "1";
  });
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const isManual = window.localStorage.getItem("ks-theme-manual") === "1";
    const saved = window.localStorage.getItem("ks-theme");
    if (isManual && (saved === "light" || saved === "dark")) {
      return saved;
    }
    return getSystemTheme();
  });

  // Sync HTML data-theme & react to device/system Light/Dark changes automatically unless overridden
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (manualThemeOverride || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onSystemChange = (e: MediaQueryListEvent) => {
      setTheme(e.matches ? "light" : "dark");
    };
    mq.addEventListener("change", onSystemChange);
    return () => mq.removeEventListener("change", onSystemChange);
  }, [manualThemeOverride]);

  const handleToggleTheme = () => {
    setManualThemeOverride(true);
    window.localStorage.setItem("ks-theme-manual", "1");
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem("ks-theme", next);
      return next;
    });
  };

  useEffect(() => {
    getDevicePerfProfile();
    const t1 = window.setTimeout(() => setLoadProgress((p) => Math.max(p, 78)), 140);
    const t2 = window.setTimeout(() => {
      setLoadProgress(100);
      setCharacterReady(true);
    }, 380);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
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

      lenis.on("scroll", ScrollTrigger.update);
      rafTick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafTick);
      gsap.ticker.lagSmoothing(0);
    }

    if (!isTouch && !prefersReduced) {
      const sections = gsap.utils.toArray<HTMLElement>("section.section-shell");
      sections.forEach((sec) => {
        gsap.fromTo(
          sec,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sec,
              start: "top 90%",
              once: true,
            },
          }
        );
      });
    }

    return () => {
      if (rafTick) gsap.ticker.remove(rafTick);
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

        <Navbar theme={theme} onToggleTheme={handleToggleTheme} />

        <main className="relative z-10">
          <HeroSection
            onCharacterLoaded={() => setCharacterReady(true)}
            onCharacterProgress={setLoadProgress}
          />
          <WhatIDoSection />
          <TemoSound3DShowcase />
          <ProjectsShowcase />
          <ExperienceSection />
          <TechStack3D />
          <CreativeLab3D />
          <GrowthVision3D />
          <DynamicSections />
          <ContactSection />
        </main>
      </div>
    </PortfolioContentProvider>
  );
}

export default App;
