import {
  Component,
  type ErrorInfo,
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ArrowLeft, Bot, Send, Sparkles, X } from "lucide-react";
import { OWNER } from "../data/portfolioData";
import { AVATAR_QUICK_CHIPS, answerPortfolioQuestion } from "../utils/avatarKnowledge";

interface ChatMessage {
  id: string;
  sender: "avatar" | "user";
  text: string;
  chips?: string[];
}

interface HologramAvatarModalProps {
  open: boolean;
  onClose: () => void;
}

class AvatarCanvasBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {}
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function HologramBaseStage({
  materializing,
  speaking,
}: {
  materializing: boolean;
  speaking: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const startTimeRef = useRef<number | null>(null);

  const sparkGeom = useMemo(() => {
    const count = 24;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 0.42 + (i % 4) * 0.16;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = -1.05 + (i % 7) * 0.28;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      sparkGeom.dispose();
    };
  }, [sparkGeom]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (startTimeRef.current === null) startTimeRef.current = t;
    const age = t - startTimeRef.current;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * (speaking ? 0.65 : 0.28);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * (speaking ? 0.9 : 0.4);
    }

    // Crisp 1.15s bottom-to-top holographic materialization sweep on open
    if (scanRingRef.current) {
      if (age < 1.25) {
        const p = age / 1.25;
        scanRingRef.current.visible = true;
        scanRingRef.current.position.y = -1.12 + p * 2.15;
        const mat = scanRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.85;
      } else {
        scanRingRef.current.visible = false;
      }
    }

    if (sparksRef.current) {
      const posAttr = sparkGeom.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += dt * (age < 1.15 ? 0.95 : 0.18);
        if (arr[i + 1] > 1.05) arr[i + 1] = -1.1;
      }
      posAttr.needsUpdate = true;
      sparksRef.current.rotation.y += dt * (materializing ? 0.85 : 0.22);
      const ptsMat = sparksRef.current.material as THREE.PointsMaterial;
      ptsMat.opacity = age < 1.2 ? 0.9 : speaking ? 0.65 : 0.36;
    }
  });

  return (
    <group>
      {/* Glowing Hologram Projector Pad at Feet */}
      <mesh position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.92, 40]} />
        <meshBasicMaterial color="#083344" transparent opacity={0.55} />
      </mesh>
      <mesh ref={outerRingRef} position={[0, -1.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.86, 48]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.78} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, -1.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.57, 36]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.72} side={THREE.DoubleSide} />
      </mesh>

      {/* Brief Bottom-to-Top Materialization Scan Ring */}
      <mesh ref={scanRingRef} position={[0, -1.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.58, 0.7, 40]} />
        <meshBasicMaterial
          color="#67e8f9"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Lightweight Holo Sparks */}
      <points ref={sparksRef} geometry={sparkGeom}>
        <pointsMaterial
          color="#67e8f9"
          size={0.045}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function HologramStandingCharacter({
  speaking,
  onReady,
  onFailed,
}: {
  speaking: boolean;
  onReady: () => void;
  onFailed: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const neckBoneRef = useRef<THREE.Bone | null>(null);
  const spineBoneRef = useRef<THREE.Bone | null>(null);
  const rightArmRef = useRef<THREE.Bone | null>(null);
  const rightForeArmRef = useRef<THREE.Bone | null>(null);
  const leftForeArmRef = useRef<THREE.Bone | null>(null);
  const autoYawRef = useRef<number>(-Math.PI / 2);
  const holoUniformsRef = useRef({
    uTime: { value: 0 },
    uSpeak: { value: 0 },
    uReveal: { value: 0 },
  });
  const revealStartRef = useRef<number | null>(null);

  const [model, setModel] = useState<THREE.Group | null>(null);
  const { pointer, viewport, size } = useThree();

  const onReadyRef = useRef(onReady);
  const onFailedRef = useRef(onFailed);
  onReadyRef.current = onReady;
  onFailedRef.current = onFailed;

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

    const holoMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughnessMap: ormMap,
      aoMap: ormMap,
      aoMapIntensity: 0.45,
      color: new THREE.Color("#e0f7ff"),
      emissive: new THREE.Color("#0e7490"),
      emissiveIntensity: 0.22,
      roughness: 0.65,
      metalness: 0.12,
      transparent: true,
      opacity: 0.96,
      side: THREE.FrontSide,
    });

    // Lightweight Fresnel holographic rim & scanline sheen (no multi-pass post-processing)
    holoMat.onBeforeCompile = (shader) => {
      shader.uniforms.uHoloTime = holoUniformsRef.current.uTime;
      shader.uniforms.uHoloSpeak = holoUniformsRef.current.uSpeak;
      shader.uniforms.uHoloReveal = holoUniformsRef.current.uReveal;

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
varying vec3 vHoloWorldPos;`
        )
        .replace(
          "#include <dithering_fragment>",
          `
float holoNdotV = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
float holoRim = pow(1.0 - holoNdotV, 2.5);
float holoScan = 0.5 + 0.5 * sin(vHoloWorldPos.y * 28.0 - uHoloTime * 4.5);
vec3 holoGlow = mix(vec3(0.13, 0.83, 0.93), vec3(0.68, 0.45, 0.98), holoScan);
gl_FragColor.rgb += holoGlow * holoRim * (0.42 + uHoloSpeak * 0.25);
gl_FragColor.a *= mix(0.25, 1.0, uHoloReveal);
#include <dithering_fragment>`
        );
    };
    holoMat.customProgramCacheKey = () => "ks-hologram-avatar-v1";

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      "./assets/models/waving-motion.glb",
      (gltf) => {
        if (disposed) return;
        const charRoot = gltf.scene;

        let leftShoulder: THREE.Bone | null = null;
        let rightShoulder: THREE.Bone | null = null;
        let footBone: THREE.Bone | null = null;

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
            mesh.material = holoMat;
          }
          if ((obj as THREE.Bone).isBone) {
            const b = obj as THREE.Bone;
            const bn = b.name.toLowerCase();
            if (bn.includes("head") && !bn.includes("end") && !headBoneRef.current) {
              headBoneRef.current = b;
            } else if (bn.includes("neck") && !neckBoneRef.current) {
              neckBoneRef.current = b;
            } else if (bn === "mixamorig:spine1" && !spineBoneRef.current) {
              spineBoneRef.current = b;
            } else if (bn.includes("leftshoulder")) {
              leftShoulder = b;
            } else if (bn.includes("rightshoulder")) {
              rightShoulder = b;
            } else if (bn === "mixamorig:rightarm") {
              rightArmRef.current = b;
            } else if (bn === "mixamorig:rightforearm") {
              rightForeArmRef.current = b;
            } else if (bn === "mixamorig:leftforearm") {
              leftForeArmRef.current = b;
            } else if (bn.includes("leftfoot") && !footBone) {
              footBone = b;
            }
          }
        });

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
          const cleanClip = new THREE.AnimationClip("holoWave", rawClip.duration, rotOnlyTracks);
          const action = mixer.clipAction(cleanClip);
          action.play();
          actionRef.current = action;
          mixer.update(0.05);
        }

        charRoot.updateMatrixWorld(true);
        const finalBox = new THREE.Box3().setFromObject(charRoot);
        const finalCenter = new THREE.Vector3();
        finalBox.getCenter(finalCenter);

        if (footBone) {
          const fPos = new THREE.Vector3();
          (footBone as THREE.Bone).getWorldPosition(fPos);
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
      },
      undefined,
      () => {
        if (!disposed) onFailedRef.current();
      }
    );

    return () => {
      disposed = true;
      mixerRef.current?.stopAllAction();
      holoMat.dispose();
      colorMap.dispose();
      normalMap.dispose();
      ormMap.dispose();
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (revealStartRef.current === null) revealStartRef.current = t;
    const revealElapsed = t - revealStartRef.current;

    holoUniformsRef.current.uTime.value = t;
    holoUniformsRef.current.uReveal.value = Math.min(1, revealElapsed / 0.95);
    holoUniformsRef.current.uSpeak.value = THREE.MathUtils.lerp(
      holoUniformsRef.current.uSpeak.value,
      speaking ? 1 : 0,
      0.12
    );

    if (actionRef.current) {
      // Gentle speed: slightly livelier while greeting/replying, calm idle otherwise
      actionRef.current.setEffectiveTimeScale(speaking ? 0.62 : 0.36);
    }
    mixerRef.current?.update(dt);

    // Subtle idle breathing + natural conversational upper-body/arm cadence
    if (spineBoneRef.current) {
      spineBoneRef.current.rotation.x += Math.sin(t * 2.1) * 0.028;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z += Math.sin(t * 1.45) * (speaking ? 0.055 : 0.02);
    }
    if (rightForeArmRef.current) {
      rightForeArmRef.current.rotation.x += Math.sin(t * 2.4) * (speaking ? 0.09 : 0.03);
    }
    if (leftForeArmRef.current) {
      leftForeArmRef.current.rotation.x += Math.cos(t * 1.9) * (speaking ? 0.065 : 0.025);
    }

    const yaw = THREE.MathUtils.clamp(pointer.x * 0.24, -0.3, 0.3);
    const pitch = THREE.MathUtils.clamp(-pointer.y * 0.14, -0.16, 0.16);
    const speakNod = speaking ? Math.sin(t * 9.2) * 0.045 + Math.sin(t * 4.5) * 0.025 : 0;

    if (headBoneRef.current) {
      headBoneRef.current.rotation.y += yaw * 0.24;
      headBoneRef.current.rotation.x += pitch * 0.18 + speakNod;
    }
    if (neckBoneRef.current) {
      neckBoneRef.current.rotation.y += yaw * 0.12;
      neckBoneRef.current.rotation.x += speakNod * 0.45;
    }

    if (rootRef.current) {
      const aspect = size.width / Math.max(size.height, 1);
      const baseScale = aspect < 0.85 ? 0.9 : viewport.width < 4.5 ? 0.92 : 1;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        autoYawRef.current + pointer.x * 0.15,
        0.09
      );
      rootRef.current.position.y = Math.sin(t * 1.6) * 0.022;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, baseScale, 0.1)
      );
    }
  });

  return <group ref={rootRef}>{model && <primitive object={model} />}</group>;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome-1",
    sender: "avatar",
    text: "Hello, I'm Kamlesh Avatar. Ask me anything about Kamlesh's portfolio, projects, skills, experience, resume, or CV.",
    chips: [...AVATAR_QUICK_CHIPS],
  },
];

export function HologramAvatarModal({ open, onClose }: HologramAvatarModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [avatarReady, setAvatarReady] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const streamTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  const maxDpr = useMemo(
    () => (typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1),
    []
  );

  // Brief natural greeting gesture when overlay launches; cleanup timers on close
  useEffect(() => {
    if (!open) {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
      setIsSpeaking(false);
      setAvatarReady(false);
      setAvatarFailed(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setIsSpeaking(true);
    speakTimerRef.current = window.setTimeout(() => setIsSpeaking(false), 1800);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const askAvatar = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
    if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    const reply = answerPortfolioQuestion(trimmed);
    const avatarId = `a-${Date.now() + 1}`;
    const fullText = reply.answer;

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: avatarId, sender: "avatar", text: "", chips: reply.followUpChips },
    ]);
    setInputValue("");
    setIsSpeaking(true);

    // Lightweight progressive text reveal synced with avatar speaking cadence
    let cursor = 0;
    const stepSize = Math.max(8, Math.ceil(fullText.length / 26));
    streamTimerRef.current = window.setInterval(() => {
      cursor = Math.min(fullText.length, cursor + stepSize);
      const nextSlice = fullText.slice(0, cursor);
      setMessages((prev) =>
        prev.map((m) => (m.id === avatarId ? { ...m, text: nextSlice } : m))
      );
      if (cursor >= fullText.length) {
        if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        speakTimerRef.current = window.setTimeout(() => setIsSpeaking(false), 380);
      }
    }, 34);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askAvatar(inputValue);
  };

  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kamlesh AI Hologram Avatar Assistant"
      className="keep-white fixed inset-0 z-[260] flex flex-col bg-[#05030e]/82 backdrop-blur-2xl"
    >
      {/* Subtle Futuristic Hologram Atmosphere */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(34,211,238,0.16),rgba(139,92,246,0.10)_42%,rgba(5,3,14,0.65)_85%)]"
        aria-hidden="true"
      />

      {/* Top Header Bar with Clear Back to Home Exit */}
      <header className="relative z-10 mx-auto flex w-full max-w-[min(1400px,96vw)] shrink-0 items-center justify-between gap-3 px-3 pt-3 pb-2 sm:px-6 sm:pt-4">
        <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/35 bg-[#0b1024]/80 px-3.5 py-1.5 backdrop-blur-md">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isSpeaking
                ? "bg-cyan-400 animate-ping"
                : avatarReady
                  ? "bg-emerald-400"
                  : "bg-amber-400 animate-pulse"
            }`}
          />
          <Bot className="h-4 w-4 text-cyan-300" />
          <span className="font-grotesk text-[11px] sm:text-xs font-bold tracking-wider text-white uppercase">
            Kamlesh Hologram AI
          </span>
          <span className="hidden sm:inline-block rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
            {isSpeaking ? "Speaking" : avatarReady ? "Online" : "Materializing"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-cyan-400/40 bg-white/10 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition hover:bg-cyan-500/25 hover:border-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <ArrowLeft className="h-4 w-4 text-cyan-300" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Avatar overlay"
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Responsive Stage: Top/Center 3D Hologram Avatar + Bottom Text Chat Console */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-4xl 2xl:max-w-5xl flex-1 flex-col gap-2.5 sm:gap-3.5 px-3 pb-3 sm:px-6 sm:pb-5">
        {/* TOP / CENTER STAGE: 3D Standing Hologram Avatar */}
        <div className="relative min-h-[210px] sm:min-h-[270px] flex-1 overflow-hidden rounded-[26px] border border-cyan-400/25 bg-[#080a1a]/65 shadow-[0_0_60px_rgba(34,211,238,0.12)] backdrop-blur-xl">
          {/* Hologram Vertical Beam Glow */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[85%] w-64 sm:w-80 bg-gradient-to-t from-cyan-500/20 via-violet-500/10 to-transparent blur-2xl"
            aria-hidden="true"
          />

          {/* Greeting Banner Pill */}
          <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-[#070b1a]/80 px-3.5 py-2 backdrop-blur-md shadow-lg">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <div className="text-left sm:text-center">
                <p className="font-display text-xs sm:text-sm font-bold text-white leading-tight">
                  Hello, I&apos;m Kamlesh Avatar
                </p>
                <p className="text-[10px] sm:text-xs text-cyan-200/90 leading-snug">
                  Ask me anything about Kamlesh&apos;s portfolio, projects, skills, experience,
                  resume, or CV.
                </p>
              </div>
            </div>
          </div>

          {/* Synchronized Subtle Voice / Mouth Cadence Equalizer Overlay when Speaking */}
          {isSpeaking && (
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-cyan-400/40 bg-[#060918]/85 px-3 py-1 backdrop-blur-md"
              aria-hidden="true"
            >
              <span className="text-[9px] font-bold uppercase tracking-widest text-cyan-300">
                Replying
              </span>
              <div className="flex h-3.5 items-end gap-[3px]">
                {[0.5, 0.95, 0.65, 1, 0.7, 0.85].map((h, i) => (
                  <span
                    key={i}
                    className="eq-bar w-[3px] rounded-full bg-gradient-to-t from-violet-500 to-cyan-300"
                    style={{
                      height: `${Math.round(h * 14)}px`,
                      animationDelay: `${i * 0.09}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {!avatarReady && !avatarFailed && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <span className="rounded-full border border-cyan-400/30 bg-black/70 px-4 py-1.5 text-xs font-semibold text-cyan-200">
                Initializing 3D Hologram...
              </span>
            </div>
          )}

          <AvatarCanvasBoundary
            fallback={
              <div className="flex h-full items-center justify-center p-6">
                <img
                  src={OWNER.portrait}
                  alt={OWNER.name}
                  className="h-44 w-44 rounded-full object-cover border-2 border-cyan-400/60 shadow-[0_0_32px_rgba(34,211,238,0.35)]"
                />
              </div>
            }
          >
            {avatarFailed ? (
              <div className="flex h-full items-center justify-center p-6">
                <img
                  src={OWNER.portrait}
                  alt={OWNER.name}
                  className="h-44 w-44 rounded-full object-cover border-2 border-cyan-400/60 shadow-[0_0_32px_rgba(34,211,238,0.35)]"
                />
              </div>
            ) : (
              <Canvas
                shadows={false}
                dpr={maxDpr}
                camera={{ position: [0, -0.05, 3.95], fov: 37 }}
                gl={{
                  antialias: typeof window !== "undefined" ? !window.matchMedia("(pointer: coarse)").matches : true,
                  alpha: true,
                  powerPreference: "high-performance",
                }}
                className="h-full w-full"
              >
                {/* Ultra-light analytical 3-point hologram lighting (zero cubemaps/shadows) */}
                <ambientLight intensity={1.05} color="#dbeafe" />
                <directionalLight position={[2.2, 3.2, 3.5]} intensity={1.4} color="#ffffff" />
                <pointLight position={[-2.4, 0.6, 1.8]} intensity={2.2} color="#22d3ee" />
                <pointLight position={[2.4, 0.4, -1.6]} intensity={2.0} color="#a855f7" />

                <HologramBaseStage materializing={!avatarReady} speaking={isSpeaking} />
                <HologramStandingCharacter
                  speaking={isSpeaking}
                  onReady={() => setAvatarReady(true)}
                  onFailed={() => setAvatarFailed(true)}
                />
              </Canvas>
            )}
          </AvatarCanvasBoundary>
        </div>

        {/* BOTTOM STAGE: Clean Text-Only Chat Box + Clickable Quick Question Chips */}
        <div className="flex max-h-[46dvh] sm:max-h-[42dvh] shrink-0 flex-col overflow-hidden rounded-[24px] border border-purple-400/25 bg-[#090817]/88 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {/* Scrollable Messages Area */}
          <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3 sm:px-5 sm:py-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[92%] sm:max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === "user"
                      ? "bg-gradient-to-r from-violet-600 to-cyan-500 font-medium text-white shadow-md"
                      : "border border-cyan-400/20 bg-white/[0.06] text-slate-100"
                  }`}
                >
                  {msg.text || (
                    <span className="inline-flex items-center gap-1 text-cyan-300">
                      Thinking...
                    </span>
                  )}
                </div>

                {msg.sender === "avatar" && msg.chips && msg.chips.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.chips.map((chip) => (
                      <button
                        key={`${msg.id}-${chip}`}
                        type="button"
                        onClick={() => askAvatar(chip)}
                        className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] sm:text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25 hover:border-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Text-Only Input Row (Zero Mic / Voice Buttons) */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-black/35 px-3 py-2.5 sm:px-4"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about Kamlesh's projects, skills, games, resume, or CV..."
              aria-label="Ask Kamlesh AI Avatar a question"
              className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Send message"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>,
    document.body
  );
}
