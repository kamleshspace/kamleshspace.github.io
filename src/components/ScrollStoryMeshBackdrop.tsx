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

const SKILL_BEACONS = [
  { label: "AI PROMPT", zBase: 140, angle: 0.2, radius: 340, colorKey: "violet" as const },
  { label: "BRAND ID", zBase: 320, angle: 1.45, radius: 360, colorKey: "amber" as const },
  { label: "TEMOSOUND", zBase: 510, angle: 2.75, radius: 330, colorKey: "cyan" as const },
  { label: "MOTION REELS", zBase: 700, angle: 4.05, radius: 370, colorKey: "violet" as const },
  { label: "UI/UX SYSTEMS", zBase: 890, angle: 5.2, radius: 345, colorKey: "cyan" as const },
  { label: "CREATIVE 3D", zBase: 1080, angle: 0.85, radius: 355, colorKey: "amber" as const },
];

// Unit octahedron geometry for crisp 3D wireframe skill crystals
const OCTA_VERTS: Vec3[] = [
  { x: 0, y: 1, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 0, z: -1 },
  { x: 0, y: -1, z: 0 },
];

const OCTA_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Scroll-driven 3D storytelling mesh backdrop rendered behind <main>.
 * Starts invisibly veiled at the top Hero section (leaving Hero 100% untouched)
 * and glides into view as the visitor scrolls down through Kamlesh's skills & work.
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

    const cols = perf.tier === "lite" ? 13 : perf.tier === "balanced" ? 16 : 20;
    const rows = perf.tier === "lite" ? 9 : perf.tier === "balanced" ? 11 : 13;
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

    let smoothScrollY = window.scrollY;
    let targetScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (width <= 0 || height <= 0) return;
      pointerX = (e.clientX / width - 0.5) * 2;
      pointerY = (e.clientY / height - 0.5) * 2;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", handleResize);

    const project = (
      wx: number,
      wy: number,
      wz: number,
      yaw: number,
      pitch: number,
      focal: number
    ) => {
      // Yaw around Y
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const rx = wx * cy - wz * sy;
      const rz1 = wx * sy + wz * cy;

      // Pitch around X
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const ry = wy * cp - rz1 * sp;
      const rz = wy * sp + rz1 * cp;

      const depth = rz + focal;
      if (depth <= 40) return null;
      const scale = focal / depth;
      return {
        x: width * 0.5 + rx * scale,
        y: height * 0.52 + ry * scale,
        scale,
        depth,
      };
    };

    let rafId = 0;
    const startTs = performance.now();

    const renderFrame = (now: number) => {
      const t = (now - startTs) * 0.001;
      const prevSmooth = smoothScrollY;
      smoothScrollY += (targetScrollY - smoothScrollY) * (prefersReduced ? 1 : 0.12);
      const instVel = smoothScrollY - prevSmooth;
      scrollVelocity = scrollVelocity * 0.86 + instVel * 0.14;

      smoothPtrX += (pointerX - smoothPtrX) * 0.07;
      smoothPtrY += (pointerY - smoothPtrY) * 0.07;

      const maxScroll = Math.max(
        document.documentElement.scrollHeight - height,
        height * 1.2
      );
      const progress = Math.max(0, Math.min(1, smoothScrollY / maxScroll));

      // Keep top Hero completely clean & untouched; reveal 3D scroll mesh smoothly below Hero
      const heroEl = document.getElementById("hero");
      const heroThreshold = heroEl
        ? Math.max(220, heroEl.offsetHeight * 0.58)
        : Math.max(260, height * 0.55);
      const revealAlpha = smoothstep(
        heroThreshold * 0.82,
        heroThreshold * 1.42,
        smoothScrollY
      );

      ctx.clearRect(0, 0, width, height);

      if (revealAlpha > 0.005) {
        const isDark = themeRef.current === "dark";
        const focal = Math.max(540, Math.min(width, height) * 0.92);
        const gridW = Math.min(1380, Math.max(820, width * 1.15));
        const gridD = 1280;

        // Scroll drives camera yaw, gentle 3D banking pitch & continuous depth fly-through
        const velBoost = Math.max(-0.22, Math.min(0.22, scrollVelocity * 0.0045));
        const camYaw =
          Math.sin(progress * Math.PI * 2.1) * 0.24 + smoothPtrX * 0.14;
        const camPitch =
          0.34 +
          Math.cos(progress * Math.PI * 1.6) * 0.09 +
          smoothPtrY * 0.08 +
          velBoost;

        // Storytelling phase blends across scroll progress:
        // Phase A (0..0.4): Neural AI wave -> Phase B (0.35..0.75): TemoSound radial ripples -> Phase C (0.7..1): Architectural facets
        const phaseSound = smoothstep(0.18, 0.52, progress) * (1 - smoothstep(0.66, 0.92, progress));
        const phaseArch = smoothstep(0.56, 0.92, progress);
        const flyOffset = progress * 1650 + (prefersReduced ? 0 : t * 22);

        const baseOpacity = isDark ? 0.38 : 0.3;
        ctx.save();
        ctx.globalAlpha = revealAlpha * baseOpacity;

        const meshColor = isDark ? "196, 129, 255" : "109, 40, 217";
        const accentCyan = isDark ? "56, 189, 248" : "2, 132, 199";
        const accentAmber = isDark ? "245, 158, 11" : "180, 83, 9";

        // 1. Compute 3D perspective storytelling terrain mesh
        const pts: ({ x: number; y: number; scale: number; depth: number } | null)[][] = [];
        for (let r = 0; r < rows; r++) {
          const rowArr: ({ x: number; y: number; scale: number; depth: number } | null)[] = [];
          const vr = r / (rows - 1);
          // Wrap Z smoothly with flyOffset so mesh endlessly travels past viewer on scroll
          const rawZ = ((vr * gridD - (flyOffset % (gridD / (rows - 1)))) + gridD) % gridD;
          const worldZ = rawZ - 140;

          for (let c = 0; c < cols; c++) {
            const vc = c / (cols - 1);
            const worldX = (vc - 0.5) * gridW;

            // Morphing Y height combines AI wave + TemoSound concentric frequency rings + Architectural UI steps
            const neuralY =
              Math.sin(vc * Math.PI * 3.2 + progress * 8 + t * 0.7) * 52 +
              Math.cos((worldZ + flyOffset) * 0.0085) * 44;

            const radialDist = Math.hypot(worldX, worldZ - 420);
            const soundY = Math.sin(radialDist * 0.022 - progress * 16 - t * 1.4) * 76;

            const facetY =
              (Math.abs(((c + r) % 4) - 1.5) - 0.75) * 42 +
              Math.sin(vc * Math.PI * 2 + progress * 5) * 28;

            const waveY =
              neuralY * (1 - phaseSound * 0.65 - phaseArch * 0.75) +
              soundY * phaseSound +
              facetY * phaseArch;

            const worldY = 175 + waveY - Math.sin(progress * Math.PI) * 35;
            rowArr.push(project(worldX, worldY, worldZ, camYaw, camPitch, focal));
          }
          pts.push(rowArr);
        }

        // Draw smooth longitudinal & transverse 3D mesh ribbons (skip wrap-around seam rows)
        ctx.lineWidth = perf.tier === "ultra" ? 1.15 : 1;
        for (let r = 0; r < rows; r++) {
          const depthRatio = 1 - r / rows;
          const alpha = Math.max(0.08, Math.min(0.85, 0.2 + depthRatio * 0.65));
          ctx.strokeStyle =
            r % 3 === 0
              ? `rgba(${accentCyan}, ${alpha})`
              : `rgba(${meshColor}, ${alpha * 0.85})`;
          ctx.beginPath();
          let started = false;
          for (let c = 0; c < cols; c++) {
            const p = pts[r][c];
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

        for (let c = 0; c < cols; c++) {
          ctx.strokeStyle =
            c % 4 === 0
              ? `rgba(${accentAmber}, 0.42)`
              : `rgba(${meshColor}, 0.34)`;
          ctx.beginPath();
          for (let r = 0; r < rows - 1; r++) {
            const p1 = pts[r][c];
            const p2 = pts[r + 1][c];
            if (!p1 || !p2) continue;
            // Avoid connecting across the Z wrap-around seam
            if (Math.abs(p1.depth - p2.depth) > gridD * 0.45) continue;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
          }
          ctx.stroke();
        }

        // 2. Orbiting 3D Skill Crystal Beacons along the scroll corridor
        const loopLen = 1140;
        const crystalSpin = progress * Math.PI * 5 + (prefersReduced ? 0 : t * 0.55);

        const activeBeacons =
          perf.tier === "lite" ? SKILL_BEACONS.filter((_, idx) => idx % 2 === 0) : SKILL_BEACONS;

        for (let bIdx = 0; bIdx < activeBeacons.length; bIdx++) {
          const b = activeBeacons[bIdx];
          const zCycle =
            (((b.zBase - flyOffset * 0.65) % loopLen) + loopLen) % loopLen - 60;
          const orbAngle = b.angle + progress * Math.PI * 2.4 + t * 0.14;
          const sideSign = bIdx % 2 === 0 ? 1 : -1;
          const bx = Math.cos(orbAngle) * b.radius * sideSign + sideSign * (width > 900 ? 180 : 60);
          const by = -90 + Math.sin(orbAngle * 1.4 + bIdx) * 145;

          const centerProj = project(bx, by, zCycle, camYaw, camPitch, focal);
          if (!centerProj) continue;

          const size = (width < 640 ? 28 : 38) * (0.95 + Math.sin(t + bIdx) * 0.08);
          const spinA = crystalSpin + bIdx * 0.8;
          const ca = Math.cos(spinA);
          const sa = Math.sin(spinA);

          const projectedVerts = OCTA_VERTS.map((v) => {
            const vx = (v.x * ca - v.z * sa) * size;
            const vz = (v.x * sa + v.z * ca) * size;
            const vy = v.y * size * 1.25;
            return project(bx + vx, by + vy, zCycle + vz, camYaw, camPitch, focal);
          });

          const rgb =
            b.colorKey === "amber"
              ? accentAmber
              : b.colorKey === "cyan"
              ? accentCyan
              : meshColor;
          const nodeAlpha = Math.max(0.18, Math.min(0.95, 1.15 - zCycle / loopLen));

          ctx.strokeStyle = `rgba(${rgb}, ${nodeAlpha})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          for (const [i0, i1] of OCTA_EDGES) {
            const p0 = projectedVerts[i0];
            const p1 = projectedVerts[i1];
            if (!p0 || !p1) continue;
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
          }
          ctx.stroke();

          // Connect skill crystal softly down to the horizon axis
          ctx.fillStyle = `rgba(${rgb}, ${nodeAlpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(centerProj.x, centerProj.y, Math.max(1.8, 3.2 * centerProj.scale), 0, Math.PI * 2);
          ctx.fill();

          if (width >= 640 && centerProj.scale > 0.58) {
            ctx.font = `600 ${Math.round(Math.max(9, 12 * centerProj.scale))}px "Space Grotesk", sans-serif`;
            ctx.fillStyle = `rgba(${rgb}, ${nodeAlpha * 0.85})`;
            ctx.fillText(b.label, centerProj.x + 14 * centerProj.scale, centerProj.y + 4);
          }
        }

        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
