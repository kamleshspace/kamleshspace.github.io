import { useEffect, useRef } from "react";
import { getDevicePerfProfile } from "../utils/deviceTier";

interface ScrollStoryMeshBackdropProps {
  theme: "dark" | "light";
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const CHAPTER_MARKERS = [
  { label: "01 · AI PROMPT", colorKey: "violet" as const },
  { label: "02 · TEMOSOUND", colorKey: "cyan" as const },
  { label: "03 · BRAND KITS", colorKey: "amber" as const },
  { label: "04 · MOTION", colorKey: "violet" as const },
  { label: "05 · UI / UX", colorKey: "cyan" as const },
  { label: "06 · 3D ARENA", colorKey: "amber" as const },
];

const BOX_VERTS: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

const BOX_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Pure Scroll-Driven 3D Storytelling Tunnel & Perspective Floor.
 * - Starts smoothly from below the top Hero computer-desk model's base/feet.
 * - ZERO automatic video-like playback: 100% of Z travel, ring rotation,
 *   perspective surge, and wireframe tilt react directly to user scroll/touch.
 * - Scrolling down flies forward into the 3D creative world; scrolling up rewinds it.
 */
export function ScrollStoryMeshBackdrop({ theme }: ScrollStoryMeshBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const perf = getDevicePerfProfile();
    const prefersReduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

    const renderDpr =
      perf.tier === "lite" ? 1 : Math.min(perf.nativeDpr, perf.tier === "ultra" ? 1.75 : 1.5);

    let width = window.innerWidth;
    let height = window.innerHeight;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * renderDpr));
      canvas.height = Math.max(1, Math.floor(height * renderDpr));
      ctx.setTransform(renderDpr, 0, 0, renderDpr, 0, 0);
    };
    handleResize();

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let rafId = 0;
    let isLooping = false;

    const project3D = (
      wx: number,
      wy: number,
      wz: number,
      yaw: number,
      pitch: number,
      roll: number,
      focal: number,
      vanishY: number
    ) => {
      // Yaw around Y
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const x1 = wx * cy - wz * sy;
      const z1 = wx * sy + wz * cy;

      // Pitch around X
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const y2 = wy * cp - z1 * sp;
      const z2 = wy * sp + z1 * cp;

      // Roll around Z (dynamic scroll bank)
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const x3 = x1 * cr - y2 * sr;
      const y3 = x1 * sr + y2 * cr;

      const depth = z2 + focal * 0.45;
      if (depth <= 35) return null;
      const scale = focal / depth;
      return {
        x: width * 0.5 + x3 * scale,
        y: height * vanishY + y3 * scale,
        scale,
        depth,
      };
    };

    const drawScene = () => {
      const prevSmooth = smoothScrollY;
      smoothScrollY += (targetScrollY - smoothScrollY) * (prefersReduced ? 1 : 0.16);
      const deltaScroll = smoothScrollY - prevSmooth;
      scrollVelocity = scrollVelocity * 0.8 + deltaScroll * 0.2;

      smoothPtrX += (pointerX - smoothPtrX) * 0.1;
      smoothPtrY += (pointerY - smoothPtrY) * 0.1;

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - height,
        height * 1.2
      );
      const progress = Math.max(0, Math.min(1, smoothScrollY / maxScroll));

      // Anchor origin beneath Hero computer-desk model's base/feet
      const heroEl = document.getElementById("hero");
      const heroH = heroEl ? heroEl.offsetHeight : height;
      // Visible slightly from bottom edge of Hero model feet, full clarity as user scrolls down
      const revealAlpha = smoothstep(heroH * 0.08, heroH * 0.68, smoothScrollY);

      ctx.clearRect(0, 0, width, height);

      if (revealAlpha > 0.005) {
        const isDark = themeRef.current === "dark";
        const speedNorm = Math.min(1, Math.abs(scrollVelocity) / 28);
        const focal = Math.max(460, Math.min(width, height) * 0.85) * (1 + speedNorm * 0.12);

        // Vanishing point starts lower (under Hero model's feet) and rises into full 3D tunnel on scroll
        const vanishY = 0.78 - smoothstep(0, 0.25, progress) * 0.28;

        // 100% Scroll-Driven 3D Camera Angles (NO time loop!)
        const camYaw = Math.sin(progress * Math.PI * 3.0) * 0.28 + smoothPtrX * 0.16;
        const camPitch =
          0.16 + Math.cos(progress * Math.PI * 2.2) * 0.1 + smoothPtrY * 0.09;
        const camRoll = Math.max(-0.2, Math.min(0.2, scrollVelocity * 0.0032));

        // Pure scroll distance drives Z travel (scroll down = fly forward, scroll up = fly backward)
        const scrollTravel = smoothScrollY * 1.45;

        const cViolet = isDark ? "196, 129, 255" : "109, 40, 217";
        const cCyan = isDark ? "56, 189, 248" : "2, 132, 199";
        const cAmber = isDark ? "245, 158, 11" : "180, 83, 9";

        ctx.save();
        ctx.globalAlpha = revealAlpha * (isDark ? 0.52 : 0.42);

        // =========================================================================
        // A. 3D PERSPECTIVE FLOOR & CEILING CORRIDOR (Starts below Hero model feet!)
        // =========================================================================
        const tunnelDepth = 1500;
        const ringSpacing = 125;
        const ringCount = Math.floor(tunnelDepth / ringSpacing);
        const halfW = Math.min(920, Math.max(440, width * 0.64));
        const floorY = height < 680 ? 220 : 285;
        const ceilY = -(height < 680 ? 235 : 300);
        const wavePhase = progress * Math.PI * 8;

        // 1) Perspective longitudinal rails rushing past viewer directly with scroll
        const lanes = perf.tier === "lite" ? 7 : 11;
        for (let l = 0; l < lanes; l++) {
          const u = l / (lanes - 1);
          const lx = (u - 0.5) * halfW * 2.2;
          const isOuter = l === 0 || l === lanes - 1 || l === 1 || l === lanes - 2;

          ctx.lineWidth = isOuter ? 1.6 : 1.05;
          ctx.strokeStyle =
            l % 2 === 0
              ? `rgba(${cCyan}, ${isOuter ? 0.52 : 0.28})`
              : `rgba(${cViolet}, ${isOuter ? 0.52 : 0.28})`;

          ctx.beginPath();
          let started = false;
          const steps = perf.tier === "lite" ? 10 : 14;
          for (let s = 0; s <= steps; s++) {
            const sz = (s / steps) * tunnelDepth - 80;
            const sy =
              floorY +
              Math.sin((sz + scrollTravel) * 0.0065 + u * Math.PI * 2 + wavePhase * 0.35) * 42;
            const p = project3D(lx, sy, sz, camYaw, camPitch, camRoll, focal, vanishY);
            if (!p) {
              started = false;
              continue;
            }
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();

          // Subtle mirrored upper ceiling rails along outer edges for true 3D room depth
          if (isOuter) {
            ctx.beginPath();
            started = false;
            for (let s = 0; s <= steps; s++) {
              const sz = (s / steps) * tunnelDepth - 80;
              const sy =
                ceilY - Math.cos((sz + scrollTravel) * 0.0055 + u * Math.PI) * 32;
              const p = project3D(lx, sy, sz, camYaw, camPitch, camRoll, focal, vanishY);
              if (!p) {
                started = false;
                continue;
              }
              if (!started) {
                ctx.moveTo(p.x, p.y);
                started = true;
              } else {
                ctx.lineTo(p.x, p.y);
              }
            }
            ctx.stroke();
          }
        }

        // 2) Cross-section 3D Portal Rings & Floor Ribs rushing forward with scrollTravel!
        for (let r = 0; r < ringCount; r++) {
          const zWrapped =
            (((r * ringSpacing - (scrollTravel % tunnelDepth)) + tunnelDepth) % tunnelDepth) -
            80;
          const depthRatio = 1 - Math.max(0, Math.min(1, (zWrapped + 80) / tunnelDepth));
          if (depthRatio <= 0.04) continue;

          // Floor rib connecting across width
          ctx.lineWidth = 1 + depthRatio * 1.1;
          ctx.strokeStyle =
            r % 3 === 0
              ? `rgba(${cAmber}, ${0.2 + depthRatio * 0.45})`
              : `rgba(${cViolet}, ${0.18 + depthRatio * 0.42})`;
          ctx.beginPath();
          let ribStarted = false;
          const ribSegs = perf.tier === "lite" ? 8 : 12;
          for (let k = 0; k <= ribSegs; k++) {
            const u = k / ribSegs;
            const rx = (u - 0.5) * halfW * 2.2;
            const ry =
              floorY +
              Math.sin((zWrapped + scrollTravel) * 0.0065 + u * Math.PI * 2 + wavePhase * 0.35) *
                42;
            const p = project3D(rx, ry, zWrapped, camYaw, camPitch, camRoll, focal, vanishY);
            if (!p) {
              ribStarted = false;
              continue;
            }
            if (!ribStarted) {
              ctx.moveTo(p.x, p.y);
              ribStarted = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();

          // Large Rotating Polygonal 3D Portal Frames every 2nd ring (spins with scroll!)
          if (r % 2 === 0) {
            const sides = 8;
            const polyRadius = halfW * 0.88;
            const twistAngle = progress * Math.PI * 6 + r * 0.42;

            ctx.lineWidth = 1.2 + depthRatio * 1.4;
            ctx.strokeStyle =
              r % 4 === 0
                ? `rgba(${cCyan}, ${0.18 + depthRatio * 0.55})`
                : `rgba(${cViolet}, ${0.15 + depthRatio * 0.48})`;

            ctx.beginPath();
            let polyStarted = false;
            let firstPt: { x: number; y: number } | null = null;
            for (let s = 0; s < sides; s++) {
              const a = (s / sides) * Math.PI * 2 + twistAngle;
              const px = Math.cos(a) * polyRadius;
              const py = Math.sin(a) * (polyRadius * 0.62);
              const pt = project3D(px, py, zWrapped, camYaw, camPitch, camRoll, focal, vanishY);
              if (!pt) continue;
              if (!polyStarted) {
                ctx.moveTo(pt.x, pt.y);
                firstPt = pt;
                polyStarted = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            }
            if (polyStarted && firstPt) {
              ctx.lineTo(firstPt.x, firstPt.y);
            }
            ctx.stroke();
          }
        }

        // =========================================================================
        // B. SCROLL-LOCKED 3D SKILL MONOLITH CUBES ON LEFT/RIGHT CORRIDOR EDGES
        // =========================================================================
        const loopSpan = 1320;
        const cubeStep = loopSpan / CHAPTER_MARKERS.length;
        const activeCount =
          perf.tier === "lite" ? 4 : CHAPTER_MARKERS.length;

        for (let i = 0; i < activeCount; i++) {
          const marker = CHAPTER_MARKERS[i];
          const zCube =
            (((i * cubeStep - (scrollTravel * 0.85 % loopSpan)) + loopSpan) % loopSpan) - 60;
          const depthRatio = 1 - Math.max(0, Math.min(1, (zCube + 60) / loopSpan));
          if (depthRatio < 0.08) continue;

          const side = i % 2 === 0 ? -1 : 1;
          const edgeSpread = width < 640 ? width * 0.44 : Math.min(590, width * 0.41);
          const cx = side * edgeSpread + Math.sin(progress * Math.PI * 4 + i) * 45;
          const cy = Math.cos(progress * Math.PI * 3.5 + i * 1.3) * 145;

          const size = (width < 640 ? 28 : 44) * (0.9 + speedNorm * 0.22);
          const spinY = progress * Math.PI * 8 + i * 0.9;
          const spinX = progress * Math.PI * 4 + i * 0.5;
          const cy1 = Math.cos(spinY);
          const sy1 = Math.sin(spinY);
          const cx1 = Math.cos(spinX);
          const sx1 = Math.sin(spinX);

          const projected = BOX_VERTS.map((v) => {
            // Local cube 3D rotation locked directly to scroll progress
            const vx = v.x * size;
            const vy0 = v.y * size;
            const vz0 = v.z * size;
            const rx = vx * cy1 - vz0 * sy1;
            const rz = vx * sy1 + vz0 * cy1;
            const ry = vy0 * cx1 - rz * sx1;
            const rz2 = vy0 * sx1 + rz * cx1;
            return project3D(
              cx + rx,
              cy + ry,
              zCube + rz2,
              camYaw,
              camPitch,
              camRoll,
              focal,
              vanishY
            );
          });

          const rgb =
            marker.colorKey === "amber"
              ? cAmber
              : marker.colorKey === "cyan"
              ? cCyan
              : cViolet;
          ctx.lineWidth = 1.4 + depthRatio * 1.1;
          ctx.strokeStyle = `rgba(${rgb}, ${0.28 + depthRatio * 0.65})`;
          ctx.beginPath();
          for (const [e0, e1] of BOX_EDGES) {
            const p0 = projected[e0];
            const p1 = projected[e1];
            if (!p0 || !p1) continue;
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
          }
          ctx.stroke();

          // Label floating beside nearest 3D skill monoliths
          const center = project3D(cx, cy, zCube, camYaw, camPitch, camRoll, focal, vanishY);
          if (center && width >= 640 && depthRatio > 0.35) {
            ctx.font = `700 ${Math.round(Math.max(10, 12.5 * center.scale))}px "Space Grotesk", sans-serif`;
            ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.85, depthRatio * 0.9)})`;
            ctx.textAlign = side < 0 ? "left" : "right";
            ctx.fillText(marker.label, center.x + side * 20, center.y - 6);
          }
        }

        ctx.restore();
      }

      // Stop animation loop once scroll momentum & pointer settle completely (zero idle video drift!)
      const isSettled =
        Math.abs(targetScrollY - smoothScrollY) < 0.25 &&
        Math.abs(scrollVelocity) < 0.08 &&
        Math.abs(pointerX - smoothPtrX) < 0.003 &&
        Math.abs(pointerY - smoothPtrY) < 0.003;

      if (!prefersReduced && !isSettled) {
        rafId = window.requestAnimationFrame(drawScene);
      } else {
        isLooping = false;
      }
    };

    const wakeLoop = () => {
      if (prefersReduced) {
        drawScene();
        return;
      }
      if (!isLooping) {
        isLooping = true;
        rafId = window.requestAnimationFrame(drawScene);
      }
    };

    const onScroll = () => {
      targetScrollY = window.scrollY;
      wakeLoop();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (width <= 0 || height <= 0) return;
      pointerX = (e.clientX / width - 0.5) * 2;
      pointerY = (e.clientY / height - 0.5) * 2;
      wakeLoop();
    };

    const onResize = () => {
      handleResize();
      wakeLoop();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    // Initial render
    drawScene();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
