import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export type AvatarPoseName =
  | "wave"
  | "standing-texting"
  | "male-sitting"
  | "sitting-rubbing"
  | "sitting-talking"
  | "sitting-typing";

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
  "male-sitting": "./assets/models/clips/male-sitting.json",
  "sitting-rubbing": "./assets/models/clips/sitting-rubbing.json",
  "sitting-talking": "./assets/models/clips/sitting-talking.json",
  "sitting-typing": "./assets/models/clips/sitting-typing.json",
  "standing-texting": "./assets/models/clips/standing-texting.json",
};

const SKILL_BADGES = [
  { label: "AI PROMPT", color: "#38bdf8" },
  { label: "BRAND", color: "#f59e0b" },
  { label: "UI / UX", color: "#c084fc" },
  { label: "MOTION", color: "#f43f5e" },
  { label: "3D WEB", color: "#2dd4bf" },
  { label: "VFX", color: "#fbbf24" },
];

function createSkillOrbTexture(label: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  ctx.clearRect(0, 0, 256, 96);
  ctx.fillStyle = "rgba(12, 10, 28, 0.9)";
  ctx.beginPath();
  ctx.roundRect(6, 12, 244, 72, 36);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 30px Space Grotesk, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 49);
  return tex;
}

function createFrontScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, "rgba(11, 17, 38, 0.94)");
  grad.addColorStop(1, "rgba(30, 14, 52, 0.94)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 304);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 22px Space Grotesk, Arial, sans-serif";
  ctx.fillText("KS · AVATAR AI CORE", 32, 52);

  ctx.fillStyle = "#fde68a";
  ctx.font = "800 34px Space Grotesk, Arial, sans-serif";
  ctx.fillText("KAMLESH KUMAR", 32, 98);

  const bars = [
    ["AI Prompt Workflows", 0.92, "#38bdf8"],
    ["Graphic & Brand Design", 0.94, "#f59e0b"],
    ["Motion & Storyboarding", 0.88, "#ec4899"],
    ["App / Web UI Mockups", 0.90, "#34d399"],
  ] as const;

  bars.forEach(([title, ratio, col], i) => {
    const y = 138 + i * 42;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 18px Inter, Arial, sans-serif";
    ctx.fillText(title, 32, y);

    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(32, y + 8, 446, 10);
    ctx.fillStyle = col;
    ctx.fillRect(32, y + 8, Math.round(446 * ratio), 10);
  });

  return tex;
}

function createPhoneScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!ctx) return tex;

  ctx.fillStyle = "#0b1124";
  ctx.fillRect(0, 0, 128, 256);

  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(14, 34, 72, 24);
  ctx.fillStyle = "#7c3aed";
  ctx.fillRect(42, 72, 72, 28);
  ctx.fillStyle = "#0ea5e9";
  ctx.fillRect(14, 114, 82, 26);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(36, 156, 78, 24);
  return tex;
}

/**
 * Stepped Obsidian/Gold Arena Floor + Overhead Violet-Gold Portal Reflection +
 * Floating Rock Shards + Ornate Skills Throne + Floating Keyboard + Hideable Screen.
 */
export function AvatarThroneEnvironment({
  throneActive,
  showScreen,
  isTypingPose,
  speaking,
  isLight,
}: {
  throneActive: boolean;
  showScreen: boolean;
  isTypingPose: boolean;
  speaking: boolean;
  isLight: boolean;
}) {
  const portalRingRef = useRef<THREE.Mesh>(null);
  const floorRingRef = useRef<THREE.Mesh>(null);
  const throneGroupRef = useRef<THREE.Group>(null);
  const screenGroupRef = useRef<THREE.Group>(null);
  const skillsOrbitRef = useRef<THREE.Group>(null);
  const shardsRef = useRef<THREE.Group>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const keyGlowRef = useRef<THREE.MeshBasicMaterial>(null);

  const throneAnimRef = useRef(0);
  const screenAnimRef = useRef(1);
  const startTimeRef = useRef<number | null>(null);

  const screenTex = useMemo(() => createFrontScreenTexture(), []);
  const skillTextures = useMemo(
    () => SKILL_BADGES.map((s) => createSkillOrbTexture(s.label, s.color)),
    []
  );

  const { sparkGeom, portalBeamMat, floorBeamMat } = useMemo(() => {
    const count = 44;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const layer = (i % 10) / 10;
      const r = 0.28 + layer * 0.72;
      arr[i * 3] = Math.cos(a * 2.3) * r;
      arr[i * 3 + 1] = -1.16 + layer * 2.35;
      arr[i * 3 + 2] = Math.sin(a * 2.3) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));

    const makeCone = (bottomHex: string, topHex: string, invertFade: boolean) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uBoost: { value: 1 },
          uColorA: { value: new THREE.Color(bottomHex) },
          uColorB: { value: new THREE.Color(topHex) },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalView = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uBoost;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            float vFade = ${invertFade ? "pow(vUv.y, 1.4)" : "pow(1.0 - vUv.y, 1.45)"};
            float facing = abs(dot(normalize(vNormalView), normalize(vViewDir)));
            float softEdge = smoothstep(0.06, 0.56, facing);
            float rays = 0.74 + 0.26 * sin(vUv.x * 36.0 + uTime * 2.1);
            vec3 col = mix(uColorA, uColorB, vUv.y);
            float alpha = vFade * softEdge * rays * 0.26 * uBoost;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.62));
          }
        `,
      });

    return {
      sparkGeom: g,
      floorBeamMat: makeCone(isLight ? "#38bdf8" : "#22d3ee", "#a855f7", false),
      portalBeamMat: makeCone("#a855f7", "#f59e0b", true),
    };
  }, [isLight]);

  useEffect(() => {
    return () => {
      screenTex.dispose();
      skillTextures.forEach((t) => t.dispose());
      sparkGeom.dispose();
      floorBeamMat.dispose();
      portalBeamMat.dispose();
    };
  }, [screenTex, skillTextures, sparkGeom, floorBeamMat, portalBeamMat]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (startTimeRef.current === null) startTimeRef.current = t;
    const age = t - startTimeRef.current;

    floorBeamMat.uniforms.uTime.value = t;
    floorBeamMat.uniforms.uBoost.value = age < 1.8 ? 1.55 : throneActive ? 1.15 : 0.85;
    portalBeamMat.uniforms.uTime.value = t;
    portalBeamMat.uniforms.uBoost.value = throneActive ? 1.25 : 0.25;

    // Smooth Throne materialization/vanish animation (0 -> 1)
    const targetThrone = throneActive ? 1 : 0;
    throneAnimRef.current = THREE.MathUtils.lerp(
      throneAnimRef.current,
      targetThrone,
      1 - Math.exp(-dt * 4.5)
    );
    const tp = throneAnimRef.current;

    if (throneGroupRef.current) {
      throneGroupRef.current.visible = tp > 0.02;
      const eased = tp * tp * (3 - 2 * tp);
      throneGroupRef.current.position.y = THREE.MathUtils.lerp(-0.95, 0, eased);
      throneGroupRef.current.scale.setScalar(0.55 + eased * 0.45);
    }

    // Hideable Floating Screen toggle smoothly animates out/in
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
      screenGroupRef.current.position.y = -0.05 + Math.sin(t * 2.0) * 0.022;
    }

    if (keyGlowRef.current) {
      keyGlowRef.current.opacity = isTypingPose
        ? 0.72 + Math.sin(t * 14.0) * 0.22
        : 0.42;
    }

    if (skillsOrbitRef.current) {
      skillsOrbitRef.current.rotation.y = t * 0.35;
    }

    if (shardsRef.current) {
      shardsRef.current.rotation.y = -t * 0.14;
      shardsRef.current.position.y = Math.sin(t * 1.4) * 0.04;
    }

    if (floorRingRef.current) {
      floorRingRef.current.rotation.z += dt * (speaking ? 0.75 : 0.32);
    }
    if (portalRingRef.current) {
      portalRingRef.current.rotation.z -= dt * (throneActive ? 0.8 : 0.25);
    }

    if (sparksRef.current) {
      const posAttr = sparkGeom.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const surge = age < 2.2 || (throneActive && tp < 0.92);
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += dt * (surge ? 1.15 : 0.22);
        if (arr[i + 1] > 1.15) arr[i + 1] = -1.16;
      }
      posAttr.needsUpdate = true;
      sparksRef.current.rotation.y += dt * (surge ? 1.1 : 0.22);
    }
  });

  const cyanHex = isLight ? "#0284c7" : "#22d3ee";

  return (
    <group>
      {/* Stepped Octagonal Arena Floor + Glowing Golden Rim */}
      <mesh position={[0, -1.24, 0]}>
        <cylinderGeometry args={[1.05, 1.22, 0.1, 8]} />
        <meshStandardMaterial color="#161626" metalness={0.78} roughness={0.32} />
      </mesh>
      <mesh position={[0, -1.17, 0]}>
        <cylinderGeometry args={[0.76, 0.88, 0.05, 8]} />
        <meshStandardMaterial color="#0b0f1e" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.56, 32]} />
        <meshBasicMaterial color={isLight ? "#7dd3fc" : "#67e8f9"} transparent opacity={0.86} />
      </mesh>
      <mesh ref={floorRingRef} position={[0, -1.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.82, 8]} />
        <meshBasicMaterial color={cyanHex} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Upward Floor Optical Projection Cone */}
      <mesh position={[0, -0.02, 0]} material={floorBeamMat}>
        <cylinderGeometry args={[1.05, 0.36, 2.26, 32, 1, true]} />
      </mesh>

      {/* Overhead Violet/Gold Portal Reflection Ring & Cone */}
      <mesh ref={portalRingRef} position={[0, 1.32, -0.25]} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[0.88, 0.028, 12, 48]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={throneActive ? 0.85 : 0.38} />
      </mesh>
      <mesh position={[0, 0.2, -0.22]} material={portalBeamMat}>
        <cylinderGeometry args={[0.92, 0.45, 2.2, 32, 1, true]} />
      </mesh>

      {/* Floating Perimeter Crystal Rock Shards (Free Fire Portal Arena Atmosphere) */}
      <group ref={shardsRef}>
        {[
          [-1.35, -0.65, -0.55, 0.14],
          [1.38, -0.55, -0.45, 0.16],
          [-1.12, 0.48, -0.82, 0.11],
          [1.15, 0.54, -0.78, 0.12],
          [-0.85, -0.95, 0.45, 0.09],
          [0.92, -0.92, 0.48, 0.1],
        ].map(([x, y, z, s], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[idx, idx * 0.7, 0.4]}>
            <octahedronGeometry args={[s, 0]} />
            <meshStandardMaterial
              color="#1e1b38"
              emissive={idx % 2 === 0 ? "#7c3aed" : "#f59e0b"}
              emissiveIntensity={0.45}
              metalness={0.6}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Rising Energy Sparks */}
      <points ref={sparksRef} geometry={sparkGeom}>
        <pointsMaterial
          color="#67e8f9"
          size={0.045}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* ================================================================
          ORNATE METALLIC GOLD & OBSIDIAN SKILLS THRONE + KEYBOARD + SCREEN
         ================================================================ */}
      <group ref={throneGroupRef}>
        {/* Angled Golden Light Pillars Flanking the Throne */}
        <mesh position={[-1.02, 0.15, -0.58]} rotation={[0, 0, -0.2]}>
          <boxGeometry args={[0.1, 1.95, 0.1]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.95}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[1.02, 0.15, -0.58]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.1, 1.95, 0.1]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.95}
            metalness={0.5}
          />
        </mesh>

        {/* Throne Pedestal + Velvet/Obsidian Cushion */}
        <mesh position={[0, -0.88, -0.1]}>
          <boxGeometry args={[0.78, 0.56, 0.62]} />
          <meshStandardMaterial color="#18122b" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.58, -0.06]}>
          <boxGeometry args={[0.84, 0.12, 0.68]} />
          <meshStandardMaterial color="#311042" roughness={0.6} metalness={0.2} />
        </mesh>
        <mesh position={[0, -0.52, 0.26]}>
          <boxGeometry args={[0.88, 0.04, 0.06]} />
          <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* High Sculpted Throne Backrest & Royal Gold Wings */}
        <mesh position={[0, 0.16, -0.4]}>
          <boxGeometry args={[0.78, 1.44, 0.12]} />
          <meshStandardMaterial color="#160f29" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.22, -0.35]}>
          <boxGeometry args={[0.58, 1.18, 0.06]} />
          <meshStandardMaterial color="#581c87" roughness={0.55} />
        </mesh>
        {/* Gold Crown Crest & Side Trim */}
        <mesh position={[-0.41, 0.22, -0.36]}>
          <boxGeometry args={[0.07, 1.54, 0.14]} />
          <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0.41, 0.22, -0.36]}>
          <boxGeometry args={[0.07, 1.54, 0.14]} />
          <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, 1.0, -0.38]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#22d3ee"
            emissiveIntensity={1.1}
            metalness={0.4}
          />
        </mesh>

        {/* Ornate Gold Armrests */}
        <mesh position={[-0.46, -0.36, -0.02]}>
          <boxGeometry args={[0.12, 0.08, 0.7]} />
          <meshStandardMaterial color="#eab308" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0.46, -0.36, -0.02]}>
          <boxGeometry args={[0.12, 0.08, 0.7]} />
          <meshStandardMaterial color="#eab308" metalness={0.88} roughness={0.2} />
        </mesh>

        {/* Floating Holographic Keyboard Deck in Front of Throne Hands */}
        <group position={[0, -0.22, 0.36]} rotation={[-0.36, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.58, 0.025, 0.24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <planeGeometry args={[0.52, 0.18]} />
            <meshBasicMaterial
              ref={keyGlowRef}
              color={isTypingPose ? "#38bdf8" : "#a855f7"}
              transparent
              opacity={0.55}
            />
          </mesh>
        </group>

        {/* Hideable Floating HUD Screen in Front-Right of Throne */}
        <group ref={screenGroupRef} position={[0.68, -0.05, 0.52]} rotation={[0, -0.45, 0]}>
          <mesh>
            <planeGeometry args={[0.72, 0.45]} />
            <meshBasicMaterial map={screenTex} transparent opacity={0.95} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* 6 Animated Skill Plaques Orbiting Around the Throne */}
        <group ref={skillsOrbitRef} position={[0, 0.2, -0.15]}>
          {skillTextures.map((tex, i) => {
            const angle = (i / skillTextures.length) * Math.PI * 2;
            const radius = 1.06;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(angle) * radius,
                  Math.sin(i * 1.3) * 0.25,
                  Math.sin(angle) * radius,
                ]}
                rotation={[0, -angle + Math.PI / 2, 0]}
              >
                <planeGeometry args={[0.42, 0.16]} />
                <meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
}

/**
 * Rigged Standing + Throne-Seated + Texting-With-Phone Avatar Character
 */
export function RiggedAvatarDirector({
  pose,
  throneActive,
  speaking,
  isLight,
  onReady,
  onFailed,
}: {
  pose: AvatarPoseName;
  throneActive: boolean;
  speaking: boolean;
  isLight: boolean;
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
  const hipsBoneRef = useRef<THREE.Bone | null>(null);
  const footBoneRef = useRef<THREE.Bone | null>(null);
  const phoneGroupRef = useRef<THREE.Group | null>(null);
  const autoYawRef = useRef<number>(-Math.PI / 2);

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

  useEffect(() => {
    holoUniformsRef.current.uTint.value.set(isLight ? "#0ea5e9" : "#22d3ee");
  }, [isLight]);

  useEffect(() => {
    let disposed = false;

    const texLoader = new THREE.TextureLoader();
    const colorMap = texLoader.load("./assets/models/standing-color.jpg");
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.flipY = false;

    const normalMap = texLoader.load("./assets/models/standing-normal.png");
    normalMap.flipY = false;

    const ormMap = texLoader.load("./assets/models/standing-orm.jpg");
    ormMap.flipY = false;

    const phoneTex = createPhoneScreenTexture();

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
      transparent: true,
      opacity: 1,
      side: THREE.FrontSide,
    });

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
  holoWp = skinMatrix * holoWp;
#endif
vHoloWorldPos = (modelMatrix * holoWp).xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
uniform float uHoloTime;
uniform float uHoloSpeak;
uniform float uHoloReveal;
uniform vec3 uHoloTint;
varying vec3 vHoloWorldPos;
float holoHash(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
}`
        )
        .replace(
          "#include <dithering_fragment>",
          `
float holoSweepY = mix(-1.28, 1.15, clamp(uHoloReveal, 0.0, 1.0));
vec3 holoCell = floor(vHoloWorldPos * 16.0);
float holoNoise = holoHash(holoCell);
float pieceThreshold = vHoloWorldPos.y + (holoNoise - 0.5) * 0.25;

if (uHoloReveal < 0.995 && pieceThreshold > holoSweepY) {
  discard;
}

float edgeGlow = 0.0;
if (uHoloReveal < 0.995) {
  edgeGlow = 1.0 - smoothstep(0.0, 0.22, holoSweepY - pieceThreshold);
}

float holoNdotV = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
float holoRim = pow(1.0 - holoNdotV, 3.0);
vec3 beamTint = mix(uHoloTint, vec3(0.96, 0.62, 0.14), 0.32);
gl_FragColor.rgb += beamTint * holoRim * (0.34 + uHoloSpeak * 0.22);
gl_FragColor.rgb += vec3(0.72, 0.96, 1.0) * edgeGlow * 1.4;
#include <dithering_fragment>`
        );
    };
    pbrMat.customProgramCacheKey = () => "ks-avatar-throne-pbr-v3";

    const phoneMat = new THREE.MeshStandardMaterial({
      color: "#1e293b",
      metalness: 0.85,
      roughness: 0.2,
    });
    const phoneScreenMat = new THREE.MeshBasicMaterial({ map: phoneTex });

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "./assets/models/waving-motion.glb",
      async (gltf) => {
        if (disposed) return;
        const charRoot = gltf.scene;

        let leftShoulder: THREE.Bone | null = null;
        let rightShoulder: THREE.Bone | null = null;
        let rightHandBone: THREE.Bone | null = null;

        const rawBox = new THREE.Box3().setFromObject(charRoot);
        const rawSize = new THREE.Vector3();
        rawBox.getSize(rawSize);
        const normScale = 2.02 / Math.max(rawSize.y, 0.001);
        charRoot.scale.setScalar(normScale);

        charRoot.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.castShadow = false;
            mesh.receiveShadow = false;
            mesh.frustumCulled = false;
            mesh.material = pbrMat;
          }
          if ((obj as THREE.Bone).isBone) {
            const b = obj as THREE.Bone;
            const bn = b.name.toLowerCase().replace(":", "");
            if (bn.includes("head") && !bn.includes("end") && !headBoneRef.current) {
              headBoneRef.current = b;
            } else if (bn.includes("neck") && !neckBoneRef.current) {
              neckBoneRef.current = b;
            } else if (bn.endsWith("spine1") && !spineBoneRef.current) {
              spineBoneRef.current = b;
            } else if (bn.endsWith("hips") && !hipsBoneRef.current) {
              hipsBoneRef.current = b;
            } else if (bn.includes("leftshoulder")) {
              leftShoulder = b;
            } else if (bn.includes("rightshoulder")) {
              rightShoulder = b;
            } else if (bn.endsWith("righthand") && !rightHandBone) {
              rightHandBone = b;
            } else if (bn.includes("leftfoot") && !footBoneRef.current) {
              footBoneRef.current = b;
            }
          }
        });

        // Attach sleek iPhone-style smartphone to RightHand bone (visible only when texting standing)
        if (rightHandBone) {
          const phoneInvScale = 1 / Math.max(normScale, 0.001);
          const phoneGrp = new THREE.Group();
          phoneGrp.scale.setScalar(phoneInvScale);
          // Positioned neatly inside palm facing face
          phoneGrp.position.set(-0.02 * phoneInvScale, 0.08 * phoneInvScale, 0.03 * phoneInvScale);
          phoneGrp.rotation.set(-0.35, -0.45, 0.22);

          const body = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.16, 0.012), phoneMat);
          const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), phoneScreenMat);
          screen.position.z = 0.007;
          phoneGrp.add(body, screen);
          phoneGrp.visible = false;
          (rightHandBone as THREE.Bone).add(phoneGrp);
          phoneGroupRef.current = phoneGrp;
        }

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

        // Stream in extra lightweight Mixamo clips asynchronously with zero UI block
        const entries = Object.entries(CLIP_URLS) as [
          Exclude<AvatarPoseName, "wave">,
          string,
        ][];
        await Promise.all(
          entries.map(async ([key, url]) => {
            try {
              const res = await fetch(url);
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
      phoneMat.dispose();
      phoneScreenMat.dispose();
      phoneTex.dispose();
      colorMap.dispose();
      normalMap.dispose();
      ormMap.dispose();
    };
  }, []);

  // Crossfade smoothly whenever desired pose updates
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
    if (phoneGroupRef.current) {
      phoneGroupRef.current.visible = pose === "standing-texting";
    }
  }, [pose]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (revealStartRef.current === null) revealStartRef.current = t;
    const revealElapsed = t - revealStartRef.current;

    holoUniformsRef.current.uTime.value = t;
    holoUniformsRef.current.uReveal.value = Math.min(1, revealElapsed / 2.05);
    holoUniformsRef.current.uSpeak.value = THREE.MathUtils.lerp(
      holoUniformsRef.current.uSpeak.value,
      speaking ? 1 : 0,
      0.12
    );

    // Ensure async-loaded clip crossfades cleanly if requested before fetch completed
    if (currentPoseRef.current !== pose && actionsRef.current[pose]) {
      const nextAct = actionsRef.current[pose]!;
      const prevAct = actionsRef.current[currentPoseRef.current];
      nextAct.reset().stopFading().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (prevAct && prevAct !== nextAct) {
        prevAct.stopFading().crossFadeTo(nextAct, 0.42, false);
      }
      currentPoseRef.current = pose;
    }

    if (phoneGroupRef.current) {
      phoneGroupRef.current.visible = currentPoseRef.current === "standing-texting";
    }

    const activeAct = actionsRef.current[currentPoseRef.current];
    if (activeAct) {
      if (currentPoseRef.current === "wave") {
        activeAct.setEffectiveTimeScale(0.55);
      } else if (currentPoseRef.current === "sitting-typing") {
        activeAct.setEffectiveTimeScale(1.1);
      } else if (currentPoseRef.current === "sitting-talking") {
        activeAct.setEffectiveTimeScale(speaking ? 1.05 : 0.72);
      } else {
        activeAct.setEffectiveTimeScale(0.85);
      }
    }

    mixerRef.current?.update(dt);

    // Subtle procedural breathing & head look/nod layered cleanly on top of active Mixamo clip
    if (spineBoneRef.current) {
      spineBoneRef.current.rotation.x += Math.sin(t * 2.1) * 0.022;
    }

    const yaw = THREE.MathUtils.clamp(pointer.x * 0.22, -0.28, 0.28);
    const pitch = THREE.MathUtils.clamp(-pointer.y * 0.12, -0.15, 0.15);
    const speakNod = speaking ? Math.sin(t * 9.0) * 0.036 + Math.sin(t * 4.4) * 0.02 : 0;

    if (headBoneRef.current) {
      headBoneRef.current.rotation.y += yaw * 0.22;
      headBoneRef.current.rotation.x += pitch * 0.16 + speakNod;
    }
    if (neckBoneRef.current) {
      neckBoneRef.current.rotation.y += yaw * 0.1;
      neckBoneRef.current.rotation.x += speakNod * 0.4;
    }

    if (rootRef.current && model) {
      const isSeated =
        throneActive &&
        (currentPoseRef.current === "male-sitting" ||
          currentPoseRef.current === "sitting-rubbing" ||
          currentPoseRef.current === "sitting-talking" ||
          currentPoseRef.current === "sitting-typing");

      model.updateMatrixWorld(true);

      // Ground feet cleanly when standing, OR seat hips cleanly on Throne cushion when seated
      if (isSeated && hipsBoneRef.current) {
        const hipsW = new THREE.Vector3();
        hipsBoneRef.current.getWorldPosition(hipsW);
        // Throne cushion top is around y = -0.52; align Hips slightly above (-0.42)
        const targetOffsetY = model.position.y + (-0.42 - hipsW.y);
        model.position.y = THREE.MathUtils.lerp(model.position.y, targetOffsetY, 0.12);
        model.position.z = THREE.MathUtils.lerp(model.position.z, -0.04, 0.1);
      } else if (footBoneRef.current) {
        const footW = new THREE.Vector3();
        footBoneRef.current.getWorldPosition(footW);
        const targetStandY = model.position.y + (-1.14 - (footW.y - 0.09));
        model.position.y = THREE.MathUtils.lerp(model.position.y, targetStandY, 0.12);
        model.position.z = THREE.MathUtils.lerp(model.position.z, 0, 0.1);
      }

      const aspect = size.width / Math.max(size.height, 1);
      const baseScale = aspect < 0.85 ? 0.88 : viewport.width < 4.5 ? 0.92 : 1;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        autoYawRef.current + pointer.x * 0.14,
        0.09
      );
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, baseScale, 0.1)
      );
    }
  });

  return <group ref={rootRef}>{model && <primitive object={model} />}</group>;
}
