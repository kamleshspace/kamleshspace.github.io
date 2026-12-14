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
import { ScrollStoryMeshBackdrop } from "./components/ScrollStoryMeshBackdrop";
import { PortfolioContentProvider } from "./hooks/usePortfolioContent";
import { getDevicePerfProfile } from "./utils/deviceTier";

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [characterReady, setCharacterReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(12);
  // Always open in Dark Mode by default; user can switch to Light Mode anytime via toggle
  const [theme, setTheme] = useState<"dark" | "light">("dark");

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

    if (!prefersReduced) {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("section.section-shell")
      );

      const headings = Array.from(
        document.querySelectorAll<HTMLElement>("section.section-shell h2, section.section-shell h3")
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

      headings.forEach((hd) => {
        const rect = hd.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.92) {
          hd.dataset.heading3d = "wait";
        } else {
          hd.dataset.heading3d = "done";
        }
      });

      let lastScrollY = window.scrollY;
      let isScrollingDown = false;
      const flipTimers: number[] = [];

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
            flipTimers.push(timer);
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px -4% 0px" }
      );

      const triggerDownwardHeadingFlips = () => {
        const currY = window.scrollY;
        const delta = currY - lastScrollY;
        if (Math.abs(delta) > 0.5) {
          isScrollingDown = delta > 0;
          lastScrollY = currY;
        }
        if (!isScrollingDown) return;

        const vh = window.innerHeight || document.documentElement.clientHeight;
        headings.forEach((hd) => {
          if (hd.dataset.heading3d !== "wait") return;
          const rect = hd.getBoundingClientRect();
          // Skip past off-screen headings above viewport during fast anchor jumps
          if (rect.bottom < 0) {
            hd.dataset.heading3d = "done";
            return;
          }
          // Trigger once when scrolling downward and heading enters visible frame from below
          if (rect.top <= vh * 0.85 && rect.bottom >= 16) {
            hd.dataset.heading3d = "flip";
            const doneTimer = window.setTimeout(() => {
              hd.dataset.heading3d = "done";
            }, 1350);
            flipTimers.push(doneTimer);
          }
        });
      };

      const onNativeScroll = () => triggerDownwardHeadingFlips();
      const onWheelDir = (e: WheelEvent) => {
        if (Math.abs(e.deltaY) > 1) {
          isScrollingDown = e.deltaY > 0;
        }
      };

      window.addEventListener("scroll", onNativeScroll, { passive: true });
      window.addEventListener("wheel", onWheelDir, { passive: true });
      lenis?.on("scroll", triggerDownwardHeadingFlips);

      sections.forEach((sec) => {
        if (sec.dataset.scroll3d === "wait") {
          io.observe(sec);
        }
      });

      return () => {
        window.removeEventListener("scroll", onNativeScroll);
        window.removeEventListener("wheel", onWheelDir);
        flipTimers.forEach((t) => window.clearTimeout(t));
        if (rafTick) gsap.ticker.remove(rafTick);
        lenis?.destroy();
        io.disconnect();
        ScrollTrigger.getAll().forEach((st) => st.kill());
      };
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
        <ScrollStoryMeshBackdrop theme={theme} />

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
