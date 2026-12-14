import { type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export type AvatarPoseName = "wave" | "sitting-typing" | "standing-texting";

export interface AvatarBodySync {
  hipsPos: THREE.Vector3;
  spinePos: THREE.Vector3;
  headPos: THREE.Vector3;
  leftHandPos: THREE.Vector3;
  rightHandPos: THREE.Vector3;
  valid: boolean;
}

export function createAvatarBodySync(): AvatarBodySync {
  return {
    hipsPos: new THREE.Vector3(0, -0.44, 0),
    spinePos: new THREE.Vector3(0, 0.04, -0.02),
    headPos: new THREE.Vector3(0, 0.45, 0.02),
    leftHandPos: new THREE.Vector3(-0.18, -0.18, 0.28),
    rightHandPos: new THREE.Vector3(0.18, -0.18, 0.28),
    valid: false,
  };
}

interface CompactClipJson {
  name: string;
  duration: number;
  tracks: {
    name: string;
    type: string;
    times: number[];
    values: number[];
  }[];
}

const CLIP_URLS: Record<Exclude<AvatarPoseName, "wave">, string> = {
  "sitting-typing": "./assets/models/clips/sitting-typing.json",
  "standing-texting": "./assets/models/clips/standing-texting.json",
};

function createFrontScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, "rgba(8, 13, 30, 0.95)");
  grad.addColorStop(1, "rgba(22, 12, 42, 0.95)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 304);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 20px Space Grotesk, Arial, sans-serif";
  ctx.fillText("KS · AVATAR AI CORE", 30, 48);

  ctx.fillStyle = "#fde68a";
  ctx.font = "800 32px Space Grotesk, Arial, sans-serif";
  ctx.fillText("KAMLESH KUMAR", 30, 92);

  const bars = [
    ["AI Prompt Workflows", 0.92, "#38bdf8"],
    ["Graphic & Brand Design", 0.94, "#f59e0b"],
    ["Motion & Storyboarding", 0.88, "#ec4899"],
    ["App / Web UI Mockups", 0.9, "#34d399"],
  ] as const;

  bars.forEach(([title, ratio, col], i) => {
    const y = 136 + i * 42;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 18px Inter, Arial, sans-serif";
    ctx.fillText(title, 30, y);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(30, y + 8, 450, 9);
    ctx.fillStyle = col;
    ctx.fillRect(30, y + 8, Math.round(450 * ratio), 9);
  });

  return tex;
}

/**
 * High-res Apple-style bitten apple logo + Titanium Pro frosted glass backplate texture
 */
function createIPhoneBackTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  // Frosted Natural Silver-Titanium glass back (pops cleanly against blue hoodie & dark stage)
  const bg = ctx.createLinearGradient(0, 0, 512, 1024);
  bg.addColorStop(0, "#f1f5f9");
  bg.addColorStop(0.5, "#dbe4ee");
  bg.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle metallic chamfer rim
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 1010);

  // Crisp Mirror-Obsidian Apple Silhouette dead center
  ctx.save();
  ctx.translate(256, 512);
  const logoGrad = ctx.createLinearGradient(-64, -84, 64, 84);
  logoGrad.addColorStop(0, "#090d16");
  logoGrad.addColorStop(0.5, "#1e293b");
  logoGrad.addColorStop(1, "#020617");
  ctx.fillStyle = logoGrad;

  // Apple leaf on top
  ctx.beginPath();
  ctx.ellipse(14, -84, 15, 28, 0.52, 0, Math.PI * 2);
  ctx.fill();

  // Classic apple body
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.bezierCurveTo(26, -60, 62, -50, 72, -18);
  ctx.bezierCurveTo(78, 8, 72, 54, 44, 74);
  ctx.bezierCurveTo(30, 84, 16, 82, 0, 76);
  ctx.bezierCurveTo(-16, 82, -30, 84, -44, 74);
  ctx.bezierCurveTo(-74, 52, -80, 6, -72, -22);
  ctx.bezierCurveTo(-62, -52, -26, -60, 0, -46);
  ctx.closePath();
  ctx.fill();

  // Iconic clean circular bite on right side (painted back to silver glass color)
  ctx.fillStyle = "#dbe4ee";
  ctx.beginPath();
  ctx.arc(72, -4, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp dark metallic branding line
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.font = "700 24px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("iPhone", 256, 910);

  return tex;
}

function createPhoneScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, "#091128");
  bg.addColorStop(0.55, "#0f172a");
  bg.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  // Dynamic Island
  ctx.fillStyle = "#020617";
  ctx.beginPath();
  ctx.roundRect(82, 16, 92, 22, 11);
  ctx.fill();

  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 18px Space Grotesk, Arial, sans-serif";
  ctx.fillText("KS AI CHAT", 24, 72);

  const bubbles = [
    { x: 20, y: 108, w: 170, h: 48, col: "#1e293b", text: "Portfolio & Skills?" },
    { x: 64, y: 174, w: 172, h: 56, col: "#0284c7", text: "Brand, 3D & Motion" },
    { x: 20, y: 250, w: 176, h: 52, col: "#312e81", text: "Ask Anything!" },
    { x: 76, y: 320, w: 160, h: 48, col: "#d97706", text: "Studio K.S." },
  ];

  bubbles.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 16);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 14px Inter, Arial, sans-serif";
    ctx.fillText(b.text, b.x + 12, b.y + 30);
  });

  return tex;
}

interface KeycapMeta {
  x: number;
  z: number;
  w: number;
  phase: number;
}

const KEYCAP_LAYOUT: KeycapMeta[] = (() => {
  const keys: KeycapMeta[] = [];
  const rows = [
    { z: -0.068, cols: 13, spaceIdx: -1 },
    { z: -0.034, cols: 13, spaceIdx: -1 },
    { z: 0.0, cols: 12, spaceIdx: -1 },
    { z: 0.034, cols: 11, spaceIdx: -1 },
    { z: 0.068, cols: 7, spaceIdx: 3 },
  ];
  const totalW = 0.48;
  const gap = 0.0055;

  rows.forEach((r, rIdx) => {
    const unitW = (totalW - gap * (r.cols - 1)) / r.cols;
    for (let i = 0; i < r.cols; i++) {
      let w = unitW;
      let x = -totalW / 2 + unitW / 2 + i * (unitW + gap);
      if (r.spaceIdx === i) {
        w = unitW * 2.25;
      }
      keys.push({
        x,
        z: r.z,
        w,
        phase: (rIdx * 1.7 + i * 0.91) % (Math.PI * 2),
      });
    }
  });
  return keys;
})();

/**
 * Clean Hologram Stage + Realistic Ergonomic Chair + 3D Mechanical Keycap Keyboard
 */
export function AvatarThroneEnvironment({
  isLight,
  speaking,
  throneActive,
  showScreen,
  isTypingPose,
  typingPulse,
  anisotropy,
  bodySyncRef,
}: {
  isLight: boolean;
  speaking: boolean;
  throneActive: boolean;
  showScreen: boolean;
  isTypingPose: boolean;
  typingPulse: number;
  anisotropy: number;
  bodySyncRef: MutableRefObject<AvatarBodySync>;
}) {
  const floorRingRef = useRef<THREE.Mesh>(null);
  const portalRingRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);

  const throneGroupRef = useRef<THREE.Group>(null);
  const seatUnitRef = useRef<THREE.Group>(null);
  const chairBackRef = useRef<THREE.Group>(null);
  const screenGroupRef = useRef<THREE.Group>(null);
  const keyboardGroupRef = useRef<THREE.Group>(null);
  const keycapsMeshRef = useRef<THREE.InstancedMesh>(null);
  const keyboardDeckGlowRef = useRef<THREE.MeshBasicMaterial>(null);

  const throneAnimRef = useRef(0);
  const screenAnimRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);
  const keyPulseIntensityRef = useRef(0);
  const prevPulseRef = useRef(typingPulse);
  const dummyMat = useMemo(() => new THREE.Object3D(), []);
  const { viewport, size } = useThree();

  const screenTex = useMemo(() => {
    const t = createFrontScreenTexture();
    t.anisotropy = anisotropy;
    return t;
  }, [anisotropy]);

  useEffect(() => {
    if (typingPulse !== prevPulseRef.current) {
      prevPulseRef.current = typingPulse;
      keyPulseIntensityRef.current = 1;
    }
  }, [typingPulse]);

  const { sparkGeom, floorBeamMat, portalBeamMat } = useMemo(() => {
    const count = 42;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.25 + Math.random() * 0.72;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -1.16 + Math.random() * 2.3;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));

    const makeCone = (colBottom: string, colTop: string, invert: boolean) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uBoost: { value: 1 },
          uColorA: { value: new THREE.Color(colBottom) },
          uColorB: { value: new THREE.Color(colTop) },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNorm;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            vNorm = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uBoost;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec2 vUv;
          varying vec3 vNorm;
          varying vec3 vViewPos;
          void main() {
            float vFade = ${invert ? "pow(vUv.y, 1.45)" : "pow(1.0 - vUv.y, 1.45)"};
            vec3 viewDir = normalize(vViewPos);
            float rim = abs(dot(normalize(vNorm), viewDir));
            float softEdge = smoothstep(0.05, 0.72, rim);
            float rays = 0.8 + 0.2 * sin(vUv.x * 32.0 + uTime * 2.1);
            vec3 col = mix(uColorA, uColorB, vUv.y);
            float alpha = vFade * softEdge * rays * 0.2 * uBoost;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.52));
          }
        `,
      });

    return {
      sparkGeom: g,
      floorBeamMat: makeCone(isLight ? "#38bdf8" : "#22d3ee", "#818cf8", false),
      portalBeamMat: makeCone("#6366f1", "#38bdf8", true),
    };
  }, [isLight]);

  useEffect(() => {
    return () => {
      screenTex.dispose();
      sparkGeom.dispose();
      floorBeamMat.dispose();
      portalBeamMat.dispose();
    };
  }, [screenTex, sparkGeom, floorBeamMat, portalBeamMat]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (startTimeRef.current === null) startTimeRef.current = t;
    const age = t - startTimeRef.current;

    floorBeamMat.uniforms.uTime.value = t;
    floorBeamMat.uniforms.uBoost.value = age < 1.5 ? 1.4 : throneActive ? 1.1 : 0.82;
    portalBeamMat.uniforms.uTime.value = t;
    portalBeamMat.uniforms.uBoost.value = throneActive ? 1.15 : 0.28;

    const targetThrone = throneActive ? 1 : 0;
    throneAnimRef.current = THREE.MathUtils.lerp(
      throneAnimRef.current,
      targetThrone,
      1 - Math.exp(-dt * 6.0)
    );
    const tp = throneAnimRef.current;

    if (throneGroupRef.current) {
      throneGroupRef.current.visible = tp > 0.02;
      const eased = tp * tp * (3 - 2 * tp);
      const aspect = size.width / Math.max(size.height, 1);
      const baseScale = aspect < 0.85 ? 0.88 : viewport.width < 4.5 ? 0.92 : 1;
      const activeScale = (0.82 + eased * 0.18) * baseScale;
      const floorCompY = -1.14 * (1 - activeScale);
      throneGroupRef.current.position.y = THREE.MathUtils.lerp(-0.34 + floorCompY, floorCompY, eased);
      throneGroupRef.current.scale.setScalar(activeScale);
    }

    // Align upright Cyber-Executive Chair cleanly behind Kamlesh's typing spine
    const body = bodySyncRef.current;
    if (seatUnitRef.current && chairBackRef.current && body.valid) {
      const desiredSeatZ = THREE.MathUtils.clamp(body.hipsPos.z - 0.01, -0.1, 0.12);
      seatUnitRef.current.position.z = THREE.MathUtils.lerp(
        seatUnitRef.current.position.z,
        desiredSeatZ,
        0.16
      );

      const dy = Math.max(0.45, body.headPos.y - body.hipsPos.y);
      const dzBack = Math.max(-0.06, body.hipsPos.z - body.headPos.z);
      const rawBackAngle = Math.atan2(dzBack, dy) * 0.85;
      const targetBackTilt = -THREE.MathUtils.clamp(rawBackAngle + 0.04, 0.04, 0.3);
      chairBackRef.current.rotation.x = THREE.MathUtils.lerp(
        chairBackRef.current.rotation.x,
        targetBackTilt,
        0.18
      );
      const hingeTargetZ = THREE.MathUtils.clamp(body.hipsPos.z - 0.17, -0.26, -0.08);
      chairBackRef.current.position.z = THREE.MathUtils.lerp(
        chairBackRef.current.position.z,
        hingeTargetZ,
        0.16
      );
    }

    // Track Realistic 3D Keycap Keyboard smoothly directly below typing hands
    if (keyboardGroupRef.current) {
      const targetHands = body.valid
        ? new THREE.Vector3(
            (body.leftHandPos.x + body.rightHandPos.x) * 0.5,
            (body.leftHandPos.y + body.rightHandPos.y) * 0.5,
            (body.leftHandPos.z + body.rightHandPos.z) * 0.5
          )
        : new THREE.Vector3(0, -0.15, 0.36);

      const targetKeyPos = isTypingPose
        ? new THREE.Vector3(
            THREE.MathUtils.clamp(targetHands.x, -0.14, 0.14),
            THREE.MathUtils.clamp(targetHands.y - 0.048, -0.3, 0.06),
            THREE.MathUtils.clamp(targetHands.z + 0.025, 0.28, 0.56)
          )
        : new THREE.Vector3(0, -0.34, 0.42);

      keyboardGroupRef.current.position.lerp(targetKeyPos, 0.18);
      keyboardGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        keyboardGroupRef.current.rotation.x,
        isTypingPose ? -0.16 : -0.32,
        0.16
      );
    }

    // Animate crisp 3D physical keycap presses while typing!
    if (keycapsMeshRef.current) {
      for (let i = 0; i < KEYCAP_LAYOUT.length; i++) {
        const k = KEYCAP_LAYOUT[i];
        const wave = isTypingPose
          ? Math.max(0, Math.sin(t * 19 + k.phase * 4.5) - 0.72) * 3.4
          : 0;
        const press = wave * 0.0065;
        dummyMat.position.set(k.x, 0.017 - press, k.z);
        dummyMat.scale.set(k.w, 1, 1);
        dummyMat.updateMatrix();
        keycapsMeshRef.current.setMatrixAt(i, dummyMat.matrix);
      }
      keycapsMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    keyPulseIntensityRef.current = Math.max(0, keyPulseIntensityRef.current - dt * 3.2);
    if (keyboardDeckGlowRef.current) {
      keyboardDeckGlowRef.current.opacity =
        (isTypingPose ? 0.62 + Math.sin(t * 14) * 0.16 : 0.25) +
        keyPulseIntensityRef.current * 0.3;
    }

    // Hideable Floating HUD Screen
    const targetScreen = throneActive && showScreen ? 1 : 0;
    screenAnimRef.current = THREE.MathUtils.lerp(
      screenAnimRef.current,
      targetScreen,
      1 - Math.exp(-dt * 6.5)
    );
    if (screenGroupRef.current) {
      const s = screenAnimRef.current;
      screenGroupRef.current.visible = s > 0.02;
      screenGroupRef.current.scale.setScalar(Math.max(0.01, s));
      screenGroupRef.current.position.y = 0.02 + Math.sin(t * 2.0) * 0.018;
    }

    if (floorRingRef.current) {
      floorRingRef.current.rotation.z += dt * (speaking ? 0.65 : 0.25);
    }
    if (portalRingRef.current) {
      portalRingRef.current.rotation.z -= dt * (throneActive ? 0.55 : 0.2);
    }

    if (sparksRef.current) {
      const posAttr = sparkGeom.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const surge = age < 1.5 || (throneActive && tp < 0.92);
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += dt * (surge ? 1.05 : 0.18);
        if (arr[i + 1] > 1.15) arr[i + 1] = -1.16;
      }
      posAttr.needsUpdate = true;
      sparksRef.current.rotation.y += dt * (surge ? 0.9 : 0.16);
    }
  });

  const cyanHex = isLight ? "#0284c7" : "#22d3ee";

  return (
    <group>
      {/* Sleek Circular Projector Stage Floor */}
      <mesh position={[0, -1.21, 0]}>
        <cylinderGeometry args={[1.08, 1.24, 0.08, 48]} />
        <meshStandardMaterial color="#0d1220" metalness={0.86} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.16, 0]}>
        <cylinderGeometry args={[0.82, 0.9, 0.03, 48]} />
        <meshStandardMaterial color="#080c18" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.58, 40]} />
        <meshBasicMaterial color={isLight ? "#7dd3fc" : "#38bdf8"} transparent opacity={0.72} />
      </mesh>
      <mesh ref={floorRingRef} position={[0, -1.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.74, 0.81, 48]} />
        <meshBasicMaterial color={cyanHex} transparent opacity={0.76} side={THREE.DoubleSide} />
      </mesh>

      {/* Clean Optical Projection Light Cones */}
      <mesh position={[0, -0.02, 0]} material={floorBeamMat}>
        <cylinderGeometry args={[1.04, 0.36, 2.26, 36, 1, true]} />
      </mesh>
      <mesh ref={portalRingRef} position={[0, 1.28, -0.18]} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[0.76, 0.018, 12, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={throneActive ? 0.72 : 0.32} />
      </mesh>
      <mesh position={[0, 0.22, -0.18]} material={portalBeamMat}>
        <cylinderGeometry args={[0.78, 0.42, 2.1, 36, 1, true]} />
      </mesh>

      {/* Fine Rising Sparks */}
      <points ref={sparksRef} geometry={sparkGeom}>
        <pointsMaterial
          color="#7dd3fc"
          size={0.032}
          transparent
          opacity={0.68}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* =====================================================================
          REALISTIC ERGONOMIC TECH EXECUTIVE CHAIR + 3D MECHANICAL KEYBOARD
         ===================================================================== */}
      <group ref={throneGroupRef}>
        <group position={[0, 0, -0.06]}>
          {[0, 1, 2, 3, 4].map((idx) => {
            const ang = (idx / 5) * Math.PI * 2 + Math.PI / 10;
            const lx = Math.sin(ang) * 0.26;
            const lz = Math.cos(ang) * 0.26;
            return (
              <group key={idx}>
                <mesh position={[lx, -1.08, lz]} rotation={[0, ang, Math.PI / 2.15]}>
                  <capsuleGeometry args={[0.026, 0.44, 6, 12]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.24} />
                </mesh>
                <mesh position={[lx * 1.75, -1.11, lz * 1.75]}>
                  <cylinderGeometry args={[0.032, 0.036, 0.05, 14]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
                </mesh>
              </group>
            );
          })}
          <mesh position={[0, -1.03, 0]}>
            <cylinderGeometry args={[0.085, 0.11, 0.12, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.82, 0]}>
            <cylinderGeometry args={[0.044, 0.052, 0.42, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.94} roughness={0.14} />
          </mesh>
        </group>

        <group ref={seatUnitRef} position={[0, 0, 0]}>
          <mesh position={[0, -0.61, -0.04]}>
            <cylinderGeometry args={[0.24, 0.16, 0.08, 24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.82} roughness={0.28} />
          </mesh>

          <mesh position={[0, -0.535, 0.02]} scale={[1.18, 0.34, 1.05]}>
            <sphereGeometry args={[0.31, 24, 16]} />
            <meshStandardMaterial color="#141824" roughness={0.58} metalness={0.12} />
          </mesh>
          <mesh position={[-0.31, -0.505, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.068, 0.46, 8, 16]} />
            <meshStandardMaterial color="#1e2433" roughness={0.52} metalness={0.16} />
          </mesh>
          <mesh position={[0.31, -0.505, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.068, 0.46, 8, 16]} />
            <meshStandardMaterial color="#1e2433" roughness={0.52} metalness={0.16} />
          </mesh>
          <mesh position={[0, -0.525, 0.31]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.034, 0.56, 8, 16]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
          </mesh>

          {([-1, 1] as const).map((dir) => (
            <group key={dir}>
              <mesh position={[dir * 0.41, -0.45, -0.04]} rotation={[0, 0, -dir * 0.2]}>
                <capsuleGeometry args={[0.024, 0.24, 6, 12]} />
                <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[dir * 0.44, -0.325, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.048, 0.42, 8, 16]} />
                <meshStandardMaterial color="#171d2b" roughness={0.5} metalness={0.18} />
              </mesh>
              <mesh position={[dir * 0.488, -0.325, 0.04]}>
                <boxGeometry args={[0.008, 0.016, 0.38]} />
                <meshBasicMaterial color={cyanHex} transparent opacity={0.85} />
              </mesh>
            </group>
          ))}

          {/* Upright Synchronized Backrest + Cushioned Headrest */}
          <group ref={chairBackRef} position={[0, -0.52, -0.22]}>
            <mesh position={[0, 0.44, -0.095]} rotation={[0.04, 0, 0]}>
              <capsuleGeometry args={[0.048, 0.78, 8, 16]} />
              <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.22, -0.015]} scale={[1.15, 0.75, 0.45]}>
              <sphereGeometry args={[0.25, 22, 16]} />
              <meshStandardMaterial color="#182032" roughness={0.55} metalness={0.14} />
            </mesh>
            <mesh position={[0, 0.56, -0.04]} scale={[1.16, 1.45, 0.34]}>
              <sphereGeometry args={[0.28, 24, 18]} />
              <meshStandardMaterial color="#111622" roughness={0.56} metalness={0.15} />
            </mesh>
            <mesh position={[-0.27, 0.54, 0.01]} rotation={[0.06, 0, 0.14]}>
              <capsuleGeometry args={[0.068, 0.54, 8, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.22} />
            </mesh>
            <mesh position={[0.27, 0.54, 0.01]} rotation={[0.06, 0, -0.14]}>
              <capsuleGeometry args={[0.068, 0.54, 8, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.22} />
            </mesh>
            <mesh position={[-0.315, 0.55, 0.035]} rotation={[0.06, 0, 0.14]}>
              <capsuleGeometry args={[0.008, 0.48, 6, 10]} />
              <meshBasicMaterial color={cyanHex} transparent opacity={0.82} />
            </mesh>
            <mesh position={[0.315, 0.55, 0.035]} rotation={[0.06, 0, -0.14]}>
              <capsuleGeometry args={[0.008, 0.48, 6, 10]} />
              <meshBasicMaterial color={cyanHex} transparent opacity={0.82} />
            </mesh>
            <mesh position={[0, 0.98, -0.045]}>
              <cylinderGeometry args={[0.042, 0.05, 0.16, 16]} />
              <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0, 1.12, 0.025]} rotation={[0.06, 0, 0]} scale={[1.25, 0.78, 0.65]}>
              <sphereGeometry args={[0.165, 22, 16]} />
              <meshStandardMaterial color="#161e2e" roughness={0.5} metalness={0.18} />
            </mesh>
            <mesh position={[0, 1.24, -0.01]}>
              <boxGeometry args={[0.14, 0.022, 0.028]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* =====================================================================
            REALISTIC 3D MECHANICAL KEYBOARD WITH INDIVIDUAL KEYCAPS & WRIST REST
           ===================================================================== */}
        <group ref={keyboardGroupRef} position={[0, -0.16, 0.36]} rotation={[-0.16, 0, 0]}>
          {/* Brushed Titanium Chassis Tray */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.56, 0.02, 0.21]} />
            <meshStandardMaterial color="#1e293b" metalness={0.86} roughness={0.26} />
          </mesh>
          {/* Illuminated Recessed Switch Bed */}
          <mesh position={[0, 0.0108, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.51, 0.175]} />
            <meshBasicMaterial
              ref={keyboardDeckGlowRef}
              color={isTypingPose ? "#38bdf8" : "#6366f1"}
              transparent
              opacity={0.55}
            />
          </mesh>
          {/* Beveled Matte Ergonomic Palm Wrist-Rest */}
          <mesh position={[0, -0.004, 0.135]}>
            <boxGeometry args={[0.54, 0.014, 0.058]} />
            <meshStandardMaterial color="#0f172a" roughness={0.65} metalness={0.15} />
          </mesh>
          {/* 56 Physical Sculpted 3D Keycaps Rendered in 1 Instanced Draw Call */}
          <instancedMesh ref={keycapsMeshRef} args={[undefined, undefined, KEYCAP_LAYOUT.length]}>
            <boxGeometry args={[1, 0.014, 0.024]} />
            <meshStandardMaterial color="#111827" roughness={0.42} metalness={0.35} />
          </instancedMesh>
          {/* Supporting Slim Chrome Pivot Arm below Keyboard */}
          <mesh position={[0, -0.04, -0.08]} rotation={[0.45, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.018, 0.14, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>

        {/* Hideable Floating HUD Info Screen */}
        <group ref={screenGroupRef} position={[0.72, 0.02, 0.5]} rotation={[0, -0.45, 0]}>
          <mesh>
            <planeGeometry args={[0.74, 0.46]} />
            <meshBasicMaterial map={screenTex} transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Full-Body Rigged Avatar:
 * 1) "wave" -> Friendly standing wave (full body immediately visible from frame 1!)
 * 2) "sitting-typing" -> Upright on ergonomic chair typing on realistic 3D keyboard
 * 3) "standing-texting" -> Pulls iPhone from pocket; holds clearly visible Pro iPhone (with Apple logo & 3-camera back)
 */
export function RiggedAvatarDirector({
  pose,
  throneActive,
  speaking,
  isLight,
  anisotropy,
  bodySyncRef,
  onPhoneStow,
  onReady,
  onFailed,
}: {
  pose: AvatarPoseName;
  throneActive: boolean;
  speaking: boolean;
  isLight: boolean;
  anisotropy: number;
  bodySyncRef: MutableRefObject<AvatarBodySync>;
  onPhoneStow?: () => void;
  onReady: () => void;
  onFailed: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Partial<Record<AvatarPoseName, THREE.AnimationAction>>>({});
  const currentPoseRef = useRef<AvatarPoseName>("wave");
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const neckBoneRef = useRef<THREE.Bone | null>(null);
  const spineBoneRef = useRef<THREE.Bone | null>(null);
  const spine2BoneRef = useRef<THREE.Bone | null>(null);
  const hipsBoneRef = useRef<THREE.Bone | null>(null);
  const footBoneRef = useRef<THREE.Bone | null>(null);
  const rightHandBoneRef = useRef<THREE.Bone | null>(null);
  const leftHandBoneRef = useRef<THREE.Bone | null>(null);
  const rightPalmBoneRef = useRef<THREE.Bone | null>(null);
  const leftPalmBoneRef = useRef<THREE.Bone | null>(null);
  const phoneGroupRef = useRef<THREE.Group>(null);
  const autoYawRef = useRef<number>(-Math.PI / 2);

  // Full physical Pocket-Out -> Palm-Grip -> Pocket-In state machine
  const phoneModeRef = useRef<"hidden" | "drawing" | "held" | "stowing">("hidden");
  const phoneAnimTRef = useRef(0);
  const lastPhoneWorldPosRef = useRef(new THREE.Vector3(0, -0.05, 0.25));
  const onPhoneStowRef = useRef(onPhoneStow);
  onPhoneStowRef.current = onPhoneStow;

  const holoUniformsRef = useRef({
    uTime: { value: 0 },
    uSpeak: { value: 0 },
    uReveal: { value: 0 },
    uTint: { value: new THREE.Color(isLight ? "#0ea5e9" : "#22d3ee") },
  });
  const revealStartRef = useRef<number | null>(null);

  const [model, setModel] = useState<THREE.Group | null>(null);
  const { pointer, viewport, size } = useThree();

  const onReadyRef = useRef(onReady);
  const onFailedRef = useRef(onFailed);
  onReadyRef.current = onReady;
  onFailedRef.current = onFailed;

  const phoneScreenTex = useMemo(() => {
    const t = createPhoneScreenTexture();
    t.anisotropy = anisotropy;
    return t;
  }, [anisotropy]);

  const phoneBackTex = useMemo(() => {
    const t = createIPhoneBackTexture();
    t.anisotropy = anisotropy;
    return t;
  }, [anisotropy]);

  useEffect(() => {
    return () => {
      phoneScreenTex.dispose();
      phoneBackTex.dispose();
    };
  }, [phoneScreenTex, phoneBackTex]);

  useEffect(() => {
    holoUniformsRef.current.uTint.value.set(isLight ? "#0ea5e9" : "#22d3ee");
  }, [isLight]);

  useEffect(() => {
    let disposed = false;

    const texLoader = new THREE.TextureLoader();
    const colorMap = texLoader.load("./assets/models/standing-color.jpg");
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.flipY = false;
    colorMap.anisotropy = anisotropy;

    const normalMap = texLoader.load("./assets/models/standing-normal.png");
    normalMap.flipY = false;
    normalMap.anisotropy = anisotropy;

    const ormMap = texLoader.load("./assets/models/standing-orm.jpg");
    ormMap.flipY = false;
    ormMap.anisotropy = anisotropy;

    const pbrMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughnessMap: ormMap,
      aoMap: ormMap,
      aoMapIntensity: 0.42,
      color: new THREE.Color(0xffffff),
      emissive: new THREE.Color("#083344"),
      emissiveIntensity: 0.08,
      roughness: 0.78,
      metalness: 0.06,
      side: THREE.FrontSide,
    });

    // Fast shimmering full-body scan wave WITHOUT half-body vertex/pixel discarding!
    pbrMat.onBeforeCompile = (shader) => {
      shader.uniforms.uHoloTime = holoUniformsRef.current.uTime;
      shader.uniforms.uHoloSpeak = holoUniformsRef.current.uSpeak;
      shader.uniforms.uHoloReveal = holoUniformsRef.current.uReveal;
      shader.uniforms.uHoloTint = holoUniformsRef.current.uTint;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vHoloWorldPos;`
        )
        .replace(
          "#include <worldpos_vertex>",
          `#include <worldpos_vertex>
vec4 holoWp = vec4(transformed, 1.0);
#ifdef USE_SKINNING
holoWp = skinned;
#endif
holoWp = modelMatrix * holoWp;
vHoloWorldPos = holoWp.xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vHoloWorldPos;
uniform float uHoloTime;
uniform float uHoloSpeak;
uniform float uHoloReveal;
uniform vec3 uHoloTint;`
        )
        .replace(
          "#include <dithering_fragment>",
          `float scanY = mix(-1.25, 1.35, smoothstep(0.0, 1.0, uHoloReveal));
float hDelta = vHoloWorldPos.y - scanY;
float beamBand = (uHoloReveal < 0.995) ? exp(-abs(hDelta) * 22.0) * 1.15 : 0.0;
vec3 holoViewDir = normalize(vViewPosition);
float rim = pow(1.0 - max(0.0, dot(normalize(vNormal), holoViewDir)), 2.8);
float scanLine = 0.5 + 0.5 * sin(vHoloWorldPos.y * 42.0 - uHoloTime * 5.0);
float aura = (0.14 + 0.14 * uHoloSpeak + 0.08 * scanLine) * rim;
gl_FragColor.rgb += uHoloTint * (aura + beamBand);
#include <dithering_fragment>`
        );
    };

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      "./assets/models/waving-motion.glb",
      async (gltf) => {
        if (disposed) return;

        const charRoot = gltf.scene;
        let headBone: THREE.Object3D | null = null;
        let neckBone: THREE.Object3D | null = null;
        let spineBone: THREE.Object3D | null = null;
        let spine2Bone: THREE.Object3D | null = null;
        let hipsBone: THREE.Object3D | null = null;
        let leftShoulder: THREE.Object3D | null = null;
        let rightShoulder: THREE.Object3D | null = null;
        let footBone: THREE.Object3D | null = null;
        let rightHandBone: THREE.Object3D | null = null;
        let leftHandBone: THREE.Object3D | null = null;
        let rightPalmBone: THREE.Object3D | null = null;
        let leftPalmBone: THREE.Object3D | null = null;

        charRoot.traverse((obj) => {
          const anyObj = obj as THREE.Mesh;
          if (anyObj.isMesh) {
            anyObj.material = pbrMat;
            anyObj.frustumCulled = false;
          }
          const n = obj.name.toLowerCase();
          if (!hipsBone && n.includes("hips")) hipsBone = obj;
          if (!headBone && n.includes("head")) headBone = obj;
          if (!neckBone && n.includes("neck")) neckBone = obj;
          if (!spineBone && n.endsWith("spine")) spineBone = obj;
          if (!spine2Bone && n.includes("spine2")) spine2Bone = obj;
          if (!leftShoulder && n.includes("leftshoulder")) leftShoulder = obj;
          if (!rightShoulder && n.includes("rightshoulder")) rightShoulder = obj;
          if (!footBone && n.includes("leftfoot")) footBone = obj;
          if (!rightHandBone && n.endsWith("righthand")) rightHandBone = obj;
          if (!leftHandBone && n.endsWith("lefthand")) leftHandBone = obj;
          if (!rightPalmBone && n.includes("righthandmiddle1")) rightPalmBone = obj;
          if (!leftPalmBone && n.includes("lefthandmiddle1")) leftPalmBone = obj;
        });

        headBoneRef.current = headBone as THREE.Bone | null;
        neckBoneRef.current = neckBone as THREE.Bone | null;
        spineBoneRef.current = spineBone as THREE.Bone | null;
        spine2BoneRef.current = spine2Bone as THREE.Bone | null;
        hipsBoneRef.current = hipsBone as THREE.Bone | null;
        footBoneRef.current = footBone as THREE.Bone | null;
        rightHandBoneRef.current = rightHandBone as THREE.Bone | null;
        leftHandBoneRef.current = leftHandBone as THREE.Bone | null;
        rightPalmBoneRef.current = rightPalmBone as THREE.Bone | null;
        leftPalmBoneRef.current = leftPalmBone as THREE.Bone | null;

        charRoot.updateMatrixWorld(true);
        const rawBox = new THREE.Box3().setFromObject(charRoot);
        const sizeVec = new THREE.Vector3();
        rawBox.getSize(sizeVec);
        const normScale = 2.08 / Math.max(sizeVec.y, 0.001);
        charRoot.scale.setScalar(normScale);
        charRoot.updateMatrixWorld(true);

        const mixer = new THREE.AnimationMixer(charRoot);
        mixerRef.current = mixer;

        if (gltf.animations.length > 0) {
          const rawClip = gltf.animations[0];
          const rotOnlyTracks = rawClip.tracks.filter(
            (tr) =>
              !tr.name.endsWith(".scale") &&
              !tr.name.endsWith(".position") &&
              !tr.name.endsWith(".translation")
          );
          const waveClip = new THREE.AnimationClip("wave", rawClip.duration, rotOnlyTracks);
          const waveAction = mixer.clipAction(waveClip);
          waveAction.play();
          actionsRef.current.wave = waveAction;
          mixer.update(0.04);
        }

        charRoot.updateMatrixWorld(true);
        const finalBox = new THREE.Box3().setFromObject(charRoot);
        const finalCenter = new THREE.Vector3();
        finalBox.getCenter(finalCenter);

        if (footBoneRef.current) {
          const fPos = new THREE.Vector3();
          footBoneRef.current.getWorldPosition(fPos);
          charRoot.position.set(-finalCenter.x, -1.14 - (fPos.y - 0.09), -finalCenter.z);
        } else {
          charRoot.position.set(-finalCenter.x, -1.14 - finalBox.min.y, -finalCenter.z);
        }

        charRoot.updateMatrixWorld(true);
        if (leftShoulder && rightShoulder) {
          const lPos = new THREE.Vector3();
          const rPos = new THREE.Vector3();
          (leftShoulder as THREE.Bone).getWorldPosition(lPos);
          (rightShoulder as THREE.Bone).getWorldPosition(rPos);
          const shoulderVec = lPos.sub(rPos);
          autoYawRef.current = Math.atan2(shoulderVec.z, shoulderVec.x);
        }

        setModel(charRoot);
        onReadyRef.current();

        // Stream the 2 active Mixamo clips (cached fast!)
        const entries = Object.entries(CLIP_URLS) as [
          Exclude<AvatarPoseName, "wave">,
          string,
        ][];
        await Promise.all(
          entries.map(async ([key, url]) => {
            try {
              const res = await fetch(url, { cache: "force-cache" });
              if (!res.ok || disposed) return;
              const data = (await res.json()) as CompactClipJson;
              if (disposed) return;
              const tracks = data.tracks.map(
                (t) => new THREE.QuaternionKeyframeTrack(t.name, t.times, t.values)
              );
              const clip = new THREE.AnimationClip(key, data.duration, tracks);
              const action = mixer.clipAction(clip);
              action.enabled = true;
              action.setEffectiveWeight(0);
              actionsRef.current[key] = action;
            } catch {
              // Ignore optional clip fetch failure gracefully
            }
          })
        );
      },
      undefined,
      () => {
        if (!disposed) onFailedRef.current();
      }
    );

    return () => {
      disposed = true;
      mixerRef.current?.stopAllAction();
      pbrMat.dispose();
      colorMap.dispose();
      normalMap.dispose();
      ormMap.dispose();
    };
  }, [anisotropy]);

  // Crossfade smoothly whenever pose switches & trigger physical Pocket-Draw / Pocket-Stow
  useEffect(() => {
    const prevKey = currentPoseRef.current;
    const nextAction = actionsRef.current[pose];
    const prevAction = actionsRef.current[prevKey];
    if (nextAction && prevKey !== pose) {
      nextAction.reset().stopFading().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (prevAction && prevAction !== nextAction) {
        prevAction.stopFading().crossFadeTo(nextAction, 0.42, false);
      }
      currentPoseRef.current = pose;
    }
    if (pose === "standing-texting") {
      if (phoneModeRef.current === "hidden" || phoneModeRef.current === "stowing") {
        phoneModeRef.current = "drawing";
        phoneAnimTRef.current = 0;
      }
    } else if (phoneModeRef.current === "drawing" || phoneModeRef.current === "held") {
      phoneModeRef.current = "stowing";
      phoneAnimTRef.current = 0;
      onPhoneStowRef.current?.();
    }
  }, [pose]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (revealStartRef.current === null) revealStartRef.current = t;
    const revealElapsed = t - revealStartRef.current;

    holoUniformsRef.current.uTime.value = t;
    holoUniformsRef.current.uReveal.value = Math.min(1, revealElapsed / 0.65);
    holoUniformsRef.current.uSpeak.value = THREE.MathUtils.lerp(
      holoUniformsRef.current.uSpeak.value,
      speaking ? 1 : 0,
      0.12
    );

    if (currentPoseRef.current !== pose && actionsRef.current[pose]) {
      const nextAct = actionsRef.current[pose]!;
      const prevAct = actionsRef.current[currentPoseRef.current];
      nextAct.reset().stopFading().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (prevAct && prevAct !== nextAct) {
        prevAct.stopFading().crossFadeTo(nextAct, 0.42, false);
      }
      currentPoseRef.current = pose;
    }

    const activeAct = actionsRef.current[currentPoseRef.current];
    if (activeAct) {
      if (currentPoseRef.current === "wave") {
        activeAct.setEffectiveTimeScale(0.65);
      } else if (currentPoseRef.current === "sitting-typing") {
        activeAct.setEffectiveTimeScale(1.18);
      } else {
        activeAct.setEffectiveTimeScale(1.25);
      }
    }

    mixerRef.current?.update(dt);

    // Subtle natural breathing; zero neck nodding/bobbing
    if (spineBoneRef.current) {
      spineBoneRef.current.rotation.x += Math.sin(t * 2.0) * 0.015;
    }

    const yaw = THREE.MathUtils.clamp(pointer.x * 0.16, -0.22, 0.22);
    const pitch = THREE.MathUtils.clamp(-pointer.y * 0.06, -0.08, 0.08);
    if (headBoneRef.current) {
      headBoneRef.current.rotation.y += yaw * 0.2;
      headBoneRef.current.rotation.x += pitch * 0.12;
    }
    if (neckBoneRef.current) {
      neckBoneRef.current.rotation.y += yaw * 0.08;
    }

    if (rootRef.current && model) {
      const isSeated = throneActive && currentPoseRef.current === "sitting-typing";

      model.updateMatrixWorld(true);

      if (isSeated && hipsBoneRef.current) {
        const hipsW = new THREE.Vector3();
        hipsBoneRef.current.getWorldPosition(hipsW);
        const targetOffsetY = model.position.y + (-0.43 - hipsW.y);
        model.position.y = THREE.MathUtils.lerp(model.position.y, targetOffsetY, 0.15);
        model.position.z = THREE.MathUtils.lerp(model.position.z, 0.03, 0.14);
      } else if (footBoneRef.current) {
        const footW = new THREE.Vector3();
        footBoneRef.current.getWorldPosition(footW);
        const targetStandY = model.position.y + (-1.14 - (footW.y - 0.09));
        model.position.y = THREE.MathUtils.lerp(model.position.y, targetStandY, 0.15);
        model.position.z = THREE.MathUtils.lerp(model.position.z, 0, 0.14);
      }

      const aspect = size.width / Math.max(size.height, 1);
      const baseScale = aspect < 0.85 ? 0.88 : viewport.width < 4.5 ? 0.92 : 1;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        autoYawRef.current + pointer.x * 0.12,
        0.09
      );
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, baseScale, 0.1)
      );

      model.updateMatrixWorld(true);
      if (hipsBoneRef.current) hipsBoneRef.current.getWorldPosition(bodySyncRef.current.hipsPos);
      if (spine2BoneRef.current) {
        spine2BoneRef.current.getWorldPosition(bodySyncRef.current.spinePos);
      } else if (spineBoneRef.current) {
        spineBoneRef.current.getWorldPosition(bodySyncRef.current.spinePos);
      }
      if (headBoneRef.current) headBoneRef.current.getWorldPosition(bodySyncRef.current.headPos);
      if (leftHandBoneRef.current) {
        leftHandBoneRef.current.getWorldPosition(bodySyncRef.current.leftHandPos);
      }
      if (rightHandBoneRef.current) {
        rightHandBoneRef.current.getWorldPosition(bodySyncRef.current.rightHandPos);
      }
      bodySyncRef.current.valid = true;

      // Real Palm-Locked Grip + Pocket-Out & Back-In-Pocket Physics State Machine
      if (phoneGroupRef.current && bodySyncRef.current.valid) {
        const hips = bodySyncRef.current.hipsPos;
        // Right trouser pocket rim cleanly tucked against hip/thigh
        const pocketPos = new THREE.Vector3(hips.x - 0.16, hips.y - 0.14, hips.z + 0.03);

        const rPalm = new THREE.Vector3();
        const lPalm = new THREE.Vector3();
        if (rightPalmBoneRef.current) {
          rightPalmBoneRef.current.getWorldPosition(rPalm);
        } else {
          rPalm.copy(bodySyncRef.current.rightHandPos);
        }
        if (leftPalmBoneRef.current) {
          leftPalmBoneRef.current.getWorldPosition(lPalm);
        } else {
          lPalm.copy(bodySyncRef.current.leftHandPos);
        }

        const palmDist = rPalm.distanceTo(lPalm);
        const cupFactor = 1 - THREE.MathUtils.smoothstep(palmDist, 0.12, 0.28);

        // Position phone IN the palm plane between fingers & thumbs (not floating forward!)
        const rightPalmHold = new THREE.Vector3(rPalm.x + 0.012, rPalm.y + 0.018, rPalm.z + 0.004);
        const cuppedGripHold = new THREE.Vector3(
          (lPalm.x + rPalm.x) * 0.5 + 0.002,
          (lPalm.y + rPalm.y) * 0.5 + 0.018,
          (lPalm.z + rPalm.z) * 0.5 + 0.005
        );
        const handTarget = rightPalmHold.lerp(cuppedGripHold, cupFactor);

        // Match natural human left-to-right hand azimuth dynamically
        const handYaw = THREE.MathUtils.clamp(
          Math.atan2(rPalm.z - lPalm.z, lPalm.x - rPalm.x) * 0.45 - 0.16,
          -0.36,
          0.18
        );

        const clipTime = activeAct ? activeAct.time % Math.max(activeAct.getClip().duration, 1) : 0;
        const pMode = phoneModeRef.current;

        if (pMode === "drawing" || pMode === "held") {
          // Track exact Mixamo clip cycle: hidden inside pocket (0..0.8s & 22.1..23.5s), pulling out (0.8..1.6s), putting back (20.8..22.1s)
          const handLift = Math.max(rPalm.y, lPalm.y) - pocketPos.y;

          if (clipTime < 0.78 || clipTime > 22.15 || handLift < 0.03) {
            // Completely inside pocket -> invisible!
            phoneGroupRef.current.visible = false;
            lastPhoneWorldPosRef.current.copy(pocketPos);
          } else if (clipTime < 1.55) {
            // Pulling cleanly out of right pocket into hand
            const drawFrac = THREE.MathUtils.smoothstep(clipTime, 0.78, 1.55);
            const cur = new THREE.Vector3().lerpVectors(pocketPos, handTarget, drawFrac);
            phoneGroupRef.current.visible = true;
            phoneGroupRef.current.position.copy(cur);
            phoneGroupRef.current.scale.setScalar((0.18 + drawFrac * 0.82) * baseScale);
            phoneGroupRef.current.rotation.set(
              THREE.MathUtils.lerp(0.1, 0.48, drawFrac),
              handYaw * drawFrac,
              THREE.MathUtils.lerp(-0.18, 0.04, drawFrac)
            );
            lastPhoneWorldPosRef.current.copy(cur);
          } else if (clipTime >= 20.8) {
            // Putting phone cleanly BACK into pocket at end of cycle
            const putFrac = THREE.MathUtils.smoothstep(clipTime, 20.8, 22.15);
            const cur = new THREE.Vector3().lerpVectors(handTarget, pocketPos, putFrac);
            phoneGroupRef.current.visible = putFrac < 0.92;
            phoneGroupRef.current.position.copy(cur);
            phoneGroupRef.current.scale.setScalar(Math.max(0.08, (1 - putFrac * 0.88) * baseScale));
            phoneGroupRef.current.rotation.set(
              THREE.MathUtils.lerp(0.48, 0.08, putFrac),
              handYaw * (1 - putFrac),
              THREE.MathUtils.lerp(0.04, -0.2, putFrac)
            );
            lastPhoneWorldPosRef.current.copy(cur);
          } else {
            // Actively held cleanly inside cupped hands (~30 deg ergonomic texting tilt)
            phoneModeRef.current = "held";
            phoneGroupRef.current.visible = true;
            phoneGroupRef.current.position.lerp(handTarget, 0.5);
            phoneGroupRef.current.scale.setScalar(baseScale);
            phoneGroupRef.current.rotation.set(
              THREE.MathUtils.lerp(0.58, 0.46, cupFactor),
              handYaw,
              0.04 * cupFactor
            );
            lastPhoneWorldPosRef.current.copy(phoneGroupRef.current.position);
          }
        } else if (pMode === "stowing") {
          // Switching to Typing/Wave: briskly tuck phone into pocket & hide cleanly before hands reach keyboard!
          phoneAnimTRef.current = Math.min(1, phoneAnimTRef.current + dt / 0.26);
          const ease = phoneAnimTRef.current * phoneAnimTRef.current;
          const cur = new THREE.Vector3().lerpVectors(
            lastPhoneWorldPosRef.current,
            pocketPos,
            ease
          );
          phoneGroupRef.current.visible = phoneAnimTRef.current < 0.88;
          phoneGroupRef.current.position.copy(cur);
          phoneGroupRef.current.scale.setScalar(Math.max(0.05, (1 - ease * 0.9) * baseScale));
          phoneGroupRef.current.rotation.set(
            THREE.MathUtils.lerp(0.46, 0.05, ease),
            handYaw * (1 - ease),
            THREE.MathUtils.lerp(0.04, -0.22, ease)
          );
          if (phoneAnimTRef.current >= 1) {
            phoneModeRef.current = "hidden";
            phoneGroupRef.current.visible = false;
          }
        } else {
          phoneGroupRef.current.visible = false;
        }
      }
    }
  });

  return (
    <group>
      <group ref={rootRef}>{model && <primitive object={model} />}</group>

      {/* Natural Pro Phone Prop (Right size to fit cleanly INSIDE cupped hands + Silver Back & Apple Logo) */}
      <group ref={phoneGroupRef} visible={false}>
        {/* Brushed Titanium Unibody Frame */}
        <mesh frustumCulled={false}>
          <boxGeometry args={[0.102, 0.205, 0.013]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.2} />
        </mesh>

        {/* Back Silver-Titanium Frosted Glass + Crisp Obsidian Apple Logo (+Z facing viewer camera) */}
        <mesh position={[0, 0, 0.0068]} frustumCulled={false}>
          <planeGeometry args={[0.096, 0.198]} />
          <meshStandardMaterial
            map={phoneBackTex}
            roughness={0.28}
            metalness={0.22}
          />
        </mesh>

        {/* Raised Pro Triple-Camera Bump Island (Top-Left of Backplate) */}
        <group position={[-0.022, 0.062, 0.0095]}>
          <mesh frustumCulled={false}>
            <boxGeometry args={[0.044, 0.048, 0.0055]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.22} />
          </mesh>
          {/* 3 Sapphire Optical Camera Lenses */}
          {(
            [
              [-0.011, 0.012],
              [-0.011, -0.012],
              [0.011, 0.0],
            ] as const
          ).map(([lx, ly], idx) => (
            <group key={idx} position={[lx, ly, 0.0036]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh frustumCulled={false}>
                <cylinderGeometry args={[0.0082, 0.0088, 0.0036, 20]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.96} roughness={0.14} />
              </mesh>
              <mesh position={[0, 0.002, 0]} frustumCulled={false}>
                <cylinderGeometry args={[0.006, 0.006, 0.001, 18]} />
                <meshBasicMaterial color="#020617" />
              </mesh>
              <mesh position={[0.002, 0.0025, 0.001]} frustumCulled={false}>
                <circleGeometry args={[0.0018, 10]} />
                <meshBasicMaterial color="#38bdf8" />
              </mesh>
            </group>
          ))}
          {/* Warm LED Flash + LiDAR */}
          <mesh position={[0.011, 0.013, 0.0034]} frustumCulled={false}>
            <circleGeometry args={[0.0038, 12]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh position={[0.011, -0.013, 0.0034]} frustumCulled={false}>
            <circleGeometry args={[0.0038, 12]} />
            <meshBasicMaterial color="#090d16" />
          </mesh>
        </group>

        {/* Inner Glowing OLED Screen facing Kamlesh's face (-Z side) */}
        <mesh position={[0, 0, -0.0068]} rotation={[0, Math.PI, 0]} frustumCulled={false}>
          <planeGeometry args={[0.094, 0.194]} />
          <meshBasicMaterial map={phoneScreenTex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
