import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles } from "@react-three/drei";
import { Droplets, RotateCcw, Sparkles as SparkleIcon, Waves } from "lucide-react";
import * as THREE from "three";
import { TECH_STACK_TOOLS } from "../data/portfolioData";
import { getDevicePerfProfile } from "../utils/deviceTier";
import { SafeWebGLBoundary } from "./SafeWebGLBoundary";

export type JetZone = "left" | "center" | "right" | "all";

interface JetPulse {
  zone: JetZone;
  power: number;
  id: number;
}

interface SphereBody {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  radius: number;
  buoyancyOffset: number;
}

function createSkillSphereTexture(label: string, subtitle: string, accent: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 512);
  bgGrad.addColorStop(0, "#100a24");
  bgGrad.addColorStop(0.5, "#19113a");
  bgGrad.addColorStop(1, "#090717");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle aquatic highlight bands
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.36;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 132);
  ctx.lineTo(1024, 132);
  ctx.moveTo(0, 380);
  ctx.lineTo(1024, 380);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const drawFace = (cx: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, 256, 136, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(6, 4, 14, 0.78)";
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = accent;
    ctx.stroke();

    const words = label.split(" ");
    let line1 = label;
    let line2 = "";
    if (words.length >= 2 && label.length > 13) {
      const mid = Math.ceil(words.length / 2);
      line1 = words.slice(0, mid).join(" ");
      line2 = words.slice(mid).join(" ");
    }

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (line2) {
      ctx.font = "bold 33px Space Grotesk, Arial, sans-serif";
      ctx.fillText(line1, cx, 224);
      ctx.fillText(line2, cx, 264);
      ctx.fillStyle = accent;
      ctx.font = "600 18px Space Grotesk, Arial, sans-serif";
      ctx.fillText(subtitle.toUpperCase(), cx, 312);
    } else {
      ctx.font = "bold 36px Space Grotesk, Arial, sans-serif";
      ctx.fillText(line1, cx, 240);
      ctx.fillStyle = accent;
      ctx.font = "600 19px Space Grotesk, Arial, sans-serif";
      ctx.fillText(subtitle.toUpperCase(), cx, 290);
    }
    ctx.restore();
  };

  drawFace(256);
  drawFace(768);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function WaterTankCluster({
  jetPulse,
  onSelectSkill,
}: {
  jetPulse: JetPulse | null;
  onSelectSkill: (skill: (typeof TECH_STACK_TOOLS)[number]) => void;
}) {
  const count = TECH_STACK_TOOLS.length;
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const bubbleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const lastJetIdRef = useRef<number>(0);
  const pointerWorld = useRef(new THREE.Vector3(99, 99, 0));
  const prevPointerWorld = useRef(new THREE.Vector3(0, 0, 0));
  const { pointer, viewport } = useThree();

  const textures = useMemo(
    () =>
      TECH_STACK_TOOLS.map((t) =>
        createSkillSphereTexture(t.name, t.category, t.color)
      ),
    []
  );

  const bodies = useMemo<SphereBody[]>(() => {
    const radii = [0.76, 0.72, 0.8, 0.74, 0.7, 0.75, 0.71, 0.73, 0.74, 0.76];
    return TECH_STACK_TOOLS.map((_, i) => {
      const col = (i % 5) - 2;
      const row = Math.floor(i / 5);
      return {
        pos: new THREE.Vector3(col * 1.45, -0.6 + row * 1.45, ((i % 3) - 1) * 0.45),
        vel: new THREE.Vector3((Math.random() - 0.5) * 0.6, Math.random() * 0.8, 0),
        angVel: new THREE.Vector3(0, 0, 0),
        radius: radii[i % radii.length],
        buoyancyOffset: i * 0.65,
      };
    });
  }, []);

  const bubbles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: ((i % 8) - 3.5) * 1.15,
        y: -2.4 + (i % 6) * 0.8,
        z: ((i % 3) - 1) * 0.8,
        speed: 0.7 + (i % 5) * 0.25,
        scale: 0.04 + (i % 4) * 0.025,
      })),
    []
  );

  // Fire water-jet impulse whenever user presses Left / Center / Right / All Jet button
  useEffect(() => {
    if (!jetPulse || jetPulse.id === lastJetIdRef.current) return;
    lastJetIdRef.current = jetPulse.id;

    const boundsX = Math.max(2.6, viewport.width * 0.43);
    const jetX =
      jetPulse.zone === "left"
        ? -boundsX * 0.55
        : jetPulse.zone === "right"
        ? boundsX * 0.55
        : 0;

    for (let i = 0; i < count; i++) {
      const b = bodies[i];
      const distX = Math.abs(b.pos.x - jetX);
      const inPlume = jetPulse.zone === "all" || distX < boundsX * 0.62;
      if (inPlume) {
        const proximity = jetPulse.zone === "all" ? 1 : Math.max(0.35, 1 - distX / (boundsX * 0.75));
        b.vel.y += (5.2 + Math.random() * 3.0) * jetPulse.power * proximity;
        b.vel.x += ((b.pos.x - jetX) * 0.8 + (Math.random() - 0.5) * 3.2) * proximity;
        b.vel.z += (Math.random() - 0.5) * 2.2;
        b.angVel.set(
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 5,
          (Math.random() - 0.5) * 3
        );
      }
    }
  }, [jetPulse, bodies, count, viewport.width]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033);
    const t = clock.getElapsedTime();

    const boundsX = Math.max(2.4, viewport.width * 0.44);
    const boundsY = Math.max(1.85, viewport.height * 0.4);
    const boundsZ = 1.25;

    // Track pointer velocity for fluid swirl turbulence
    const curPX = (pointer.x * viewport.width) / 2;
    const curPY = (pointer.y * viewport.height) / 2;
    pointerWorld.current.set(curPX, curPY, 0.25);
    const pVelX = (curPX - prevPointerWorld.current.x) / Math.max(dt, 0.008);
    const pVelY = (curPY - prevPointerWorld.current.y) / Math.max(dt, 0.008);
    prevPointerWorld.current.set(curPX, curPY, 0.25);

    // 1. Aquatic gravity + gentle buoyancy currents + pointer water swirl
    for (let i = 0; i < count; i++) {
      const b = bodies[i];

      // Gentle downward aquatic gravity (so spheres float softly down like in water!)
      b.vel.y -= 2.35 * dt;

      // Subtle rising underwater thermal currents
      b.vel.y += Math.sin(t * 1.4 + b.buoyancyOffset) * 1.15 * dt;
      b.vel.x += Math.cos(t * 0.9 + b.buoyancyOffset) * 0.65 * dt;

      // Pointer fluid push & swirl
      const diff = b.pos.clone().sub(pointerWorld.current);
      const dist = diff.length();
      const touchRadius = 1.75;
      if (dist < touchRadius && dist > 0.001) {
        const strength = (touchRadius - dist) / touchRadius;
        diff.normalize();
        b.vel.addScaledVector(diff, strength * 12.5 * dt);
        b.vel.x += THREE.MathUtils.clamp(pVelX, -14, 14) * strength * 0.12 * dt;
        b.vel.y += (THREE.MathUtils.clamp(pVelY, -14, 14) * 0.14 + 3.2) * strength * dt;
        b.angVel.y += strength * 3.5 * dt;
      }

      // Water viscosity damping
      b.vel.multiplyScalar(0.972);
      b.angVel.multiplyScalar(0.96);

      b.pos.addScaledVector(b.vel, dt);

      // Tank wall & floor elastic bounces (water-tank boundaries)
      if (b.pos.x - b.radius < -boundsX) {
        b.pos.x = -boundsX + b.radius;
        b.vel.x = Math.abs(b.vel.x) * 0.72;
      } else if (b.pos.x + b.radius > boundsX) {
        b.pos.x = boundsX - b.radius;
        b.vel.x = -Math.abs(b.vel.x) * 0.72;
      }

      if (b.pos.y - b.radius < -boundsY) {
        b.pos.y = -boundsY + b.radius;
        b.vel.y = Math.abs(b.vel.y) * 0.58;
      } else if (b.pos.y + b.radius > boundsY) {
        b.pos.y = boundsY - b.radius;
        b.vel.y = -Math.abs(b.vel.y) * 0.65;
      }

      if (b.pos.z - b.radius < -boundsZ) {
        b.pos.z = -boundsZ + b.radius;
        b.vel.z = Math.abs(b.vel.z) * 0.65;
      } else if (b.pos.z + b.radius > boundsZ) {
        b.pos.z = boundsZ - b.radius;
        b.vel.z = -Math.abs(b.vel.z) * 0.65;
      }
    }

    // 2. Sphere-to-sphere elastic collision solver
    for (let iter = 0; iter < 3; iter++) {
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const a = bodies[i];
          const b = bodies[j];
          const diff = b.pos.clone().sub(a.pos);
          const dist = diff.length();
          const minDist = a.radius + b.radius + 0.05;
          if (dist < minDist && dist > 0.0001) {
            const normal = diff.divideScalar(dist);
            const overlap = (minDist - dist) * 0.5;
            a.pos.addScaledVector(normal, -overlap);
            b.pos.addScaledVector(normal, overlap);

            const relVel = b.vel.clone().sub(a.vel);
            const sepVel = relVel.dot(normal);
            if (sepVel < 0) {
              const impulse = -sepVel * 0.78;
              a.vel.addScaledVector(normal, -impulse);
              b.vel.addScaledVector(normal, impulse);
            }
          }
        }
      }
    }

    // 3. Apply position & readable tumbling rotation to meshes
    for (let i = 0; i < count; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      const b = bodies[i];
      mesh.position.copy(b.pos);
      mesh.rotation.x += b.angVel.x * dt;
      mesh.rotation.y += b.angVel.y * dt;
      // Gently self-right toward viewer when calm so labels stay easy to read
      mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, b.vel.y * 0.05, 0.04);
      mesh.rotation.y = THREE.MathUtils.lerp(
        mesh.rotation.y,
        Math.sin(t * 0.5 + b.buoyancyOffset) * 0.3 + b.vel.x * 0.08,
        0.04
      );
    }

    // 4. Animate rising underwater micro-bubbles
    for (let i = 0; i < bubbles.length; i++) {
      const bm = bubbleRefs.current[i];
      if (!bm) continue;
      const cfg = bubbles[i];
      bm.position.y += cfg.speed * dt;
      bm.position.x = cfg.x + Math.sin(t * 1.8 + i) * 0.14;
      if (bm.position.y > boundsY + 0.3) {
        bm.position.y = -boundsY - 0.2;
      }
    }
  });

  const launchSingleSphere = (idx: number) => {
    const b = bodies[idx];
    b.vel.y += 7.2;
    b.vel.x += (Math.random() - 0.5) * 3.8;
    b.angVel.set((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 6, 0);
    onSelectSkill(TECH_STACK_TOOLS[idx]);
  };

  return (
    <group>
      {/* Rising aquatic bubbles */}
      {bubbles.map((b, i) => (
        <mesh
          key={`bub-${i}`}
          ref={(el) => {
            bubbleRefs.current[i] = el;
          }}
          position={[b.x, b.y, b.z]}
        >
          <sphereGeometry args={[b.scale, 12, 12]} />
          <meshPhysicalMaterial
            color="#a5f3fc"
            transparent
            opacity={0.35}
            roughness={0.05}
            transmission={0.6}
          />
        </mesh>
      ))}

      {/* Playable Skill Spheres */}
      {TECH_STACK_TOOLS.map((tool, i) => (
        <mesh
          key={tool.name}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          onPointerOver={() => onSelectSkill(tool)}
          onClick={(e) => {
            e.stopPropagation();
            launchSingleSphere(i);
          }}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[bodies[i].radius, 36, 36]} />
          <meshPhysicalMaterial
            map={textures[i]}
            roughness={0.18}
            metalness={0.32}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive={tool.color}
            emissiveIntensity={0.09}
          />
        </mesh>
      ))}
    </group>
  );
}

export function TechStack3D() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [inView, setInView] = useState(true);
  const [jetPulse, setJetPulse] = useState<JetPulse | null>(null);
  const [activeSkill, setActiveSkill] = useState(TECH_STACK_TOOLS[0]);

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

  const triggerJet = (zone: JetZone, power = 1) => {
    setJetPulse({ zone, power, id: Date.now() + Math.random() });
  };

  return (
    <section id="skills" className="section-shell">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <span className="font-grotesk text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
            Interactive 3D Key Skills Tank
          </span>
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
            Key Skills <span className="text-gradient">Aqua Playground</span>
          </h2>
          <p className="max-w-2xl text-xs sm:text-sm text-slate-300">
            Play with the 3D skill spheres—press the water-jet buttons below, tap any sphere, or
            sweep your cursor across the tank to launch them floating through the water!
          </p>
        </div>

        {/* Selected Skill Live HUD */}
        <div className="inline-flex items-center gap-3 self-start lg:self-auto rounded-2xl border border-purple-400/25 bg-[#120d24]/85 px-4 py-2.5 backdrop-blur-md">
          <span
            className="h-3 w-3 shrink-0 rounded-full shadow-[0_0_12px_currentColor]"
            style={{ backgroundColor: activeSkill.color, color: activeSkill.color }}
          />
          <div>
            <span className="block text-xs font-bold text-white">{activeSkill.name}</span>
            <span className="block text-[10px] uppercase tracking-wider text-cyan-300">
              {activeSkill.category}
            </span>
          </div>
        </div>
      </div>

      {/* Playable 3D Aquatic Tank */}
      <div
        ref={wrapRef}
        className="glass-panel relative h-[360px] sm:h-[460px] lg:h-[520px] 2xl:h-[580px] w-full overflow-hidden rounded-[28px] sm:rounded-[32px] border border-cyan-400/25 shadow-[0_20px_70px_rgba(56,189,248,0.14)]"
      >
        {/* Underwater gradient atmosphere (adapts smoothly to Dark & Light mode) */}
        <div
          className="surface-aqua pointer-events-none absolute inset-0"
          aria-hidden="true"
        />

        <SafeWebGLBoundary
          fallback={
            <div className="relative z-10 flex h-full w-full flex-wrap items-center justify-center gap-3 p-6">
              {TECH_STACK_TOOLS.map((tool) => (
                <button
                  key={tool.name}
                  type="button"
                  onClick={() => setActiveSkill(tool)}
                  className="surface-pill rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition hover:border-cyan-400/60"
                >
                  {tool.name}
                </button>
              ))}
            </div>
          }
        >
          <Canvas
            frameloop={inView ? "always" : "never"}
            dpr={perf.dpr}
            camera={{ position: [0, 0, 7.6], fov: 42 }}
            gl={{
              antialias: perf.tier !== "lite",
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
            }}
            className="h-full w-full cursor-pointer touch-pan-y"
          >
            <Environment resolution={perf.envRes}>
              <Lightformer form="rect" intensity={2.3} color="#ffffff" scale={[8, 5, 1]} position={[0, 5, 5]} />
              <Lightformer form="rect" intensity={1.9} color="#38bdf8" scale={[6, 4, 1]} position={[-5, 0, 4]} />
              <Lightformer form="rect" intensity={1.8} color="#c481ff" scale={[6, 4, 1]} position={[5, 0, 4]} />
            </Environment>
            <ambientLight intensity={0.95} />
            <directionalLight position={[4, 6, 5]} intensity={1.6} />
            <pointLight position={[-4, -2, 3]} intensity={1.6} color="#c481ff" />
            <pointLight position={[4, 2, 3]} intensity={1.6} color="#38bdf8" />
            <Sparkles count={24} scale={[7, 4, 2]} size={1.6} speed={0.5} opacity={0.38} color="#a5f3fc" />

            <WaterTankCluster jetPulse={jetPulse} onSelectSkill={setActiveSkill} />
          </Canvas>
        </SafeWebGLBoundary>

        {/* Arcade Water-Jet Control Deck */}
        <div className="absolute inset-x-0 bottom-3 z-20 flex flex-wrap items-center justify-center gap-2 px-3">
          <button
            type="button"
            onClick={() => triggerJet("left", 1.1)}
            className="surface-pill inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-xl transition active:scale-95 hover:border-cyan-400/60"
          >
            <Droplets className="h-3.5 w-3.5 text-cyan-400" /> Left Jet
          </button>

          <button
            type="button"
            onClick={() => triggerJet("center", 1.25)}
            className="keep-white inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-1.5 text-xs font-bold text-white shadow-[0_0_24px_rgba(56,189,248,0.45)] transition active:scale-95 hover:brightness-110"
          >
            <Waves className="h-3.5 w-3.5" /> Center Geyser
          </button>

          <button
            type="button"
            onClick={() => triggerJet("right", 1.1)}
            className="surface-pill inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-xl transition active:scale-95 hover:border-purple-400/60"
          >
            <Droplets className="h-3.5 w-3.5 text-purple-400" /> Right Jet
          </button>

          <button
            type="button"
            onClick={() => triggerJet("all", 1.35)}
            className="surface-pill inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-xl transition active:scale-95 hover:border-amber-400/60"
          >
            <SparkleIcon className="h-3.5 w-3.5 text-amber-400" /> Splash All
          </button>
        </div>

        <span className="surface-pill pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute right-4 top-3 rounded-full px-3 py-1 text-[10px] uppercase tracking-widest backdrop-blur-md">
          <RotateCcw className="h-3 w-3 text-cyan-400" /> Hover, Tap Spheres or Fire Jets
        </span>
      </div>

      {/* Scrolling Marquee Strip */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] py-3.5">
        <div className="marquee-track gap-4">
          {[...TECH_STACK_TOOLS, ...TECH_STACK_TOOLS].map((tool, i) => (
            <div
              key={`${tool.name}-${i}`}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#120d24] px-4 py-1.5 text-xs font-medium text-slate-200"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tool.color }} />
              <span>{tool.name}</span>
              <span className="text-slate-500">·</span>
              <span className="text-[11px] text-slate-400">{tool.category}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
