import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import { Compass, Flame, RotateCw, Sparkles as SparkleIcon, User } from "lucide-react";
import * as THREE from "three";
import { OWNER } from "../data/portfolioData";
import { Tilt3DCard } from "./Tilt3DCard";
import { getDevicePerfProfile } from "../utils/deviceTier";
import { SafeWebGLBoundary } from "./SafeWebGLBoundary";

type CoinViewMode = "auto" | "logo" | "portrait";

const GROWTH_PILLARS = [
  {
    icon: Flame,
    tag: "Passion",
    title: "Driven by Curiosity",
    desc: "Always excited to explore fresh creative techniques and turn new ideas into clean, expressive visual experiences.",
    color: "text-amber-300",
    border: "border-amber-400/25",
  },
  {
    icon: SparkleIcon,
    tag: "Next-Gen Craft",
    title: "VFX & Motion Exploration",
    desc: "Actively working on expanding into new creative areas like VFX and animations to bring even more cinematic energy to future projects.",
    color: "text-purple-300",
    border: "border-purple-400/25",
  },
  {
    icon: Compass,
    tag: "Mindset",
    title: "Constant Creative Growth",
    desc: "Every project is a step forward—sharpening visual hierarchy, storytelling rhythm, and attention to detail with every build.",
    color: "text-cyan-300",
    border: "border-cyan-400/25",
  },
];

function DualFaceKSMedallion({
  spinBoost,
  viewMode,
}: {
  spinBoost: number;
  viewMode: CoinViewMode;
}) {
  const coinRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const boostVelRef = useRef(0);

  useEffect(() => {
    if (spinBoost > 0) {
      boostVelRef.current = 7.5;
    }
  }, [spinBoost]);

  // Front Texture: Gold KS Brand Emblem
  const logoTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = getDevicePerfProfile().anisotropy;

    const paintBase = () => {
      if (!ctx) return;
      const g = ctx.createRadialGradient(512, 512, 40, 512, 512, 512);
      g.addColorStop(0, "#1d143a");
      g.addColorStop(0.7, "#0e0a1e");
      g.addColorStop(1, "#06040f");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 1024);

      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(512, 512, 474, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(196,129,255,0.45)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(512, 512, 434, 0, Math.PI * 2);
      ctx.stroke();
    };

    paintBase();
    const img = new Image();
    img.src = OWNER.logo;
    img.onload = () => {
      if (!ctx) return;
      paintBase();
      const pad = 195;
      ctx.drawImage(img, pad, pad, 1024 - pad * 2, 1024 - pad * 2);
      tex.needsUpdate = true;
    };

    return tex;
  }, []);

  // Back Texture: Unmodified Portrait Photo (aspect-preserving cover crop centered on face & upper body)
  const portraitTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = getDevicePerfProfile().anisotropy;

    const img = new Image();
    img.src = "./assets/kamlesh-portrait-seated.jpg";
    img.onload = () => {
      if (!ctx) return;
      ctx.fillStyle = "#0e0a1e";
      ctx.fillRect(0, 0, 1024, 1024);

      // Aspect-preserving square crop focused cleanly on upper body & face (no stretching)
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) * 0.5;
      const sy = Math.min(img.height - side, Math.max(0, img.height * 0.14));

      ctx.save();
      ctx.beginPath();
      ctx.arc(512, 512, 466, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, sx, sy, side, side, 46, 46, 932, 932);
      ctx.restore();

      // Subtle golden vignette frame around the circular portrait
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(512, 512, 474, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(512, 512, 456, 0, Math.PI * 2);
      ctx.stroke();

      tex.needsUpdate = true;
    };

    return tex;
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    boostVelRef.current = THREE.MathUtils.lerp(boostVelRef.current, 0, dt * 2.8);

    if (coinRef.current) {
      if (viewMode === "auto") {
        coinRef.current.rotation.y += (0.52 + boostVelRef.current) * dt;
      } else {
        const targetY = viewMode === "logo" ? 0 : Math.PI;
        // Shortest angular interpolation + spin boost
        if (boostVelRef.current > 0.25) {
          coinRef.current.rotation.y += boostVelRef.current * dt;
        } else {
          const current = coinRef.current.rotation.y % (Math.PI * 2);
          const diff = ((targetY - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          coinRef.current.rotation.y += diff * Math.min(1, dt * 4.5);
        }
      }
      coinRef.current.rotation.x = Math.sin(t * 0.9) * 0.08;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += dt * (0.7 + boostVelRef.current * 0.35);
      ringARef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.6) * 0.15;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * (0.55 + boostVelRef.current * 0.3);
      ringBRef.current.rotation.y = Math.cos(t * 0.5) * 0.25;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.32}>
      <group>
        {/* 3D Gold-Beveled Medallion: Front = KS Logo, Back = Unmodified Portrait */}
        <group ref={coinRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[1.42, 1.42, 0.16, 64]} />
            <meshStandardMaterial
              color="#eab308"
              metalness={0.88}
              roughness={0.22}
              emissive="#f59e0b"
              emissiveIntensity={0.14}
            />
          </mesh>
          {/* Front Face: Gold KS Logo */}
          <mesh position={[0, 0, 0.085]}>
            <circleGeometry args={[1.36, 64]} />
            <meshStandardMaterial map={logoTex} roughness={0.25} metalness={0.42} />
          </mesh>
          {/* Back Face: Authentic Portrait */}
          <mesh position={[0, 0, -0.085]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[1.36, 64]} />
            <meshStandardMaterial map={portraitTex} roughness={0.42} metalness={0.08} />
          </mesh>
        </group>

        {/* Orbiting Energy Rings */}
        <mesh ref={ringARef}>
          <torusGeometry args={[1.86, 0.025, 16, 90]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
        <mesh ref={ringBRef} rotation={[Math.PI / 2.5, 0.4, 0]}>
          <torusGeometry args={[2.1, 0.02, 16, 90]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} />
        </mesh>
      </group>
    </Float>
  );
}

export function GrowthVision3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [inView, setInView] = useState(true);
  const [spinBoost, setSpinBoost] = useState(0);
  const [viewMode, setViewMode] = useState<CoinViewMode>("auto");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="evolution" className="section-shell">
      <div className="glass-panel relative overflow-hidden rounded-[36px] border border-amber-400/25 p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Narrative: Passionate & Forward-Looking */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">
                <SparkleIcon className="h-3.5 w-3.5" />
                <span>{OWNER.brandName} · Creative Spirit</span>
              </div>
              <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
                Always Learning. <span className="text-gradient-warm">Always Creating.</span>
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                Creativity is an ongoing adventure, and I am deeply passionate about discovering
                and mastering new skills. Alongside my design and AI work, I keep exploring fresh
                creative possibilities—such as{" "}
                <strong className="text-white">VFX and dynamic animations</strong>—so every new
                project brings sharper visuals and better ideas.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {GROWTH_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <Tilt3DCard
                    key={item.title}
                    maxTilt={6}
                    className={`rounded-2xl border ${item.border} bg-white/[0.03] p-4 space-y-2.5`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`h-5 w-5 ${item.color}`} />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-300">{item.desc}</p>
                  </Tilt3DCard>
                );
              })}
            </div>
          </div>

          {/* Right Dual-Face 3D Coin: KS Logo <-> Unmodified Portrait */}
          <div
            ref={wrapRef}
            onClick={() => setSpinBoost((s) => s + 1)}
            className="surface-stage relative h-[340px] sm:h-[400px] lg:h-[440px] lg:col-span-5 rounded-3xl overflow-hidden cursor-pointer"
          >
            <div
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(245,158,11,0.16),rgba(124,58,237,0.12)_55%,transparent_80%)]"
              aria-hidden="true"
            />
            <SafeWebGLBoundary
              fallback={
                <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center">
                  <img
                    src="./assets/kamlesh-portrait-seated.jpg"
                    alt={OWNER.name}
                    className="h-44 w-44 rounded-full object-cover border-2 border-amber-400/60 shadow-[0_0_28px_rgba(245,158,11,0.3)]"
                  />
                  <img src="./assets/ks-logo.png" alt="KS Logo" className="h-10 w-auto object-contain opacity-90" />
                </div>
              }
            >
              <Canvas
                frameloop={inView ? "always" : "never"}
                dpr={perf.dpr}
                camera={{ position: [0, 0, 5.4], fov: 40 }}
                gl={{
                  antialias: perf.tier !== "lite",
                  alpha: true,
                  toneMapping: THREE.ACESFilmicToneMapping,
                }}
                style={{ touchAction: "pan-y" }}
                className="h-full w-full"
              >
                <Environment resolution={perf.envRes}>
                  <Lightformer form="rect" intensity={2.4} color="#ffffff" scale={[7, 5, 1]} position={[0, 5, 4]} />
                  <Lightformer form="rect" intensity={1.8} color="#f59e0b" scale={[5, 4, 1]} position={[-4, 1, 3]} />
                  <Lightformer form="rect" intensity={1.6} color="#c481ff" scale={[5, 4, 1]} position={[4, -1, 3]} />
                </Environment>
                <ambientLight intensity={1.05} />
                <pointLight position={[3, 3, 4]} intensity={1.9} color="#f59e0b" />
                <pointLight position={[-3, -2, 3]} intensity={1.5} color="#38bdf8" />
                <Sparkles
                  count={Math.max(5, Math.round(22 * perf.sparkleFactor))}
                  scale={[4.5, 4.5, 3]}
                  size={1.8}
                  speed={0.45}
                  color="#fbbf24"
                />
                <DualFaceKSMedallion spinBoost={spinBoost} viewMode={viewMode} />
                {!perf.isTouch && <OrbitControls enableZoom={false} enablePan={false} />}
              </Canvas>
            </SafeWebGLBoundary>

            {/* Quick Face Switcher (Auto Spin / KS Logo / Portrait) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="surface-pill absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full p-1 backdrop-blur-md shadow-lg"
            >
              <button
                type="button"
                onClick={() => setViewMode("auto")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                  viewMode === "auto"
                    ? "keep-white bg-gradient-to-r from-amber-500 to-purple-600 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <RotateCw className="h-3 w-3" /> Spin
              </button>
              <button
                type="button"
                onClick={() => setViewMode("logo")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                  viewMode === "logo"
                    ? "keep-white bg-gradient-to-r from-amber-500 to-purple-600 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                KS Logo
              </button>
              <button
                type="button"
                onClick={() => setViewMode("portrait")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                  viewMode === "portrait"
                    ? "keep-white bg-gradient-to-r from-amber-500 to-purple-600 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <User className="h-3 w-3" /> Portrait
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
