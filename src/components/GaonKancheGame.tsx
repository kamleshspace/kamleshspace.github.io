import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, Line, Sparkles } from "@react-three/drei";
import {
  ArrowUpRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles as SparkleIcon,
  XCircle,
} from "lucide-react";
import * as THREE from "three";
import { OWNER } from "../data/portfolioData";
import { gameAudio } from "../utils/gameAudio";
import { getDevicePerfProfile } from "../utils/deviceTier";
import { SafeWebGLBoundary } from "./SafeWebGLBoundary";

interface KancheSkill {
  id: string;
  name: string;
  shortLabel: string;
  symbolText: string;
  color: string;
  swirlColor: string;
  initPos: [number, number, number];
  question: string;
  optionA: { label: string; isCorrect: boolean };
  optionB: { label: string; isCorrect: boolean };
  hint: string;
  explanation: string;
}

const KANCHE_SKILLS: KancheSkill[] = [
  {
    id: "ai-prompt",
    name: "AI Prompt Engineering & Generative Workflows",
    shortLabel: "AI Prompt",
    symbolText: "AI ✦",
    color: "#7c3aed",
    swirlColor: "#38bdf8",
    initPos: [-1.85, 0.28, -1.55],
    question:
      "AI se ek Royal Cold-Drink Poster banana hai. Kaunsa prompt formula aapko boss-level visual dega?",
    optionA: {
      label: "Option A: 'Make cold drink poster fast'",
      isCorrect: false,
    },
    optionB: {
      label: "Option B: 'Studio dark backdrop, cold water splashes, warm rim light, bold center framing'",
      isCorrect: true,
    },
    hint: "Madad: AI ko jitni clear lighting, mood aur framing doge, utna hi studio-level output milega!",
    explanation:
      "Lighting, depth aur framing define karne se AI random art ke bajaye exact brand visual deta hai.",
  },
  {
    id: "brand-design",
    name: "Graphic & Brand Designing + Campaign Support",
    shortLabel: "Brand Ads",
    symbolText: "ART 🎨",
    color: "#d97706",
    swirlColor: "#fef08a",
    initPos: [-0.62, 0.28, -2.05],
    question:
      "Client bolta hai: 'Logo ko 10x bada kar do aur poora poster laal rang se bhar do!' Ek smart Designer kya karega?",
    optionA: {
      label: "Option A: Visual hierarchy & contrast samjha kar balanced focal point rakhega",
      isCorrect: true,
    },
    optionB: {
      label: "Option B: Bina soche poora poster giant logo aur bright red se bhar dega",
      isCorrect: false,
    },
    hint: "Madad: Har cheez badi dikhane se kuch bhi highlight nahi hota—balance zaroori hai!",
    explanation:
      "Strong designer client ke goal ko breathing space aur smart hierarchy ke saath deliver karta hai.",
  },
  {
    id: "ui-ux",
    name: "Interface Mockups (UI/UX)",
    shortLabel: "UI / UX",
    symbolText: "UI 📱",
    color: "#0284c7",
    swirlColor: "#a5f3fc",
    initPos: [0.65, 0.28, -2.05],
    question:
      "Ek app screen par naya user 2 second mein sahi action le—iske liye sabse best UI kya hoga?",
    optionA: {
      label: "Option A: 7 alag bright buttons har kone mein chipka dena",
      isCorrect: false,
    },
    optionB: {
      label: "Option B: Clean spacing, clear typography aur 1 standout primary button",
      isCorrect: true,
    },
    hint: "Madad: User ki nazar tabhi sahi jagah jaati hai jab screen saaf aur focused ho!",
    explanation:
      "Ek clear primary CTA aur clean spacing user confusion ko zero kar deta hai.",
  },
  {
    id: "motion-video",
    name: "AI Motion Video & Light Video Editing",
    shortLabel: "Motion Reel",
    symbolText: "FX 🎬",
    color: "#db2777",
    swirlColor: "#fbcfe8",
    initPos: [1.85, 0.28, -1.55],
    question:
      "Reels / Promo video mein viewer pehle 1.5 second mein ruk jaaye—iska sabse powerful trick kya hai?",
    optionA: {
      label: "Option A: Instant visual hook + punchy beat-sync cut shuruat mein hi dena",
      isCorrect: true,
    },
    optionB: {
      label: "Option B: Shuru ke 4 second bilkul silent aur slow black screen rakhna",
      isCorrect: false,
    },
    hint: "Madad: Social media par pehla 1 second hi decide karta hai ki viewer dekhega ya swipe karega!",
    explanation:
      "Strong opening hook aur sharp rhythm cuts viewer retention ko turant boost karte hain.",
  },
];

function createMittiTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createRadialGradient(512, 512, 80, 512, 512, 560);
  grad.addColorStop(0, "#a67449");
  grad.addColorStop(0.55, "#7e5332");
  grad.addColorStop(1, "#4a2e1a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 2.4 + 0.5;
    ctx.fillStyle =
      i % 3 === 0
        ? "rgba(255, 228, 196, 0.14)"
        : i % 3 === 1
        ? "rgba(45, 24, 12, 0.24)"
        : "rgba(180, 130, 86, 0.18)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Football / Kanche chalk circle target zone
  ctx.strokeStyle = "rgba(255, 250, 235, 0.48)";
  ctx.lineWidth = 7;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(512, 340, 235, 0, Math.PI * 2);
  ctx.stroke();

  // Penalty/launch line at bottom
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(260, 795);
  ctx.lineTo(764, 795);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkillMarbleTexture(
  base: string,
  swirl: string,
  symbolText: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);

  // Glass swirl bands
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 === 0 ? swirl : "#ffffff";
    ctx.globalAlpha = i % 2 === 0 ? 0.55 : 0.3;
    ctx.lineWidth = 12 - i * 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 36 + i * 38);
    ctx.bezierCurveTo(160, i % 2 === 0 ? 8 : 244, 340, i % 2 === 0 ? 244 : 8, 512, 36 + i * 38);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Crisp skill emblem repeated on front & back of the sphere
  [128, 384].forEach((cx) => {
    ctx.fillStyle = "rgba(10, 6, 20, 0.8)";
    ctx.beginPath();
    ctx.arc(cx, 128, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Space Grotesk, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbolText, cx, 128);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKSStrikerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const paintBase = () => {
    if (!ctx) return;
    const g = ctx.createLinearGradient(0, 0, 512, 256);
    g.addColorStop(0, "#170f2e");
    g.addColorStop(0.5, "#2b1654");
    g.addColorStop(1, "#0d081c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.lineTo(512, 48);
    ctx.moveTo(0, 208);
    ctx.lineTo(512, 208);
    ctx.stroke();
  };

  paintBase();
  const img = new Image();
  img.src = OWNER.logo;
  img.onload = () => {
    if (!ctx) return;
    paintBase();
    [128, 384].forEach((cx) => {
      ctx.fillStyle = "rgba(10, 6, 20, 0.85)";
      ctx.beginPath();
      ctx.arc(cx, 128, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#f59e0b";
      ctx.stroke();
      ctx.drawImage(img, cx - 44, 128 - 44, 88, 88);
    });
    tex.needsUpdate = true;
  };

  return tex;
}

// Evening Birds Returning Across Sunset Sky
function EveningBirds3D() {
  const birdRefs = useRef<(THREE.Group | null)[]>([]);
  const birds = [
    { x: -3.5, y: 3.1, z: -8.2, speed: 0.45, phase: 0 },
    { x: -1.6, y: 3.5, z: -8.8, speed: 0.38, phase: 1.3 },
    { x: 0.8, y: 3.2, z: -8.5, speed: 0.5, phase: 2.6 },
    { x: 2.9, y: 3.6, z: -9.1, speed: 0.41, phase: 4.1 },
    { x: -0.4, y: 3.85, z: -9.4, speed: 0.47, phase: 5.2 },
  ];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    birds.forEach((b, i) => {
      const g = birdRefs.current[i];
      if (!g) return;
      g.position.x = (((b.x + t * b.speed + 7) % 14) - 7);
      g.position.y = b.y + Math.sin(t * 1.8 + b.phase) * 0.16;
      const flap = Math.sin(t * 7.8 + b.phase) * 0.48;
      if (g.children[0]) g.children[0].rotation.z = flap;
      if (g.children[1]) g.children[1].rotation.z = -flap;
    });
  });

  return (
    <group>
      {birds.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            birdRefs.current[i] = el;
          }}
          position={[b.x, b.y, b.z]}
        >
          <mesh position={[-0.14, 0, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.26, 0.035, 0.08]} />
            <meshBasicMaterial color="#1f1209" />
          </mesh>
          <mesh position={[0.14, 0, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.26, 0.035, 0.08]} />
            <meshBasicMaterial color="#1f1209" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 3D Rustic Indian Village: Sunset Sky, Setting Sun, Lush Greenery & Multiple Old Houses
function VillageScenery3D() {
  const sunsetSkyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#1e1b4b");
      g.addColorStop(0.38, "#9a3412");
      g.addColorStop(0.72, "#ea580c");
      g.addColorStop(1, "#fbbf24");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const extraHouses: { pos: [number, number, number]; rotY: number; scale: number }[] = [
    { pos: [-4.9, 0, -6.4], rotY: 0.38, scale: 0.9 },
    { pos: [-2.8, 0, -5.2], rotY: 0.24, scale: 1.0 },
    { pos: [2.8, 0, -5.3], rotY: -0.28, scale: 1.05 },
    { pos: [5.1, 0, -6.5], rotY: -0.45, scale: 0.92 },
    { pos: [0.1, 0, -7.8], rotY: 0.08, scale: 0.88 },
  ];

  return (
    <group>
      {/* Evening Sunset Sky Dome Backdrop */}
      <mesh position={[0, 3.8, -11.5]}>
        <planeGeometry args={[32, 12]} />
        <meshBasicMaterial map={sunsetSkyTex} />
      </mesh>

      {/* Setting Sun on Horizon */}
      <mesh position={[0.4, 2.35, -10.8]}>
        <circleGeometry args={[1.05, 36]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
      <mesh position={[0.4, 2.35, -10.9]}>
        <circleGeometry args={[1.9, 36]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.32} />
      </mesh>

      {/* Evening Birds Gliding Home */}
      <EveningBirds3D />

      {/* Outer Green Village Pasture */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -7.5]}>
        <planeGeometry args={[28, 10]} />
        <meshStandardMaterial color="#365314" roughness={0.95} />
      </mesh>

      {/* Left Mud Boundary Wall (Kacchi Deewar) */}
      <mesh position={[-3.75, 0.28, -0.4]} receiveShadow castShadow>
        <boxGeometry args={[0.38, 0.65, 7.6]} />
        <meshStandardMaterial color="#8c5e3c" roughness={0.92} />
      </mesh>
      {/* Right Mud Boundary Wall */}
      <mesh position={[3.75, 0.28, -0.4]} receiveShadow castShadow>
        <boxGeometry args={[0.38, 0.65, 7.6]} />
        <meshStandardMaterial color="#8c5e3c" roughness={0.92} />
      </mesh>
      {/* Back Courtyard Mud Wall */}
      <mesh position={[0, 0.32, -3.75]} receiveShadow castShadow>
        <boxGeometry args={[7.9, 0.72, 0.42]} />
        <meshStandardMaterial color="#7b5031" roughness={0.92} />
      </mesh>

      {/* Multiple Old Village Mud Houses with Warm Evening Window Lights */}
      {extraHouses.map((h, i) => (
        <group key={i} position={h.pos} rotation={[0, h.rotY, 0]} scale={h.scale}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[2.2, 1.5, 1.8]} />
            <meshStandardMaterial color="#c49a76" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.85, 1.05, 4]} />
            <meshStandardMaterial color="#7c2d12" roughness={0.85} />
          </mesh>
          <mesh position={[0.25, 0.55, 0.92]}>
            <boxGeometry args={[0.55, 1.05, 0.05]} />
            <meshStandardMaterial color="#451a03" roughness={0.85} />
          </mesh>
          <mesh position={[-0.55, 0.85, 0.92]}>
            <boxGeometry args={[0.36, 0.36, 0.05]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}

      {/* Lush Village Trees & Green Bushes */}
      {[
        { pos: [-1.4, 0, -5.6] as [number, number, number], s: 1.0 },
        { pos: [1.5, 0, -5.9] as [number, number, number], s: 1.1 },
        { pos: [-4.2, 0, -4.6] as [number, number, number], s: 0.9 },
        { pos: [4.3, 0, -4.5] as [number, number, number], s: 0.95 },
      ].map((tr, i) => (
        <group key={i} position={tr.pos} scale={tr.s}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.32, 2.1, 10]} />
            <meshStandardMaterial color="#4a2e16" roughness={0.92} />
          </mesh>
          <mesh position={[0, 2.35, 0]} castShadow>
            <icosahedronGeometry args={[1.1, 1]} />
            <meshStandardMaterial color="#15803d" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[-0.65, 2.05, 0.2]}>
            <icosahedronGeometry args={[0.75, 1]} />
            <meshStandardMaterial color="#166534" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[0.65, 2.1, 0.15]}>
            <icosahedronGeometry args={[0.8, 1]} />
            <meshStandardMaterial color="#22c55e" roughness={0.78} flatShading />
          </mesh>
        </group>
      ))}

      {/* Courtyard Edge Greenery Bushes */}
      {[
        [-3.1, 0.22, -4.1, 0.45],
        [-1.8, 0.2, -4.2, 0.38],
        [1.9, 0.22, -4.1, 0.44],
        [3.2, 0.2, -4.2, 0.4],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#16a34a" roughness={0.85} flatShading />
        </mesh>
      ))}
    </group>
  );
}

interface TargetState {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
}

function KancheArena3D({
  answeredMap,
  activeQuestionId,
  onHitMarble,
  onMissShot,
  roundResetKey,
  isTouchMode,
}: {
  answeredMap: Record<string, boolean>;
  activeQuestionId: string | null;
  onHitMarble: (skill: KancheSkill) => void;
  onMissShot: () => void;
  roundResetKey: number;
  isTouchMode: boolean;
}) {
  const strikerRef = useRef<THREE.Mesh>(null);
  const targetRefs = useRef<(THREE.Mesh | null)[]>([]);
  const cameraShakeRef = useRef(0);

  const strikerPos = useRef(new THREE.Vector3(0, 0.28, 2.15));
  const strikerVel = useRef(new THREE.Vector3(0, 0, 0));
  const isShooting = useRef(false);
  const hitThisShot = useRef(false);
  const activePointerIsTouch = useRef(false);
  const touchShotActive = useRef(false);

  const [isAiming, setIsAiming] = useState(false);
  const [aimVector, setAimVector] = useState<[number, number, number] | null>(null);
  const dragStartRef = useRef(new THREE.Vector3(0, 0.28, 2.15));

  const targetsState = useRef<TargetState[]>(
    KANCHE_SKILLS.map((s) => ({
      pos: new THREE.Vector3(...s.initPos),
      vel: new THREE.Vector3(0, 0, 0),
    }))
  );

  const { camera } = useThree();

  const mittiTex = useMemo(() => createMittiTexture(), []);
  const strikerTex = useMemo(() => createKSStrikerTexture(), []);
  const targetTextures = useMemo(
    () =>
      KANCHE_SKILLS.map((s) =>
        createSkillMarbleTexture(s.color, s.swirlColor, s.symbolText)
      ),
    []
  );

  useEffect(() => {
    strikerPos.current.set(0, 0.28, 2.15);
    strikerVel.current.set(0, 0, 0);
    isShooting.current = false;
    hitThisShot.current = false;
    setIsAiming(false);
    setAimVector(null);
    targetsState.current = KANCHE_SKILLS.map((s) => ({
      pos: new THREE.Vector3(...s.initPos),
      vel: new THREE.Vector3(0, 0, 0),
    }));
  }, [roundResetKey]);

  const resetStriker = () => {
    strikerPos.current.set(0, 0.28, 2.15);
    strikerVel.current.set(0, 0, 0);
    isShooting.current = false;
    hitThisShot.current = false;
    touchShotActive.current = false;
  };

  /**
   * Touch-only smart aim-assist: points straight from Striker toward the finger/tap point
   * and gently locks onto the nearest unanswered Kanche along the path so mobile users
   * connect crisply on the very first shot.
   */
  const computeTouchAimVector = (point: THREE.Vector3): [number, number, number] => {
    const start = strikerPos.current;
    // If finger pulled behind striker line, flip forward like a slingshot; otherwise aim directly where finger points
    const rawDir =
      point.z >= start.z - 0.15
        ? new THREE.Vector3(start.x - point.x, 0, -Math.max(1.2, Math.abs(start.z - point.z) + 1.0))
        : new THREE.Vector3(point.x - start.x, 0, point.z - start.z);
    rawDir.y = 0;
    if (rawDir.lengthSq() < 0.01) rawDir.set(0, 0, -1);
    rawDir.normalize();

    let bestTarget: THREE.Vector3 | null = null;
    let bestScore = Infinity;

    for (let i = 0; i < KANCHE_SKILLS.length; i++) {
      const sk = KANCHE_SKILLS[i];
      if (answeredMap[sk.id] !== undefined) continue;
      const tPos = targetsState.current[i].pos;
      const toTarget = new THREE.Vector3(tPos.x - start.x, 0, tPos.z - start.z);
      const proj = toTarget.dot(rawDir);
      if (proj <= 0.3) continue;

      const closestOnRay = new THREE.Vector3()
        .copy(start)
        .addScaledVector(rawDir, proj);
      const rayDist = Math.hypot(tPos.x - closestOnRay.x, tPos.z - closestOnRay.z);
      const tapDist = Math.hypot(tPos.x - point.x, tPos.z - point.z);

      if (tapDist < 1.2 || rayDist < 0.78) {
        const score = Math.min(tapDist, rayDist * 1.15);
        if (score < bestScore) {
          bestScore = score;
          bestTarget = tPos;
        }
      }
    }

    const finalDir = bestTarget
      ? new THREE.Vector3(bestTarget.x - start.x, 0, bestTarget.z - start.z).normalize()
      : rawDir;
    const speed = 11.8;
    return [finalDir.x * speed, 0, finalDir.z * speed];
  };

  const launchDirectShotToTarget = (idx: number, isTouchInput: boolean) => {
    if (isShooting.current || activeQuestionId) return;
    const dir = new THREE.Vector3().subVectors(
      targetsState.current[idx].pos,
      strikerPos.current
    );
    dir.y = 0;
    dir.normalize().multiplyScalar(isTouchInput ? 12.2 : 8.6);
    gameAudio.marbleShoot();
    strikerVel.current.copy(dir);
    isShooting.current = true;
    hitThisShot.current = false;
    touchShotActive.current = isTouchInput;
    setIsAiming(false);
    setAimVector(null);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (isShooting.current || activeQuestionId) return;
    e.stopPropagation();
    const isTouch = e.pointerType === "touch" || isTouchMode;
    activePointerIsTouch.current = isTouch;
    dragStartRef.current.copy(e.point);
    setIsAiming(true);

    if (isTouch) {
      setAimVector(computeTouchAimVector(e.point));
    } else {
      setAimVector([0, 0, -2.5]);
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isAiming || isShooting.current) return;
    e.stopPropagation();

    if (activePointerIsTouch.current || e.pointerType === "touch") {
      setAimVector(computeTouchAimVector(e.point));
      return;
    }

    const pull = new THREE.Vector3().subVectors(dragStartRef.current, e.point);
    pull.y = 0;
    if (pull.z > 0.35) pull.z = -Math.abs(pull.z);
    const len = pull.length();
    if (len > 0.05) {
      const clamped = Math.min(len, 2.4);
      pull.normalize().multiplyScalar(clamped * 3.8);
      if (pull.z > -1.2) pull.z = -Math.max(2.2, clamped * 3.4);
      setAimVector([pull.x, 0, pull.z]);
    }
  };

  const releaseShot = () => {
    if (!isAiming || isShooting.current || !aimVector) {
      setIsAiming(false);
      setAimVector(null);
      return;
    }
    gameAudio.marbleShoot();
    strikerVel.current.set(aimVector[0], 0, aimVector[2]);
    isShooting.current = true;
    hitThisShot.current = false;
    touchShotActive.current = activePointerIsTouch.current;
    setIsAiming(false);
    setAimVector(null);
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033);
    const radius = 0.28;

    if (isShooting.current) {
      strikerPos.current.addScaledVector(strikerVel.current, dt);
      strikerVel.current.multiplyScalar(touchShotActive.current ? 0.986 : 0.962);

      if (Math.abs(strikerPos.current.x) > 3.15) {
        strikerPos.current.x = Math.sign(strikerPos.current.x) * 3.15;
        strikerVel.current.x *= -0.68;
      }
      if (strikerPos.current.z < -3.2 || strikerPos.current.z > 2.8) {
        strikerPos.current.z = THREE.MathUtils.clamp(strikerPos.current.z, -3.2, 2.8);
        strikerVel.current.z *= -0.68;
      }

      for (let i = 0; i < KANCHE_SKILLS.length; i++) {
        const skill = KANCHE_SKILLS[i];
        const tgt = targetsState.current[i];
        const diff = new THREE.Vector3().subVectors(tgt.pos, strikerPos.current);
        const dist = diff.length();
        const hitDist = touchShotActive.current ? radius * 2.55 : radius * 2.15;

        if (dist < hitDist && dist > 0.001) {
          const normal = diff.normalize();
          tgt.pos.copy(strikerPos.current).addScaledVector(normal, hitDist + 0.02);
          const speed = strikerVel.current.length();
          tgt.vel.copy(normal).multiplyScalar(Math.max(3.8, speed * 0.88));
          strikerVel.current.multiplyScalar(0.35);

          if (!hitThisShot.current) {
            hitThisShot.current = true;
            cameraShakeRef.current = 1;
            gameAudio.marbleHit();
            if (answeredMap[skill.id] === undefined) {
              onHitMarble(skill);
            }
          }
        }
      }

      if (strikerVel.current.length() < 0.24) {
        const missed = !hitThisShot.current;
        resetStriker();
        if (missed) onMissShot();
      }
    }

    if (strikerRef.current) {
      strikerRef.current.position.copy(strikerPos.current);
      if (isShooting.current) {
        strikerRef.current.rotation.x += strikerVel.current.z * dt * 2.8;
        strikerRef.current.rotation.z -= strikerVel.current.x * dt * 2.8;
      } else {
        // Gently face KS emblem forward when stationary on launch line
        strikerRef.current.rotation.y = THREE.MathUtils.lerp(
          strikerRef.current.rotation.y,
          Math.sin(performance.now() * 0.002) * 0.25,
          0.08
        );
      }
    }

    for (let i = 0; i < KANCHE_SKILLS.length; i++) {
      const tgt = targetsState.current[i];
      tgt.pos.addScaledVector(tgt.vel, dt);
      tgt.vel.multiplyScalar(0.93);
      tgt.pos.x = THREE.MathUtils.clamp(tgt.pos.x, -3.0, 3.0);
      tgt.pos.z = THREE.MathUtils.clamp(tgt.pos.z, -3.0, 1.4);

      const m = targetRefs.current[i];
      if (m) {
        m.position.copy(tgt.pos);
        if (tgt.vel.length() > 0.15) {
          m.rotation.x += tgt.vel.z * dt * 2.5;
          m.rotation.z -= tgt.vel.x * dt * 2.5;
        }
      }
    }

    cameraShakeRef.current = THREE.MathUtils.lerp(cameraShakeRef.current, 0, dt * 7);
    const shakeY = Math.sin(performance.now() * 0.04) * cameraShakeRef.current * 0.09;
    camera.position.set(0, 3.2 + shakeY, 5.55);
    camera.lookAt(0, 0.55, -2.0);
  });

  const aimLinePoints = useMemo(() => {
    if (!aimVector) return null;
    const start = strikerPos.current.clone();
    const dir = new THREE.Vector3(aimVector[0], 0, aimVector[2]).normalize();
    const end = start.clone().addScaledVector(dir, 3.7);
    return [
      [start.x, 0.14, start.z] as [number, number, number],
      [end.x, 0.14, end.z] as [number, number, number],
    ];
  }, [aimVector]);

  return (
    <group onPointerUp={releaseShot} onPointerLeave={releaseShot}>
      <VillageScenery3D />

      {/* Gaon Ki Mitti Ground */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -0.3]}
        receiveShadow
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <planeGeometry args={[14, 12]} />
        <meshStandardMaterial map={mittiTex} roughness={0.92} metalness={0.02} />
      </mesh>

      {aimLinePoints && (
        <Line
          points={aimLinePoints}
          color="#fef08a"
          lineWidth={3.5}
          dashed
          dashScale={3}
          dashSize={0.25}
          gapSize={0.18}
        />
      )}

      {/* 4 Skill-Symbol Glass Kanche + Target Ring */}
      {KANCHE_SKILLS.map((skill, idx) => {
        const ans = answeredMap[skill.id];
        const isDone = ans !== undefined;
        return (
          <group key={skill.id}>
            {/* Subtle Glowing Target Circle Under Marble */}
            <mesh
              position={[skill.initPos[0], 0.02, skill.initPos[2]]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[0.34, 0.41, 32]} />
              <meshBasicMaterial
                color={isDone ? (ans ? "#10b981" : "#f43f5e") : skill.color}
                transparent
                opacity={isDone ? 0.55 : 0.75}
              />
            </mesh>

            {/* Touch-Only Generous One-Tap Hit Zone ("Thappa") */}
            {isTouchMode && !isDone && (
              <mesh
                position={[skill.initPos[0], 0.28, skill.initPos[2]]}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  launchDirectShotToTarget(idx, true);
                }}
              >
                <sphereGeometry args={[0.64, 12, 12]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            )}

            <mesh
              ref={(el) => {
                targetRefs.current[idx] = el;
              }}
              position={skill.initPos}
              castShadow
              onPointerDown={(e) => {
                if (e.pointerType !== "touch" && !isTouchMode) return;
                if (isShooting.current || activeQuestionId || isDone) return;
                e.stopPropagation();
                launchDirectShotToTarget(idx, true);
              }}
              onClick={(e) => {
                if (isShooting.current || activeQuestionId || isDone) return;
                e.stopPropagation();
                launchDirectShotToTarget(idx, isTouchMode);
              }}
            >
              <sphereGeometry args={[0.29, 32, 32]} />
              <meshPhysicalMaterial
                map={targetTextures[idx]}
                roughness={0.08}
                metalness={0.15}
                clearcoat={1}
                clearcoatRoughness={0.05}
                emissive={isDone ? (ans ? "#10b981" : "#f43f5e") : skill.color}
                emissiveIntensity={isDone ? 0.35 : 0.12}
                opacity={isDone ? 0.65 : 1}
                transparent={isDone}
              />
            </mesh>
          </group>
        );
      })}

      {/* KS Logo Striker Kanche */}
      <mesh
        ref={strikerRef}
        position={[0, 0.28, 2.15]}
        castShadow
        onPointerDown={handlePointerDown}
      >
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshPhysicalMaterial
          map={strikerTex}
          roughness={0.06}
          metalness={0.28}
          clearcoat={1}
          clearcoatRoughness={0.04}
          emissive="#f59e0b"
          emissiveIntensity={isAiming ? 0.45 : 0.16}
        />
      </mesh>
    </group>
  );
}

export function GaonKancheGame() {
  const stageRef = useRef<HTMLDivElement>(null);
  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [inView, setInView] = useState(true);
  const [answeredMap, setAnsweredMap] = useState<Record<string, boolean>>({});
  const [activeSkill, setActiveSkill] = useState<KancheSkill | null>(null);
  const [showHintInModal, setShowHintInModal] = useState(false);
  const [answerFeedback, setAnswerFeedback] = useState<{
    isCorrect: boolean;
    skill: KancheSkill;
  } | null>(null);
  const [statusNote, setStatusNote] = useState<string>(() =>
    getDevicePerfProfile().isTouch
      ? "Touch Mode: Kisi bhi Kanche par seedha Tap (Thappa) maaro ya drag karke chhodo!"
      : "KS Striker ko peeche drag karke (ya Kanche par tap karke) goal ki tarah shot maaro!"
  );
  const [roundResetKey, setRoundResetKey] = useState(1);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { rootMargin: "100px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const answeredCount = Object.keys(answeredMap).length;
  const correctCount = Object.values(answeredMap).filter(Boolean).length;
  const wrongCount = answeredCount - correctCount;
  const isFinished =
    answeredCount === KANCHE_SKILLS.length && !activeSkill && !answerFeedback;
  const isPassed = isFinished && correctCount >= 3;

  useEffect(() => {
    if (!isFinished) return;
    if (isPassed) gameAudio.win();
    else gameAudio.lose();
  }, [isFinished, isPassed]);

  const resetGame = useCallback(() => {
    setAnsweredMap({});
    setActiveSkill(null);
    setAnswerFeedback(null);
    setShowHintInModal(false);
    setStatusNote("Naya match shuru! KS Striker se skill Kanche par nishana lagao.");
    setRoundResetKey((k) => k + 1);
  }, []);

  const handleAnswer = (isCorrect: boolean) => {
    if (!activeSkill) return;
    if (isCorrect) gameAudio.match();
    else gameAudio.mismatch();

    const currentSkill = activeSkill;
    setAnsweredMap((prev) => ({ ...prev, [currentSkill.id]: isCorrect }));
    setActiveSkill(null);
    setShowHintInModal(false);
    setAnswerFeedback({ isCorrect, skill: currentSkill });
  };

  const closeFeedbackAndContinue = () => {
    if (!answerFeedback) return;
    const { isCorrect, skill } = answerFeedback;
    setAnswerFeedback(null);
    setStatusNote(
      isCorrect
        ? `Correct! '${skill.shortLabel}' clear — ab agle Kanche par shot maaro!`
        : `Wrong hua! Koi baat nahi — agle Kanche par comeback karo!`
    );
  };

  const scorePct = Math.round((correctCount / KANCHE_SKILLS.length) * 100);

  return (
    <div className="space-y-4">
      <div className="keep-white relative overflow-hidden rounded-[28px] border-2 border-amber-800/50 bg-[#23150b] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        {/* Top Courtyard HUD */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/15 bg-black/55 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 p-1">
              <img src={OWNER.logo} alt="KS Striker" className="h-full w-full object-contain" />
            </span>
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-white">
                Gaon Ki Mitti Kanche
              </h4>
              <p className="text-[11px] text-amber-100/85">{statusNote}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200">
              Right: {correctCount}
            </span>
            <span className="rounded-full border border-rose-400/40 bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-200">
              Wrong: {wrongCount}
            </span>
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* 4 Skill Marble Legend Pills */}
        <div className="relative z-20 flex flex-wrap items-center justify-center gap-2 border-b border-white/10 bg-black/40 px-3 py-2">
          {KANCHE_SKILLS.map((s) => {
            const ans = answeredMap[s.id];
            return (
              <span
                key={s.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                  ans === true
                    ? "border-emerald-400/60 bg-emerald-500/25 text-emerald-100"
                    : ans === false
                    ? "border-rose-400/60 bg-rose-500/25 text-rose-100"
                    : "border-white/15 bg-white/10 text-slate-100"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                <span>
                  {s.symbolText} · {s.shortLabel}
                </span>
                {ans === true && <span>✓</span>}
                {ans === false && <span>✗</span>}
              </span>
            );
          })}
        </div>

        {/* 3D Village Courtyard & Houses Canvas */}
        <div ref={stageRef} className="relative h-[360px] sm:h-[420px] w-full">
          <SafeWebGLBoundary
            fallback={
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-amber-100">
                <p className="text-sm font-semibold">
                  Tap any skill pill above to play the Gaon Ki Mitti Kanche challenge on this device!
                </p>
              </div>
            }
          >
            <Canvas
              shadows={perf.enableShadows}
              frameloop={inView ? "always" : "never"}
              dpr={perf.dpr}
              camera={{ position: [0, 3.2, 5.55], fov: 46 }}
              gl={{
                antialias: perf.tier !== "lite",
                toneMapping: THREE.ACESFilmicToneMapping,
              }}
              className="h-full w-full cursor-crosshair touch-none"
            >
              <color attach="background" args={["#7c2d12"]} />
              <fog attach="fog" args={["#9a3412", 10, 22]} />
              <Environment resolution={perf.envRes}>
                <Lightformer form="rect" intensity={2.4} color="#fffbeb" scale={[8, 6, 1]} position={[0, 6, 2]} />
                <Lightformer form="rect" intensity={1.5} color="#fde68a" scale={[5, 4, 1]} position={[-4, 3, 2]} />
              </Environment>
              <ambientLight intensity={0.9} color="#fff7ed" />
              <directionalLight
                position={[3.5, 6.5, 3]}
                intensity={2.2}
                color="#fef3c7"
                castShadow={perf.enableShadows}
              />
              <Sparkles
                count={Math.max(5, Math.round(22 * perf.sparkleFactor))}
                scale={[7, 2.5, 6]}
                size={1.7}
                speed={0.25}
                opacity={0.38}
                color="#fde68a"
              />
              <ContactShadows frames={1} position={[0, 0.01, -0.3]} opacity={0.45} scale={9} blur={1.8} />

              <KancheArena3D
                answeredMap={answeredMap}
                activeQuestionId={activeSkill?.id ?? (answerFeedback ? "feedback" : null)}
                isTouchMode={perf.isTouch}
                onHitMarble={(sk) => {
                  setShowHintInModal(false);
                  setActiveSkill(sk);
                }}
                onMissShot={() =>
                  setStatusNote("Missed! KS Striker ko dobara drag karke Kanche par maaro!")
                }
                roundResetKey={roundResetKey}
              />
            </Canvas>
          </SafeWebGLBoundary>

          {/* 2-Choice Practical Skill Check Pop-Up */}
          {activeSkill && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
              <div className="w-full max-w-lg rounded-3xl border border-amber-300/40 bg-[#110c22] p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: activeSkill.color }}
                  >
                    <SparkleIcon className="h-3 w-3" /> {activeSkill.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.hint();
                      setShowHintInModal((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/35"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Hint / Madad
                  </button>
                </div>

                <h5 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                  {activeSkill.question}
                </h5>

                {showHintInModal && (
                  <p className="rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs text-amber-100">
                    {activeSkill.hint}
                  </p>
                )}

                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAnswer(activeSkill.optionA.isCorrect)}
                    className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5 text-left text-xs sm:text-sm font-medium text-white transition hover:border-cyan-400 hover:bg-cyan-500/20"
                  >
                    {activeSkill.optionA.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnswer(activeSkill.optionB.isCorrect)}
                    className="rounded-2xl border border-white/15 bg-white/[0.06] p-3.5 text-left text-xs sm:text-sm font-medium text-white transition hover:border-purple-400 hover:bg-purple-500/20"
                  >
                    {activeSkill.optionB.label}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* INSTANT CORRECT / WRONG POP-UP FEEDBACK */}
          {answerFeedback && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md">
              <div
                className={`w-full max-w-md rounded-3xl border-2 p-6 text-center shadow-2xl space-y-4 ${
                  answerFeedback.isCorrect
                    ? "border-emerald-400 bg-[#071f17]"
                    : "border-rose-400 bg-[#230b14]"
                }`}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10">
                  {answerFeedback.isCorrect ? (
                    <CheckCircle2 className="h-9 w-9 text-emerald-400" />
                  ) : (
                    <XCircle className="h-9 w-9 text-rose-400" />
                  )}
                </div>

                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-widest ${
                      answerFeedback.isCorrect
                        ? "bg-emerald-500/30 text-emerald-200"
                        : "bg-rose-500/30 text-rose-200"
                    }`}
                  >
                    {answerFeedback.isCorrect ? "Correct Answer! +1 Point" : "Wrong Answer!"}
                  </span>
                  <h5 className="mt-2 font-display text-2xl font-extrabold text-white">
                    {answerFeedback.isCorrect ? "Bilkul Sahi! ✓" : "Galat Ho Gaya! ✗"}
                  </h5>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                  {answerFeedback.skill.explanation}
                </p>

                <button
                  type="button"
                  onClick={closeFeedbackAndContinue}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110"
                >
                  {answeredCount >= KANCHE_SKILLS.length
                    ? "View Final Score & Result →"
                    : "Next Kanche →"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* End Screen Overlay: Final Win/Lose + Skill Samajh Analysis */}
        {isFinished && (
          <div className="relative z-30 border-t border-white/15 bg-[#0b0716]/95 p-5 sm:p-6 backdrop-blur-xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/15 pb-4">
              <div className="flex items-center gap-3">
                {isPassed ? (
                  <CheckCircle2 className="h-10 w-10 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-10 w-10 shrink-0 text-rose-400" />
                )}
                <div>
                  <h4 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    {isPassed ? "Congratulations!" : "Bad Luck Next Time"}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {isPassed
                      ? `Shabash! Aapne ${correctCount} sahi aur ${wrongCount} galat jawab ke saath challenge jeet liya!`
                      : `Aapne ${correctCount} sahi aur ${wrongCount} galat kiye (jeete ke liye 3/4 sahi zaroori hain).`}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-center shrink-0">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-cyan-200">
                  Skill Samajh Score
                </span>
                <span className="font-display text-xl font-extrabold text-white">
                  {correctCount}/4 ({scorePct}%)
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {KANCHE_SKILLS.map((sk) => {
                const ok = answeredMap[sk.id];
                return (
                  <div
                    key={sk.id}
                    className={`rounded-2xl border p-3.5 ${
                      ok
                        ? "border-emerald-400/40 bg-emerald-500/10"
                        : "border-rose-400/35 bg-rose-500/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {sk.symbolText} · {sk.name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          ok ? "bg-emerald-500/30 text-emerald-200" : "bg-rose-500/30 text-rose-200"
                        }`}
                      >
                        {ok ? "Right ✓" : "Wrong ✗"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">{sk.explanation}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetGame}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Play Again
              </button>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white shadow-lg"
              >
                Explore Kamlesh&apos;s Portfolio Work <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
