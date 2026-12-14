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
  theme: "dark" | "light";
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

/**
 * 3D Hologram Projector Machine + Volumetric Light Cone + Fragment Spark Swirl
 * projecting upward from beneath the Avatar's feet.
 */
function HologramProjectorMachine({
  speaking,
  isLight,
}: {
  speaking: boolean;
  isLight: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const startTimeRef = useRef<number | null>(null);

  const primaryHex = isLight ? "#0284c7" : "#22d3ee";
  const secondaryHex = isLight ? "#7c3aed" : "#a855f7";

  const { sparkGeom, coneMat } = useMemo(() => {
    const count = 42;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const layer = (i % 9) / 9;
      const r = 0.22 + layer * 0.56;
      arr[i * 3] = Math.cos(a * 2.1) * r;
      arr[i * 3 + 1] = -1.16 + layer * 2.12;
      arr[i * 3 + 2] = Math.sin(a * 2.1) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));

    // Featherweight volumetric upward projection cone shader (single draw call)
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uBoot: { value: 0 },
        uColorBottom: { value: new THREE.Color(isLight ? "#38bdf8" : "#67e8f9") },
        uColorTop: { value: new THREE.Color(secondaryHex) },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBoot;
        uniform vec3 uColorBottom;
        uniform vec3 uColorTop;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;
        void main() {
          // Brightest near projector lens (vUv.y = 0), fading softly upward
          float verticalFade = pow(1.0 - vUv.y, 1.45);
          // Soft edges on cone silhouettes
          float facing = abs(dot(normalize(vNormalView), normalize(vViewDir)));
          float softEdge = smoothstep(0.05, 0.58, facing);
          // Subtle upward streaming light rays
          float rays = 0.72 + 0.28 * sin(vUv.x * 38.0 + uTime * 2.2) * sin(vUv.x * 16.0 - uTime * 1.4);
          float ignitionBoost = mix(1.85, 1.0, smoothstep(0.0, 1.0, uBoot));
          vec3 col = mix(uColorBottom, uColorTop, vUv.y * 0.72);
          float alpha = verticalFade * softEdge * rays * (0.30 * ignitionBoost);
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.65));
        }
      `,
    });

    return { sparkGeom: g, coneMat: mat };
  }, [isLight, secondaryHex]);

  useEffect(() => {
    return () => {
      sparkGeom.dispose();
      coneMat.dispose();
    };
  }, [sparkGeom, coneMat]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (startTimeRef.current === null) startTimeRef.current = t;
    const age = t - startTimeRef.current;

    coneMat.uniforms.uTime.value = t;
    coneMat.uniforms.uBoot.value = Math.min(1, age / 1.5);

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * (speaking ? 0.75 : 0.34);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * (speaking ? 1.0 : 0.48);
    }

    // Optical projection scan beam rising smoothly during 2.15s piece-by-piece assembly
    if (scanRingRef.current) {
      if (age < 2.2) {
        const p = age / 2.2;
        scanRingRef.current.visible = true;
        scanRingRef.current.position.y = -1.14 + p * 2.18;
        const m = scanRingRef.current.material as THREE.MeshBasicMaterial;
        m.opacity = Math.sin(p * Math.PI) * 0.92;
      } else {
        scanRingRef.current.visible = false;
      }
    }

    if (sparksRef.current) {
      const posAttr = sparkGeom.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const assembling = age < 2.2;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += dt * (assembling ? 1.15 : 0.24);
        if (arr[i + 1] > 1.04) arr[i + 1] = -1.16;
      }
      posAttr.needsUpdate = true;
      sparksRef.current.rotation.y += dt * (assembling ? 1.15 : 0.26);
      const ptsMat = sparksRef.current.material as THREE.PointsMaterial;
      ptsMat.opacity = assembling ? 0.95 : speaking ? 0.65 : 0.38;
    }
  });

  return (
    <group>
      {/* Physical Stepped Futuristic Hologram Projector Machine Chassis */}
      <mesh position={[0, -1.24, 0]}>
        <cylinderGeometry args={[0.92, 1.08, 0.1, 36]} />
        <meshStandardMaterial color="#1e2436" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.175, 0]}>
        <cylinderGeometry args={[0.68, 0.78, 0.05, 36]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Central Glowing Optical Projection Lens */}
      <mesh position={[0, -1.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 36]} />
        <meshBasicMaterial color={isLight ? "#7dd3fc" : "#67e8f9"} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.56, 40]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.88} />
      </mesh>

      {/* Rotating Optical Aperture Rings */}
      <mesh ref={outerRingRef} position={[0, -1.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.8, 48]} />
        <meshBasicMaterial color={primaryHex} transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, -1.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.65, 36]} />
        <meshBasicMaterial color={secondaryHex} transparent opacity={0.76} side={THREE.DoubleSide} />
      </mesh>

      {/* Upward Volumetric Projection Light Cone illuminating the Avatar from below */}
      <mesh position={[0, -0.02, 0]} material={coneMat}>
        <cylinderGeometry args={[0.96, 0.36, 2.26, 36, 1, true]} />
      </mesh>

      {/* Bottom-to-Top Laser Assembly Scan Ring */}
      <mesh ref={scanRingRef} position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.68, 40]} />
        <meshBasicMaterial
          color="#a5f3fc"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Rising Holo Fragments / Sparks inside Cone */}
      <points ref={sparksRef} geometry={sparkGeom}>
        <pointsMaterial
          color={isLight ? "#38bdf8" : "#67e8f9"}
          size={0.048}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/**
 * Standing Kamlesh GLB Character assembling piece-by-piece out of projector light,
 * then holding a crisp realistic look with subtle rim light & natural speech cadence.
 */
function HologramStandingCharacter({
  speaking,
  isLight,
  onReady,
  onFailed,
}: {
  speaking: boolean;
  isLight: boolean;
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

    // Realistic full-color PBR base + crisp projected rim glow
    const holoMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughnessMap: ormMap,
      aoMap: ormMap,
      aoMapIntensity: 0.4,
      color: new THREE.Color(0xffffff),
      emissive: new THREE.Color("#083344"),
      emissiveIntensity: 0.1,
      roughness: 0.78,
      metalness: 0.06,
      transparent: true,
      opacity: 1,
      side: THREE.FrontSide,
    });

    // Fragment-by-fragment upward assembly + projected rim lighting (zero extra draw calls)
    holoMat.onBeforeCompile = (shader) => {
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
float pieceThreshold = vHoloWorldPos.y + (holoNoise - 0.5) * 0.26;

if (uHoloReveal < 0.995 && pieceThreshold > holoSweepY) {
  discard;
}

float edgeGlow = 0.0;
if (uHoloReveal < 0.995) {
  edgeGlow = 1.0 - smoothstep(0.0, 0.22, holoSweepY - pieceThreshold);
}

float holoNdotV = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
float holoRim = pow(1.0 - holoNdotV, 2.9);
float bottomProj = smoothstep(0.85, -1.15, vHoloWorldPos.y) * 0.28;
float holoScan = 0.7 + 0.3 * sin(vHoloWorldPos.y * 32.0 - uHoloTime * 4.2);

vec3 beamTint = mix(uHoloTint, vec3(0.68, 0.45, 0.98), 0.28);
gl_FragColor.rgb += beamTint * (holoRim * (0.36 + uHoloSpeak * 0.24) * holoScan + bottomProj * 0.35);
gl_FragColor.rgb += vec3(0.7, 0.96, 1.0) * edgeGlow * 1.45;
#include <dithering_fragment>`
        );
    };
    holoMat.customProgramCacheKey = () => "ks-hologram-piece-proj-v2";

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
    // 2.15s fragmented mosaic projection from projector lens bottom to crown
    holoUniformsRef.current.uReveal.value = Math.min(1, revealElapsed / 2.15);
    holoUniformsRef.current.uSpeak.value = THREE.MathUtils.lerp(
      holoUniformsRef.current.uSpeak.value,
      speaking ? 1 : 0,
      0.12
    );

    if (actionRef.current) {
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
      rootRef.current.position.y = Math.sin(t * 1.6) * 0.018;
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

export function HologramAvatarModal({ open, theme, onClose }: HologramAvatarModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState("");
  const [avatarReady, setAvatarReady] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAssembling, setIsAssembling] = useState(true);

  const modalRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const streamTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const assembleTimerRef = useRef<number | null>(null);

  const isLight = theme === "light";

  const maxDpr = useMemo(
    () => (typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1),
    []
  );

  // Hermetic scroll lock (body fixed + non-passive wheel/touch guards) so background never moves
  useEffect(() => {
    if (!open) {
      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
      if (assembleTimerRef.current) window.clearTimeout(assembleTimerRef.current);
      setIsSpeaking(false);
      setAvatarReady(false);
      setAvatarFailed(false);
      return;
    }

    const savedScrollY = window.scrollY;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyPosition = bodyEl.style.position;
    const prevBodyTop = bodyEl.style.top;
    const prevBodyLeft = bodyEl.style.left;
    const prevBodyRight = bodyEl.style.right;
    const prevBodyWidth = bodyEl.style.width;
    const prevHtmlOverflow = htmlEl.style.overflow;

    bodyEl.style.position = "fixed";
    bodyEl.style.top = `-${savedScrollY}px`;
    bodyEl.style.left = "0";
    bodyEl.style.right = "0";
    bodyEl.style.width = "100%";
    bodyEl.style.overflow = "hidden";
    htmlEl.style.overflow = "hidden";

    setIsAssembling(true);
    setIsSpeaking(true);
    assembleTimerRef.current = window.setTimeout(() => setIsAssembling(false), 2200);
    speakTimerRef.current = window.setTimeout(() => setIsSpeaking(false), 2400);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const modalEl = modalRef.current;
    const onNativeWheel = (e: WheelEvent) => {
      e.stopPropagation();
      const chatBox = chatScrollRef.current;
      if (!chatBox || !chatBox.contains(e.target as Node)) {
        e.preventDefault();
        return;
      }
      const canScroll = chatBox.scrollHeight > chatBox.clientHeight + 2;
      if (!canScroll) {
        e.preventDefault();
        return;
      }
      const atTop = chatBox.scrollTop <= 0 && e.deltaY < 0;
      const atBottom =
        chatBox.scrollTop + chatBox.clientHeight >= chatBox.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    const onNativeTouchMove = (e: TouchEvent) => {
      const chatBox = chatScrollRef.current;
      if (!chatBox || !chatBox.contains(e.target as Node)) {
        e.preventDefault();
        return;
      }
      if (chatBox.scrollHeight <= chatBox.clientHeight + 2) {
        e.preventDefault();
      }
    };

    window.addEventListener("keydown", onKey);
    modalEl?.addEventListener("wheel", onNativeWheel, { passive: false });
    modalEl?.addEventListener("touchmove", onNativeTouchMove, { passive: false });

    return () => {
      window.removeEventListener("keydown", onKey);
      modalEl?.removeEventListener("wheel", onNativeWheel);
      modalEl?.removeEventListener("touchmove", onNativeTouchMove);

      bodyEl.style.position = prevBodyPosition;
      bodyEl.style.top = prevBodyTop;
      bodyEl.style.left = prevBodyLeft;
      bodyEl.style.right = prevBodyRight;
      bodyEl.style.width = prevBodyWidth;
      bodyEl.style.overflow = prevBodyOverflow;
      htmlEl.style.overflow = prevHtmlOverflow;
      window.scrollTo(0, savedScrollY);

      if (streamTimerRef.current) window.clearInterval(streamTimerRef.current);
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
      if (assembleTimerRef.current) window.clearTimeout(assembleTimerRef.current);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || messages.length <= 1) return;
    const box = chatScrollRef.current;
    if (box && box.scrollHeight > box.clientHeight + 2) {
      box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
    }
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
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label="Kamlesh AI Hologram Avatar Assistant"
      data-lenis-prevent
      className={`fixed inset-0 z-[260] flex flex-col overflow-hidden overscroll-none backdrop-blur-2xl ${
        isLight ? "bg-[#eef4ff]/84 text-slate-900" : "bg-[#05030e]/84 text-white"
      }`}
    >
      {/* Theme-Aware Bright Screen Ignition Flash on Launch */}
      <div
        aria-hidden="true"
        className={`holo-ignition-flare pointer-events-none fixed inset-0 z-50 ${
          isLight
            ? "bg-[radial-gradient(circle_at_50%_58%,rgba(255,255,255,0.98)_0%,rgba(56,189,248,0.62)_35%,rgba(139,92,246,0.22)_68%,transparent_92%)]"
            : "bg-[radial-gradient(circle_at_50%_58%,rgba(255,255,255,0.95)_0%,rgba(34,211,238,0.68)_32%,rgba(168,85,247,0.34)_64%,transparent_90%)]"
        }`}
      />

      {/* Ambient Atmospheric Glow */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          isLight
            ? "bg-[radial-gradient(circle_at_50%_30%,rgba(14,165,233,0.18),rgba(139,92,246,0.08)_48%,rgba(238,244,255,0.5)_88%)]"
            : "bg-[radial-gradient(circle_at_50%_30%,rgba(34,211,238,0.16),rgba(139,92,246,0.10)_42%,rgba(5,3,14,0.68)_86%)]"
        }`}
        aria-hidden="true"
      />

      {/* Top Header Bar with Clear Back to Home Exit */}
      <header className="relative z-10 mx-auto flex w-full max-w-[min(1400px,96vw)] shrink-0 items-center justify-between gap-3 px-3 pt-3 pb-2 sm:px-6 sm:pt-4">
        <div
          className={`inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-md ${
            isLight
              ? "border-sky-500/35 bg-white/85 text-slate-900 shadow-sm"
              : "border-cyan-400/35 bg-[#0b1024]/80 text-white"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isAssembling
                ? "bg-cyan-400 animate-ping"
                : isSpeaking
                  ? "bg-violet-400 animate-pulse"
                  : avatarReady
                    ? "bg-emerald-400"
                    : "bg-amber-400 animate-pulse"
            }`}
          />
          <Bot className={`h-4 w-4 ${isLight ? "text-sky-600" : "text-cyan-300"}`} />
          <span className="font-grotesk text-[11px] sm:text-xs font-bold tracking-wider uppercase">
            Kamlesh Hologram AI
          </span>
          <span
            className={`hidden sm:inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isLight ? "bg-sky-500/15 text-sky-700" : "bg-cyan-500/15 text-cyan-300"
            }`}
          >
            {isAssembling
              ? "Projecting..."
              : isSpeaking
                ? "Speaking"
                : avatarReady
                  ? "Online"
                  : "Initializing"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-semibold backdrop-blur-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isLight
                ? "border-sky-500/35 bg-white/90 text-slate-900 hover:bg-sky-100"
                : "border-cyan-400/40 bg-white/10 text-white hover:bg-cyan-500/25 hover:border-cyan-300"
            }`}
          >
            <ArrowLeft className={`h-4 w-4 ${isLight ? "text-sky-600" : "text-cyan-300"}`} />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Avatar overlay"
            className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isLight
                ? "border-slate-300 bg-white/85 text-slate-700 hover:bg-slate-100"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Responsive Stage: Top/Center 3D Projector + Avatar & Bottom Chat */}
      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-4xl 2xl:max-w-5xl flex-1 flex-col gap-2.5 sm:gap-3.5 px-3 pb-3 sm:px-6 sm:pb-5">
        {/* TOP / CENTER STAGE */}
        <div
          className={`relative min-h-[220px] sm:min-h-[280px] flex-1 overflow-hidden rounded-[26px] border backdrop-blur-xl ${
            isLight
              ? "border-sky-400/35 bg-gradient-to-b from-white/75 via-sky-50/70 to-slate-900/15 shadow-[0_20px_60px_rgba(14,165,233,0.18)]"
              : "border-cyan-400/25 bg-[#080a1a]/68 shadow-[0_0_60px_rgba(34,211,238,0.14)]"
          }`}
        >
          {/* Vertical Optical Projection Beam Glow Behind Model */}
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[88%] w-64 sm:w-88 blur-2xl ${
              isLight
                ? "bg-gradient-to-t from-sky-400/35 via-violet-400/12 to-transparent"
                : "bg-gradient-to-t from-cyan-400/28 via-violet-500/14 to-transparent"
            }`}
            aria-hidden="true"
          />

          {/* Greeting Banner Pill */}
          <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-col items-center text-center">
            <div
              className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 backdrop-blur-md shadow-lg ${
                isLight
                  ? "border-sky-400/40 bg-white/90 text-slate-900"
                  : "border-cyan-400/30 bg-[#070b1a]/82 text-white"
              }`}
            >
              <Sparkles
                className={`h-3.5 w-3.5 shrink-0 ${isLight ? "text-sky-600" : "text-cyan-300"}`}
              />
              <div className="text-left sm:text-center">
                <p className="font-display text-xs sm:text-sm font-bold leading-tight">
                  Hello, I&apos;m Kamlesh Avatar
                </p>
                <p
                  className={`text-[10px] sm:text-xs leading-snug ${
                    isLight ? "text-slate-600" : "text-cyan-200/90"
                  }`}
                >
                  Ask me anything about Kamlesh&apos;s portfolio, projects, skills, experience,
                  resume, or CV.
                </p>
              </div>
            </div>
          </div>

          {/* Synchronized Hologram Voice Waveform when Projecting/Replying */}
          {isSpeaking && (
            <div
              className={`pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 py-1 backdrop-blur-md ${
                isLight
                  ? "border-sky-400/40 bg-white/90 text-sky-700"
                  : "border-cyan-400/40 bg-[#060918]/85 text-cyan-300"
              }`}
              aria-hidden="true"
            >
              <span className="text-[9px] font-bold uppercase tracking-widest">
                {isAssembling ? "Projecting" : "Replying"}
              </span>
              <div className="flex h-3.5 items-end gap-[3px]">
                {[0.5, 0.95, 0.65, 1, 0.7, 0.85].map((h, i) => (
                  <span
                    key={i}
                    className="eq-bar w-[3px] rounded-full bg-gradient-to-t from-violet-500 to-cyan-400"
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
              <span
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold backdrop-blur-md ${
                  isLight
                    ? "border-sky-400/45 bg-white/85 text-sky-800"
                    : "border-cyan-400/30 bg-black/70 text-cyan-200"
                }`}
              >
                Powering Hologram Projector...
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
                camera={{ position: [0, -0.06, 4.1], fov: 37 }}
                gl={{
                  antialias:
                    typeof window !== "undefined"
                      ? !window.matchMedia("(pointer: coarse)").matches
                      : true,
                  alpha: true,
                  powerPreference: "high-performance",
                }}
                className="h-full w-full"
              >
                <ambientLight intensity={isLight ? 1.25 : 1.08} color="#f8fafc" />
                <directionalLight position={[2.2, 3.2, 3.5]} intensity={1.45} color="#ffffff" />
                <pointLight
                  position={[0, -1.0, 0.7]}
                  intensity={isLight ? 2.6 : 3.2}
                  color={isLight ? "#38bdf8" : "#22d3ee"}
                />
                <pointLight position={[-2.2, 0.7, 1.8]} intensity={1.8} color="#22d3ee" />
                <pointLight position={[2.2, 0.5, -1.5]} intensity={1.7} color="#a855f7" />

                <HologramProjectorMachine speaking={isSpeaking} isLight={isLight} />
                <HologramStandingCharacter
                  speaking={isSpeaking}
                  isLight={isLight}
                  onReady={() => setAvatarReady(true)}
                  onFailed={() => setAvatarFailed(true)}
                />
              </Canvas>
            )}
          </AvatarCanvasBoundary>
        </div>

        {/* BOTTOM STAGE: Clean Text-Only Chat Console (Strict Conditional Scroll Only When Overflowing) */}
        <div
          className={`flex max-h-[45dvh] sm:max-h-[41dvh] shrink-0 flex-col overflow-hidden rounded-[24px] border backdrop-blur-xl ${
            isLight
              ? "border-sky-400/30 bg-white/88 shadow-[0_18px_50px_rgba(14,165,233,0.14)]"
              : "border-purple-400/25 bg-[#090817]/88 shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
          }`}
        >
          <div
            ref={chatScrollRef}
            className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3.5 py-3 sm:px-5 sm:py-3.5"
          >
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
                      ? "keep-white bg-gradient-to-r from-violet-600 to-cyan-500 font-medium text-white shadow-md"
                      : isLight
                        ? "border border-sky-200 bg-sky-50/90 text-slate-800"
                        : "border border-cyan-400/20 bg-white/[0.06] text-slate-100"
                  }`}
                >
                  {msg.text || (
                    <span className={isLight ? "text-sky-600" : "text-cyan-300"}>Thinking...</span>
                  )}
                </div>

                {msg.sender === "avatar" && msg.chips && msg.chips.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.chips.map((chip) => (
                      <button
                        key={`${msg.id}-${chip}`}
                        type="button"
                        onClick={() => askAvatar(chip)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] sm:text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          isLight
                            ? "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 hover:border-sky-400"
                            : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/25 hover:border-cyan-300"
                        }`}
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

          {/* Text-Only Input Bar */}
          <form
            onSubmit={handleSubmit}
            className={`flex shrink-0 items-center gap-2 border-t px-3 py-2.5 sm:px-4 ${
              isLight ? "border-slate-200 bg-slate-50/90" : "border-white/10 bg-black/35"
            }`}
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about Kamlesh's projects, skills, games, resume, or CV..."
              aria-label="Ask Kamlesh AI Avatar a question"
              className={`min-w-0 flex-1 rounded-full border px-4 py-2 text-xs sm:text-sm focus:outline-none ${
                isLight
                  ? "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
                  : "border-white/15 bg-white/[0.06] text-white placeholder:text-slate-400 focus:border-cyan-400"
              }`}
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Send message"
              className="keep-white inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-40"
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
