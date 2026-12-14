import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import {
  ArrowUpRight,
  CheckCircle2,
  Crown,
  Film,
  HelpCircle,
  Layout,
  Palette,
  RotateCcw,
  Sparkles as SparkleIcon,
  Wand2,
  XCircle,
} from "lucide-react";
import * as THREE from "three";
import { OWNER } from "../data/portfolioData";
import { gameAudio } from "../utils/gameAudio";
import { getDevicePerfProfile } from "../utils/deviceTier";
import { SafeWebGLBoundary } from "./SafeWebGLBoundary";

interface SkillPairMeta {
  pairId: string;
  rank: string;
  suitSymbol: string;
  shortTitle: string;
  skillName: string;
  whatItChecks: string;
  accent: string;
  icon: typeof Wand2;
}

interface TaashCard {
  uid: string;
  pairId: string;
  rank: string;
  suitSymbol: string;
  shortTitle: string;
  subCue: string;
  accent: string;
}

const MAX_MOVES = 10;
const MAX_HINTS = 2;

const SKILL_PAIRS: SkillPairMeta[] = [
  {
    pairId: "ai-prompt",
    rank: "K",
    suitSymbol: "♔",
    shortTitle: "AI Magic",
    skillName: "AI Prompt Engineering & Generative Workflows",
    whatItChecks:
      "King (K) AI Wizard symbol—recognizing structured AI direction & visual prompt craft.",
    accent: "#6d28d9",
    icon: Wand2,
  },
  {
    pairId: "brand-design",
    rank: "Q",
    suitSymbol: "♕",
    shortTitle: "Brand Art",
    skillName: "Graphic & Brand Designing + Campaign Support",
    whatItChecks:
      "Queen (Q) Palette Crown symbol—color harmony, brand identity & campaign visuals.",
    accent: "#b45309",
    icon: Palette,
  },
  {
    pairId: "ui-ux",
    rank: "J",
    suitSymbol: "♗",
    shortTitle: "UI Screen",
    skillName: "Interface Mockups (UI/UX)",
    whatItChecks:
      "Jack (J) Mobile Grid symbol—clean spacing, layout balance & clear user flow.",
    accent: "#0369a1",
    icon: Layout,
  },
  {
    pairId: "motion-video",
    rank: "A",
    suitSymbol: "✦",
    shortTitle: "Motion Cut",
    skillName: "AI Motion Video & Light Video Editing",
    whatItChecks:
      "Ace (A) Cinema Reel symbol—fast hooks, rhythm cuts & motion storytelling.",
    accent: "#be185d",
    icon: Film,
  },
];

// Custom illustrated SVG symbols for each Royal Card (zero reading burden — instant visual match!)
function RoyalCardIllustration({ pairId }: { pairId: string }) {
  if (pairId === "ai-prompt") {
    return (
      <svg viewBox="0 0 120 120" className="h-16 w-16 sm:h-20 sm:w-20 mx-auto drop-shadow-sm">
        <circle cx="60" cy="60" r="50" fill="#ede9fe" stroke="#6d28d9" strokeWidth="3" />
        {/* Royal Crown + AI Brain Spark */}
        <path d="M35 42 L43 24 L60 36 L77 24 L85 42 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M60 48 L66 64 L82 70 L66 76 L60 92 L54 76 L38 70 L54 64 Z" fill="#7c3aed" />
        <circle cx="88" cy="48" r="5" fill="#06b6d4" />
        <circle cx="32" cy="82" r="4" fill="#ec4899" />
      </svg>
    );
  }
  if (pairId === "brand-design") {
    return (
      <svg viewBox="0 0 120 120" className="h-16 w-16 sm:h-20 sm:w-20 mx-auto drop-shadow-sm">
        <circle cx="60" cy="60" r="50" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
        {/* Royal Artist Palette + Crown */}
        <path d="M60 24 C36 24 24 44 26 64 C28 84 48 94 64 90 C72 88 74 80 70 75 C67 71 72 65 78 66 C88 68 95 58 93 46 C90 32 76 24 60 24 Z" fill="#fde68a" stroke="#92400e" strokeWidth="2.8" />
        <circle cx="44" cy="46" r="6" fill="#dc2626" />
        <circle cx="62" cy="39" r="6" fill="#2563eb" />
        <circle cx="77" cy="48" r="6" fill="#16a34a" />
        <circle cx="46" cy="68" r="6" fill="#9333ea" />
        <path d="M48 76 L86 30" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }
  if (pairId === "ui-ux") {
    return (
      <svg viewBox="0 0 120 120" className="h-16 w-16 sm:h-20 sm:w-20 mx-auto drop-shadow-sm">
        <circle cx="60" cy="60" r="50" fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" />
        {/* Clean App Mockup Phone + Grid */}
        <rect x="38" y="22" width="44" height="76" rx="9" fill="#0f172a" stroke="#0284c7" strokeWidth="3" />
        <rect x="44" y="32" width="32" height="16" rx="4" fill="#38bdf8" />
        <rect x="44" y="53" width="14" height="14" rx="3" fill="#c481ff" />
        <rect x="62" y="53" width="14" height="14" rx="3" fill="#f59e0b" />
        <rect x="44" y="73" width="32" height="11" rx="5.5" fill="#10b981" />
      </svg>
    );
  }
  // Motion Video
  return (
    <svg viewBox="0 0 120 120" className="h-16 w-16 sm:h-20 sm:w-20 mx-auto drop-shadow-sm">
      <circle cx="60" cy="60" r="50" fill="#fce7f3" stroke="#be185d" strokeWidth="3" />
      {/* Clapperboard + Glowing Play Triangle */}
      <rect x="28" y="42" width="64" height="46" rx="7" fill="#1e1b4b" stroke="#db2777" strokeWidth="3" />
      <path d="M28 42 L92 42 L86 28 L34 28 Z" fill="#f43f5e" stroke="#881337" strokeWidth="2.5" />
      <path d="M40 28 L48 42 M58 28 L66 42 M76 28 L84 42" stroke="#ffffff" strokeWidth="3" />
      <polygon points="53,54 53,76 74,65" fill="#38bdf8" />
    </svg>
  );
}

// Animated 3D Flying Birds across open sky
function FlyingBirds3D({ color = "#1e293b" }: { color?: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const wingRefs = useRef<(THREE.Group | null)[]>([]);

  const birds = [
    { x: -3.2, y: 2.35, z: -6.2, speed: 0.42, phase: 0 },
    { x: -1.4, y: 2.65, z: -7.0, speed: 0.36, phase: 1.4 },
    { x: 0.9, y: 2.45, z: -6.5, speed: 0.48, phase: 2.5 },
    { x: 2.6, y: 2.75, z: -7.4, speed: 0.39, phase: 3.8 },
    { x: -0.2, y: 2.9, z: -7.8, speed: 0.44, phase: 5.1 },
  ];

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    birds.forEach((b, i) => {
      const g = wingRefs.current[i];
      if (!g) return;
      g.position.x = (((b.x + t * b.speed + 6) % 12) - 6);
      g.position.y = b.y + Math.sin(t * 1.6 + b.phase) * 0.14;
      const flap = Math.sin(t * 7.5 + b.phase) * 0.45;
      if (g.children[0]) g.children[0].rotation.z = flap;
      if (g.children[1]) g.children[1].rotation.z = -flap;
    });
    void delta;
  });

  return (
    <group ref={groupRef}>
      {birds.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            wingRefs.current[i] = el;
          }}
          position={[b.x, b.y, b.z]}
        >
          <mesh position={[-0.12, 0, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.24, 0.03, 0.07]} />
            <meshBasicMaterial color={color} />
          </mesh>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.24, 0.03, 0.07]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// 3D Peepal Tree + Chabutara Gatta + Bright Daytime Light-Blue Sky + Sun Reflection + Village Houses
function PeepalVillageBackdrop3D() {
  const canopyRef = useRef<THREE.Group>(null);
  const sunHaloRef = useRef<THREE.Mesh>(null);

  const daytimeSkyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#38bdf8");
      g.addColorStop(0.5, "#93c5fd");
      g.addColorStop(0.82, "#e0f2fe");
      g.addColorStop(1, "#fef3c7");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (canopyRef.current) {
      canopyRef.current.rotation.z = Math.sin(t * 0.7) * 0.03;
      canopyRef.current.rotation.y = Math.cos(t * 0.4) * 0.04;
    }
    if (sunHaloRef.current) {
      const s = 1 + Math.sin(t * 1.4) * 0.06;
      sunHaloRef.current.scale.setScalar(s);
    }
  });

  const villageHouses: { pos: [number, number, number]; rotY: number; scale: number }[] = [
    { pos: [2.8, -1.05, -4.8], rotY: -0.35, scale: 1.0 },
    { pos: [0.85, -1.1, -5.8], rotY: -0.15, scale: 0.85 },
    { pos: [-1.0, -1.1, -6.1], rotY: 0.2, scale: 0.82 },
    { pos: [4.5, -1.0, -5.7], rotY: -0.5, scale: 0.92 },
  ];

  return (
    <group>
      {/* Bright Daytime Light-Blue Sky */}
      <color attach="background" args={["#7dd3fc"]} />
      <fog attach="fog" args={["#bae6fd", 11, 24]} />

      <mesh position={[0, 2.2, -10.5]}>
        <planeGeometry args={[30, 12]} />
        <meshBasicMaterial map={daytimeSkyTex} />
      </mesh>

      {/* Warm Daytime Sunlight */}
      <ambientLight intensity={1.25} color="#ffffff" />
      <directionalLight position={[4, 7, 5]} intensity={2.1} color="#fef9c3" />
      <pointLight position={[-3, 3, 2]} intensity={1.0} color="#bbf7d0" />

      {/* Realistic Glowing Daytime Sun + Reflection Halo & Sunbeam */}
      <group position={[3.2, 2.35, -8.8]}>
        <mesh>
          <circleGeometry args={[0.72, 36]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh ref={sunHaloRef} position={[0, 0, -0.05]}>
          <circleGeometry args={[1.35, 36]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={0.48} />
        </mesh>
        <mesh position={[0, 0, -0.1]}>
          <circleGeometry args={[2.3, 36]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.18} />
        </mesh>
      </group>

      {/* Soft Fluffy White Daytime Clouds */}
      {[
        [-3.6, 2.5, -8.5, 0.55],
        [-3.0, 2.6, -8.5, 0.72],
        [-2.3, 2.48, -8.5, 0.5],
        [0.4, 2.75, -9.2, 0.65],
        [1.1, 2.8, -9.2, 0.52],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 16, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
        </mesh>
      ))}

      {/* Flying Birds in the Sky */}
      <FlyingBirds3D color="#1e293b" />

      {/* Village Soil & Lush Green Meadow Edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, -2.5]}>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial color="#8b5e34" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.53, -7.0]}>
        <planeGeometry args={[28, 6]} />
        <meshStandardMaterial color="#4d7c0f" roughness={0.92} />
      </mesh>

      {/* Warm Sunlight Ground Reflection Patch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.8, -1.52, -3.4]}>
        <circleGeometry args={[2.2, 32]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.16} />
      </mesh>

      {/* Peepal ka Gatta (Circular Brick/Stone Platform Around Tree) */}
      <mesh position={[-2.9, -1.2, -3.5]}>
        <cylinderGeometry args={[1.65, 1.8, 0.7, 24]} />
        <meshStandardMaterial color="#a1623b" roughness={0.85} />
      </mesh>
      <mesh position={[-2.9, -0.83, -3.5]}>
        <cylinderGeometry args={[1.74, 1.74, 0.1, 24]} />
        <meshStandardMaterial color="#d6a374" roughness={0.78} />
      </mesh>

      {/* Thick Peepal Tree Trunk */}
      <mesh position={[-2.9, 0.45, -3.5]}>
        <cylinderGeometry args={[0.35, 0.58, 2.9, 14]} />
        <meshStandardMaterial color="#5c3a1e" roughness={0.9} />
      </mesh>

      {/* Swaying Lush Peepal Leaf Canopy */}
      <group ref={canopyRef} position={[-2.9, 2.05, -3.4]}>
        {[
          [0, 0, 0, 1.4, "#15803d"],
          [-0.9, -0.3, 0.3, 1.02, "#166534"],
          [0.95, -0.25, 0.25, 1.05, "#22c55e"],
          [0.15, 0.65, -0.2, 1.12, "#16a34a"],
        ].map(([x, y, z, r, col], idx) => (
          <mesh key={idx} position={[x as number, y as number, z as number]}>
            <icosahedronGeometry args={[r as number, 1]} />
            <meshStandardMaterial color={col as string} roughness={0.75} flatShading />
          </mesh>
        ))}
      </group>

      {/* Multiple Rustic Village Houses in Background */}
      {villageHouses.map((h, i) => (
        <group key={i} position={h.pos} rotation={[0, h.rotY, 0]} scale={h.scale}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.8, 1.1, 1.4]} />
            <meshStandardMaterial color="#d4a373" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.1, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.45, 0.9, 4]} />
            <meshStandardMaterial color="#9a3412" roughness={0.85} />
          </mesh>
          <mesh position={[0.2, 0.05, 0.72]}>
            <boxGeometry args={[0.4, 0.72, 0.05]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[-0.42, 0.35, 0.72]}>
            <boxGeometry args={[0.26, 0.26, 0.05]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}

      {/* Greenery Bushes Along Village Horizon */}
      {[
        [-0.3, -1.32, -5.0, 0.55],
        [2.0, -1.32, -5.4, 0.6],
        [3.9, -1.32, -4.3, 0.5],
        [-1.9, -1.32, -5.2, 0.58],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#16a34a" roughness={0.85} flatShading />
        </mesh>
      ))}

      <Sparkles count={22} scale={[9, 4, 4]} size={2} speed={0.35} opacity={0.5} color="#fef08a" />
    </group>
  );
}

function buildSymbolicDeck(): TaashCard[] {
  const deck: TaashCard[] = [];
  SKILL_PAIRS.forEach((meta) => {
    deck.push({
      uid: `${meta.pairId}-1`,
      pairId: meta.pairId,
      rank: meta.rank,
      suitSymbol: meta.suitSymbol,
      shortTitle: meta.shortTitle,
      subCue: "Match Symbol",
      accent: meta.accent,
    });
    deck.push({
      uid: `${meta.pairId}-2`,
      pairId: meta.pairId,
      rank: meta.rank,
      suitSymbol: meta.suitSymbol,
      shortTitle: meta.shortTitle,
      subCue: "Match Symbol",
      accent: meta.accent,
    });
  });

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function PeepalTaashGame() {
  const stageRef = useRef<HTMLDivElement>(null);
  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [inView, setInView] = useState(true);
  const [cards, setCards] = useState<TaashCard[]>(() => buildSymbolicDeck());
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [mismatchIds, setMismatchIds] = useState<string[]>([]);
  const [peekIds, setPeekIds] = useState<string[]>([]);
  const [movesLeft, setMovesLeft] = useState(MAX_MOVES);
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
  const [hintBanner, setHintBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const isWon = matchedPairs.length === SKILL_PAIRS.length;
  const isLost = !isWon && movesLeft <= 0 && !isBusy;
  const isFinished = isWon || isLost;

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

  useEffect(() => {
    if (isWon) gameAudio.win();
    else if (isLost) gameAudio.lose();
  }, [isWon, isLost]);

  const resetGame = useCallback(() => {
    setCards(buildSymbolicDeck());
    setFlippedIds([]);
    setMatchedPairs([]);
    setMismatchIds([]);
    setPeekIds([]);
    setMovesLeft(MAX_MOVES);
    setHintsLeft(MAX_HINTS);
    setHintBanner(null);
    setIsBusy(false);
  }, []);

  const handleCardClick = (card: TaashCard) => {
    if (isBusy || isFinished) return;
    if (matchedPairs.includes(card.pairId)) return;
    if (flippedIds.includes(card.uid)) return;

    gameAudio.cardFlip();
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    setIsBusy(true);
    setMovesLeft((m) => Math.max(0, m - 1));

    const first = cards.find((c) => c.uid === nextFlipped[0]);
    if (first && first.pairId === card.pairId) {
      window.setTimeout(() => {
        gameAudio.match();
        setMatchedPairs((prev) => [...prev, card.pairId]);
        setFlippedIds([]);
        setHintBanner(null);
        setIsBusy(false);
      }, 380);
    } else {
      window.setTimeout(() => {
        gameAudio.mismatch();
        setMismatchIds(nextFlipped);
      }, 260);
      window.setTimeout(() => {
        setFlippedIds([]);
        setMismatchIds([]);
        setIsBusy(false);
      }, 900);
    }
  };

  const handleHint = () => {
    if (hintsLeft <= 0 || isBusy || isFinished) return;
    const activeCard =
      flippedIds.length === 1 ? cards.find((c) => c.uid === flippedIds[0]) : null;
    const targetPairId =
      activeCard?.pairId ??
      SKILL_PAIRS.find((p) => !matchedPairs.includes(p.pairId))?.pairId;

    if (!targetPairId) return;
    const targetCards = cards.filter((c) => c.pairId === targetPairId);
    const meta = SKILL_PAIRS.find((p) => p.pairId === targetPairId);

    gameAudio.hint();
    setHintsLeft((h) => h - 1);
    setPeekIds(targetCards.map((c) => c.uid));
    setHintBanner(
      `Madad: Dekho dono ${meta?.rank} ${meta?.suitSymbol} (${meta?.shortTitle}) wale chitra kahan hain!`
    );

    window.setTimeout(() => {
      setPeekIds([]);
    }, 1500);
  };

  const skillScorePct = Math.round((matchedPairs.length / SKILL_PAIRS.length) * 100);

  return (
    <div className="space-y-5">
      {/* 3D Village Peepal Tree + Bright Daytime Sky Stage */}
      <div
        ref={stageRef}
        className="keep-white relative overflow-hidden rounded-[28px] border-2 border-amber-700/50 bg-[#38bdf8] p-4 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.4)]"
      >
        {/* Live 3D Daytime Sky, Sun Reflection, Peepal Gatta & Village Backdrop */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <SafeWebGLBoundary fallback={null}>
            <Canvas
              frameloop={inView ? "always" : "never"}
              dpr={perf.dpr}
              camera={{ position: [0, 0.6, 4.4], fov: 48 }}
            >
              <PeepalVillageBackdrop3D />
            </Canvas>
          </SafeWebGLBoundary>
          <div className="absolute inset-0 bg-gradient-to-b from-sky-200/10 via-transparent to-amber-950/35" />
        </div>

        {/* Top HUD */}
        <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/30 bg-black/55 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40">
              <Crown className="h-4 w-4 text-amber-300" />
            </span>
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-white">
                Peepal Gatta Taash Deck
              </h4>
              <p className="text-[11px] text-amber-100/85">
                Peepal ke chhaon mein ek jaise Royal Symbols (K, Q, J, A) match karo!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white">
              Pairs: {matchedPairs.length}/4
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                movesLeft <= 3
                  ? "border-rose-400/60 bg-rose-500/30 text-rose-100"
                  : "border-emerald-400/45 bg-emerald-500/25 text-emerald-100"
              }`}
            >
              Moves Left: {movesLeft}
            </span>
            <button
              type="button"
              onClick={handleHint}
              disabled={hintsLeft <= 0 || isFinished}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-500/30 px-3 py-1 text-xs font-bold text-amber-100 transition hover:bg-amber-500/45 disabled:opacity-40"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Hint / Madad ({hintsLeft})
            </button>
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>

        {hintBanner && (
          <div className="relative z-10 mb-4 flex items-center gap-2 rounded-xl border border-amber-300/50 bg-amber-950/90 px-4 py-2 text-xs font-medium text-amber-100 shadow-lg">
            <SparkleIcon className="h-4 w-4 shrink-0 text-amber-300" />
            <span>{hintBanner}</span>
          </div>
        )}

        {/* Symbolic Royal 4x2 Card Grid */}
        <div
          className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
          style={{ perspective: "1300px" }}
        >
          {cards.map((card) => {
            const isMatched = matchedPairs.includes(card.pairId);
            const isFlipped =
              isMatched || flippedIds.includes(card.uid) || peekIds.includes(card.uid);
            const isShaking = mismatchIds.includes(card.uid);

            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={isMatched || isFinished}
                className={`group relative h-44 sm:h-52 w-full text-left focus:outline-none ${
                  isShaking ? "animate-[wiggle_0.35s_ease-in-out_2]" : ""
                }`}
                style={{ perspective: "1000px" }}
              >
                <div
                  className="relative h-full w-full transition-transform duration-500 ease-out"
                  style={{
                    transformStyle: "preserve-3d",
                    transform: isFlipped
                      ? "rotateY(180deg) translateZ(10px)"
                      : "rotateY(0deg)",
                  }}
                >
                  {/* CARD BACK (KS Royal Crest) */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-between rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#450a1f] via-[#270615] to-[#13030c] p-3 shadow-[0_14px_28px_rgba(0,0,0,0.55)] transition group-hover:-translate-y-1"
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                  >
                    <div className="flex w-full items-center justify-between text-[10px] font-bold text-amber-300/85">
                      <span>✦</span>
                      <span className="tracking-[0.2em] uppercase">KS ROYAL</span>
                      <span>✦</span>
                    </div>

                    <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/55 bg-black/40 p-2 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
                      <img src={OWNER.logo} alt="KS Logo" className="h-full w-full object-contain" />
                    </div>

                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-200/80">
                      Tap to Flip
                    </span>
                  </div>

                  {/* CARD FRONT (Clear Illustrated Symbol + Royal Rank) */}
                  <div
                    className={`absolute inset-0 flex flex-col justify-between rounded-2xl border-2 p-3 shadow-[0_16px_32px_rgba(0,0,0,0.55)] ${
                      isMatched
                        ? "border-emerald-400 bg-gradient-to-b from-[#ecfdf5] to-[#d1fae5] ring-2 ring-emerald-400/70"
                        : "border-amber-500/85 bg-gradient-to-b from-[#fffdf7] to-[#f7ebd2]"
                    }`}
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-display text-base sm:text-lg font-extrabold"
                        style={{ color: card.accent }}
                      >
                        {card.rank} {card.suitSymbol}
                      </span>
                      <img src={OWNER.logo} alt="KS" className="h-4 w-4 object-contain" />
                    </div>

                    <div className="my-auto flex flex-col items-center justify-center gap-1.5">
                      <RoyalCardIllustration pairId={card.pairId} />
                      <span
                        className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide"
                        style={{ color: "#170f2e" }}
                      >
                        {card.shortTitle}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-amber-900/15 pt-1">
                      <span
                        className="text-[9px] font-bold uppercase tracking-wider"
                        style={{ color: "#6b5a42" }}
                      >
                        {isMatched ? "Matched ✓" : card.subCue}
                      </span>
                      <span
                        className="font-display text-sm font-extrabold"
                        style={{ color: card.accent }}
                      >
                        {card.suitSymbol} {card.rank}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* End Screen */}
        {isFinished && (
          <div className="relative z-20 mt-6 rounded-3xl border border-white/25 bg-[#0b0716]/94 p-5 sm:p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/15 pb-4">
              <div className="flex items-center gap-3">
                {isWon ? (
                  <CheckCircle2 className="h-10 w-10 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-10 w-10 shrink-0 text-rose-400" />
                )}
                <div>
                  <h4 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    {isWon ? "Congratulations!" : "Bad Luck Next Time"}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {isWon
                      ? "Bahut badhiya! Aapne saare Royal Design Symbols sahi match kar liye!"
                      : "Moves khatam ho gaye—neeche dekho har symbol Kamlesh ki kis skill se juda hai."}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-center shrink-0">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-200">
                  Skill Samajh Score
                </span>
                <span className="font-display text-xl font-extrabold text-white">
                  {matchedPairs.length}/4 ({skillScorePct}%)
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SKILL_PAIRS.map((meta) => {
                const matched = matchedPairs.includes(meta.pairId);
                const Icon = meta.icon;
                return (
                  <div
                    key={meta.pairId}
                    className={`rounded-2xl border p-3.5 ${
                      matched
                        ? "border-emerald-400/40 bg-emerald-500/10"
                        : "border-rose-400/35 bg-rose-500/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                        <Icon className="h-3.5 w-3.5 text-amber-300" />
                        {meta.rank} {meta.suitSymbol} · {meta.skillName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          matched
                            ? "bg-emerald-500/30 text-emerald-200"
                            : "bg-rose-500/30 text-rose-200"
                        }`}
                      >
                        {matched ? "Matched ✓" : "Missed"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                      {meta.whatItChecks}
                    </p>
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
                Explore Kamlesh&apos;s Real Work <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
