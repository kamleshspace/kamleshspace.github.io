import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OWNER } from "../data/portfolioData";
import { StudioKS3DRoom, type StudioFocusId } from "./StudioKS3DRoom";
import { CreativeTransformationBackdrop3D } from "./CreativeTransformation3D";
import { getDevicePerfProfile } from "../utils/deviceTier";
import { useOverlayHistoryBack } from "../hooks/useOverlayHistoryBack";

// Reuse parsed models & textures across component mounts and refreshes
THREE.Cache.enabled = true;

let standingAssetsWarmed = false;
function warmUpStandingAssets() {
  if (standingAssetsWarmed || typeof window === "undefined") return;
  standingAssetsWarmed = true;
  const urls = [
    "./assets/models/waving-motion.glb",
    "./assets/models/stretching-motion.glb",
    "./assets/models/standing-color.jpg",
    "./assets/models/standing-normal.png",
    "./assets/models/standing-orm.jpg",
    "./assets/models/clips/sitting-typing.json",
    "./assets/models/clips/standing-texting.json",
    "./assets/audio/avatar-greeting.mp3",
  ];
  const kick = () => {
    urls.forEach((u) => {
      fetch(u, { cache: "force-cache" }).catch(() => {});
    });
  };
  const win = window as Window & { requestIdleCallback?: (cb: () => void) => number };
  if (win.requestIdleCallback) win.requestIdleCallback(kick);
  else window.setTimeout(kick, 120);
}

class CanvasErrorBoundary extends Component<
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

function useElementInView(ref: React.RefObject<HTMLElement | null>, rootMargin = "80px") {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}

function useHasEnteredViewport(
  ref: React.RefObject<HTMLElement | null>,
  rootMargin = "1400px"
) {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (entered) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, entered, rootMargin]);
  return entered;
}

function StudioLighting({
  envRes = 128,
  enableShadows = false,
}: {
  envRes?: number;
  enableShadows?: boolean;
}) {
  return (
    <>
      <Environment resolution={envRes}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#ffffff"
            scale={[6, 4, 1]}
            position={[0, 5, 3]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#c481ff"
            scale={[5, 3, 1]}
            position={[-5, 2, 2]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#38bdf8"
            scale={[5, 3, 1]}
            position={[5, 1, 2]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#fef3c7"
            scale={3}
            position={[0, 1, 5]}
          />
        </group>
      </Environment>

      <ambientLight intensity={1.15} color="#f8f7ff" />
      <directionalLight
        position={[2.5, 4.5, 4.5]}
        intensity={2.1}
        color="#ffffff"
        castShadow={enableShadows}
      />
      <directionalLight position={[-3, 2, 3]} intensity={1.1} color="#e9d5ff" />
      <pointLight position={[2.5, 1, 3]} intensity={1.4} color="#38bdf8" />
      <spotLight position={[0, 4.5, -3.5]} intensity={2.0} angle={0.65} penumbra={0.9} color="#c481ff" />
    </>
  );
}

const PORTRAIT_FALLBACK = (
  <div className="relative flex h-full w-full items-center justify-center p-6">
    <div className="relative overflow-hidden rounded-3xl border border-purple-400/30 bg-[#120d24] p-3 shadow-[0_0_50px_rgba(196,129,255,0.2)]">
      <img
        src={OWNER.portrait}
        alt={OWNER.name}
        className="h-72 w-60 rounded-2xl object-cover sm:h-80 sm:w-64"
      />
    </div>
  </div>
);

/* ============================================================================
   1. HERO SECTION: SEATED DESK 3D MODEL (seating-model.glb)
   ============================================================================ */
function SeatedDeskModel({
  retryNonce,
  dragYawRef,
  onLoaded,
  onProgress,
  onFailed,
}: {
  retryNonce: number;
  dragYawRef?: React.MutableRefObject<number>;
  onLoaded?: () => void;
  onProgress?: (pct: number) => void;
  onFailed?: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const [model, setModel] = useState<THREE.Group | null>(null);
  const { pointer, viewport } = useThree();

  const onLoadedRef = useRef(onLoaded);
  const onProgressRef = useRef(onProgress);
  const onFailedRef = useRef(onFailed);
  onLoadedRef.current = onLoaded;
  onProgressRef.current = onProgress;
  onFailedRef.current = onFailed;

  useEffect(() => {
    let disposed = false;
    let retryTimer: number | undefined;
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    const attemptLoad = (attempt: number) => {
      loader.load(
        "./assets/models/seating-model.glb",
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;

          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          box.getSize(size);
          const normScale = 2.15 / Math.max(size.y, 0.001);
          root.scale.setScalar(normScale);

          const scaledBox = new THREE.Box3().setFromObject(root);
          const center = new THREE.Vector3();
          scaledBox.getCenter(center);
          root.position.set(-center.x, -scaledBox.min.y - 1.08, -center.z);

          root.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const m = obj as THREE.Mesh;
              m.castShadow = true;
              m.receiveShadow = true;
              const mat = m.material as THREE.MeshStandardMaterial;
              if (mat && "roughness" in mat) {
                mat.roughness = Math.max(mat.roughness, 0.45);
                mat.metalness = Math.min(mat.metalness, 0.25);
                mat.needsUpdate = true;
              }
            }
          });

          setModel(root);
          onProgressRef.current?.(100);
          onLoadedRef.current?.();
          warmUpStandingAssets();
        },
        (xhr) => {
          if (disposed) return;
          if (xhr.total > 0) {
            onProgressRef.current?.(Math.min(95, (xhr.loaded / xhr.total) * 95));
          }
        },
        () => {
          if (disposed) return;
          if (attempt < 3) {
            const delay = 800 * (attempt + 1);
            retryTimer = window.setTimeout(() => attemptLoad(attempt + 1), delay);
          } else {
            onProgressRef.current?.(100);
            onLoadedRef.current?.();
            onFailedRef.current?.();
          }
        }
      );
    };

    attemptLoad(0);

    return () => {
      disposed = true;
      if (retryTimer) window.clearTimeout(retryTimer);
    };
  }, [retryNonce]);

  useFrame(() => {
    if (!rootRef.current) return;
    const baseYaw = -Math.PI / 2 + 0.32;
    const dragOffset = dragYawRef ? dragYawRef.current : 0;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      baseYaw + dragOffset + pointer.x * 0.22,
      0.08
    );
    const scaleFactor = viewport.width < 4.5 ? 0.88 : 1;
    rootRef.current.scale.setScalar(
      THREE.MathUtils.lerp(rootRef.current.scale.x, scaleFactor, 0.1)
    );
  });

  return <group ref={rootRef}>{model && <primitive object={model} />}</group>;
}

export function SeatedDeskScene({
  onLoaded,
  onProgress,
}: {
  onLoaded?: () => void;
  onProgress?: (pct: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useElementInView(containerRef, "60px");
  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [heroPct, setHeroPct] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const dragYawRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);

  return (
    <div
      ref={containerRef}
      style={{ touchAction: "pan-y" }}
      onPointerDown={(e) => {
        if (!perf.isTouch) return;
        isDraggingRef.current = true;
        lastXRef.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        dragYawRef.current += dx * 0.014;
      }}
      onPointerUp={() => {
        isDraggingRef.current = false;
      }}
      onPointerCancel={() => {
        isDraggingRef.current = false;
      }}
      className="relative h-[340px] w-full sm:h-[460px] lg:h-[550px] 2xl:h-[620px]"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-violet-600/30 via-purple-400/20 to-cyan-400/25 blur-3xl sm:h-96 sm:w-96"
        aria-hidden="true"
      />

      {!heroLoaded && !loadFailed && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="h-12 w-12 rounded-full border-2 border-purple-400/30 border-t-cyan-400 animate-spin" />
          <span className="surface-pill rounded-full px-3.5 py-1 text-[11px] font-semibold backdrop-blur-md">
            Loading 3D Desk{heroPct > 0 ? ` (${Math.round(heroPct)}%)` : "..."}
          </span>
        </div>
      )}

      {loadFailed && !heroLoaded && (
        <div className="relative z-20 flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          {PORTRAIT_FALLBACK}
          <button
            type="button"
            onClick={() => {
              setLoadFailed(false);
              setHeroPct(0);
              setRetryNonce((n) => n + 1);
            }}
            className="keep-white rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-xs font-bold text-white shadow-lg"
          >
            Retry 3D Model
          </button>
        </div>
      )}

      {!loadFailed && (
        <CanvasErrorBoundary fallback={PORTRAIT_FALLBACK}>
          <Canvas
            shadows={perf.enableShadows}
            frameloop={inView ? "always" : "never"}
            dpr={perf.dpr}
            camera={{ position: [0, 0.2, 4.45], fov: 36 }}
            gl={{
              antialias: perf.tier !== "lite",
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
              powerPreference: "high-performance",
            }}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          >
            <StudioLighting envRes={perf.envRes} enableShadows={perf.enableShadows} />
            <Sparkles
              count={Math.max(5, Math.round(22 * perf.sparkleFactor))}
              scale={[4, 3.5, 3]}
              size={2}
              speed={0.35}
              opacity={0.45}
              color="#c481ff"
            />
            <Float speed={1.15} rotationIntensity={0.03} floatIntensity={0.09}>
              <SeatedDeskModel
                retryNonce={retryNonce}
                dragYawRef={perf.isTouch ? dragYawRef : undefined}
                onLoaded={() => {
                  setHeroLoaded(true);
                  onLoaded?.();
                }}
                onProgress={(pct) => {
                  setHeroPct(pct);
                  onProgress?.(pct);
                }}
                onFailed={() => setLoadFailed(true)}
              />
            </Float>
            <ContactShadows
              frames={1}
              position={[0, -1.1, 0]}
              opacity={0.55}
              scale={5.5}
              blur={2.4}
              far={3}
              color="#05030a"
            />
            {!perf.isTouch && (
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                minPolarAngle={Math.PI / 3.2}
                maxPolarAngle={Math.PI / 1.85}
              />
            )}
          </Canvas>
        </CanvasErrorBoundary>
      )}
      <span className="surface-pill pointer-events-none absolute right-4 top-3 rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-widest backdrop-blur-md">
        Interactive 3D Workspace · Drag to Rotate
      </span>
    </div>
  );
}

/* ============================================================================
   2. STANDING MOTION CHARACTER (WAVE in About / STRETCH in Experience)
   ============================================================================ */
function RiggedStandingCharacter({
  mode,
  retryNonce,
  dragYawRef,
  phaseRef,
  onPhaseStateChange,
  onProgress,
  onLoaded,
  onFailed,
}: {
  mode: "wave" | "stretch";
  retryNonce: number;
  dragYawRef?: React.MutableRefObject<number>;
  phaseRef?: React.MutableRefObject<number>;
  onPhaseStateChange?: (isClean: boolean) => void;
  onProgress?: (pct: number) => void;
  onLoaded?: () => void;
  onFailed?: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const clipDurationRef = useRef<number>(4);
  const lastCleanStateRef = useRef<boolean>(false);
  const headBoneRef = useRef<THREE.Bone | null>(null);
  const neckBoneRef = useRef<THREE.Bone | null>(null);
  const autoYawRef = useRef<number>(-Math.PI / 2);
  const [model, setModel] = useState<THREE.Group | null>(null);
  const { pointer, viewport } = useThree();

  const onProgressRef = useRef(onProgress);
  const onLoadedRef = useRef(onLoaded);
  const onFailedRef = useRef(onFailed);
  onProgressRef.current = onProgress;
  onLoadedRef.current = onLoaded;
  onFailedRef.current = onFailed;

  useEffect(() => {
    let disposed = false;
    let retryTimer: number | undefined;

    const perf = getDevicePerfProfile();
    const texLoader = new THREE.TextureLoader();
    const colorMap = texLoader.load("./assets/models/standing-color.jpg");
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.flipY = false;
    colorMap.anisotropy = perf.anisotropy;

    const normalMap = texLoader.load("./assets/models/standing-normal.png");
    normalMap.flipY = false;
    normalMap.anisotropy = perf.anisotropy;

    const ormMap = texLoader.load("./assets/models/standing-orm.jpg");
    ormMap.flipY = false;
    ormMap.anisotropy = perf.anisotropy;

    const pbrMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughnessMap: ormMap,
      aoMap: ormMap,
      aoMapIntensity: 0.55,
      color: new THREE.Color(0xffffff),
      roughness: 0.85,
      metalness: 0.05,
      vertexColors: false,
      side: THREE.FrontSide,
    });

    const glbPath =
      mode === "wave"
        ? "./assets/models/waving-motion.glb"
        : "./assets/models/stretching-motion.glb";

    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    const attemptLoad = (attempt: number) => {
      loader.load(
        glbPath,
        (gltf) => {
          if (disposed) return;
          const charRoot = gltf.scene;

          let leftShoulder: THREE.Bone | null = null;
          let rightShoulder: THREE.Bone | null = null;
          let headBone: THREE.Bone | null = null;
          let footBone: THREE.Bone | null = null;

          // Normalize initial scale from mesh geometry
          const rawBox = new THREE.Box3().setFromObject(charRoot);
          const rawSize = new THREE.Vector3();
          rawBox.getSize(rawSize);
          const normScale = 2.05 / Math.max(rawSize.y, 0.001);
          charRoot.scale.setScalar(normScale);

          charRoot.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              // CRITICAL: prevent Three.js from culling animated skinned mesh!
              mesh.frustumCulled = false;
              mesh.material = pbrMat;
            }
            if ((obj as THREE.Bone).isBone) {
              const b = obj as THREE.Bone;
              const bn = b.name.toLowerCase();
              if (bn.includes("head") && !bn.includes("end") && !headBone) {
                headBone = b;
                headBoneRef.current = b;
              } else if (bn.includes("neck") && !neckBoneRef.current) {
                neckBoneRef.current = b;
              } else if (bn.includes("leftshoulder")) {
                leftShoulder = b;
              } else if (bn.includes("rightshoulder")) {
                rightShoulder = b;
              } else if (bn.includes("leftfoot") && !footBone) {
                footBone = b;
              }
            }
          });

          const mixer = new THREE.AnimationMixer(charRoot);
          mixerRef.current = mixer;

          if (gltf.animations.length > 0) {
            const rawClip = gltf.animations[0];
            // Strip root-motion position/translation/scale tracks so Hips never lifts the character
            const rotOnlyTracks = rawClip.tracks.filter(
              (tr) =>
                !tr.name.endsWith(".scale") &&
                !tr.name.endsWith(".position") &&
                !tr.name.endsWith(".translation")
            );
            const cleanClip = new THREE.AnimationClip(mode, rawClip.duration, rotOnlyTracks);
            clipDurationRef.current = Math.max(rawClip.duration, 0.5);
            const action = mixer.clipAction(cleanClip);
            action.play();
            actionRef.current = action;
            mixer.update(0.02);
          }

          // Ground feet flush on the 3D Studio floor surface (y = -1.16)
          charRoot.updateMatrixWorld(true);
          const finalBox = new THREE.Box3().setFromObject(charRoot);
          const finalCenter = new THREE.Vector3();
          finalBox.getCenter(finalCenter);

          if (footBone) {
            const fPos = new THREE.Vector3();
            (footBone as THREE.Bone).getWorldPosition(fPos);
            // Ankle bone sits ~0.09 above sneaker sole
            charRoot.position.set(-finalCenter.x, -1.16 - (fPos.y - 0.09), -finalCenter.z);
          } else {
            charRoot.position.set(-finalCenter.x, -1.16 - finalBox.min.y, -finalCenter.z);
          }

          // Compute exact forward yaw so face & chest point straight toward camera (+Z)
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
          onProgressRef.current?.(100);
          onLoadedRef.current?.();
        },
        (xhr) => {
          if (disposed) return;
          if (xhr.total > 0) {
            onProgressRef.current?.(Math.min(95, (xhr.loaded / xhr.total) * 95));
          }
        },
        () => {
          if (disposed) return;
          if (attempt < 3) {
            const delay = 1000 * (attempt + 1);
            retryTimer = window.setTimeout(() => attemptLoad(attempt + 1), delay);
          } else {
            onFailedRef.current?.();
          }
        }
      );
    };

    attemptLoad(0);

    return () => {
      disposed = true;
      if (retryTimer) window.clearTimeout(retryTimer);
      mixerRef.current?.stopAllAction();
      pbrMat.dispose();
      colorMap.dispose();
      normalMap.dispose();
      ormMap.dispose();
    };
  }, [mode, retryNonce]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    mixerRef.current?.update(dt);

    // Sync stretch animation loop phase (0..1) for CreativeTransformationBackdrop3D + fallback clock
    if (phaseRef) {
      const dur = clipDurationRef.current;
      const rawTime = actionRef.current ? actionRef.current.time : clock.getElapsedTime();
      const normalized = ((rawTime % dur) + dur) % dur / dur;
      phaseRef.current = normalized;
      const isClean = normalized >= 0.46 && normalized <= 0.91;
      if (onPhaseStateChange && isClean !== lastCleanStateRef.current) {
        lastCleanStateRef.current = isClean;
        onPhaseStateChange(isClean);
      }
    }

    const yaw = THREE.MathUtils.clamp(pointer.x * 0.3, -0.35, 0.35);
    const pitch = THREE.MathUtils.clamp(-pointer.y * 0.18, -0.18, 0.18);

    if (headBoneRef.current) {
      headBoneRef.current.rotation.y += yaw * 0.25;
      headBoneRef.current.rotation.x += pitch * 0.18;
    }
    if (neckBoneRef.current) {
      neckBoneRef.current.rotation.y += yaw * 0.12;
    }

    if (rootRef.current) {
      const dragOffset = dragYawRef ? dragYawRef.current : 0;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        autoYawRef.current + dragOffset + pointer.x * 0.14,
        0.1
      );
      const scaleFactor = viewport.width < 4.5 ? 0.9 : 1;
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, scaleFactor, 0.1)
      );
    }
  });

  return <group ref={rootRef}>{model && <primitive object={model} />}</group>;
}

function StudioCameraController({ activeFocus }: { activeFocus: StudioFocusId }) {
  const { camera, size } = useThree();
  const currentLookRef = useRef(new THREE.Vector3(0, 0.05, 0));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 4.5);
    const aspect = size.width / Math.max(size.height, 1);
    const mobilePullback = aspect < 1 ? Math.min((1 - aspect) * 1.3, 0.65) : 0;

    let goalPos = new THREE.Vector3(0, 0.28, aspect < 0.85 ? 5.35 : 4.85);
    let goalLook = new THREE.Vector3(0, 0.05, 0);

    if (activeFocus === "photo1") {
      goalPos = new THREE.Vector3(-2.36, 0.78, -0.35 + mobilePullback);
      goalLook = new THREE.Vector3(-2.42, 0.70, -1.85);
    } else if (activeFocus === "photo2") {
      goalPos = new THREE.Vector3(-1.44, 0.74, -0.22 + mobilePullback);
      goalLook = new THREE.Vector3(-1.44, 0.64, -1.85);
    } else if (activeFocus === "plaque") {
      goalPos = new THREE.Vector3(0.22, 0.86, -0.15 + Math.min(mobilePullback * 0.45, 0.3));
      goalLook = new THREE.Vector3(0, 0.56, -1.90);
    }

    camera.position.lerp(goalPos, k);
    currentLookRef.current.lerp(goalLook, k);
    camera.lookAt(currentLookRef.current);
  });

  return null;
}

export function MotionCharacterScene({
  mode,
}: {
  mode: "wave" | "stretch";
  badgeText?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useElementInView(containerRef, "60px");
  const hasEntered = useHasEnteredViewport(containerRef, "1600px");
  const perf = useMemo(() => getDevicePerfProfile(), []);
  const [helloPulse, setHelloPulse] = useState(0);
  const [isCleanLayoutPhase, setIsCleanLayoutPhase] = useState(false);
  const [activeFocus, setActiveFocus] = useState<StudioFocusId>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [modelPct, setModelPct] = useState(0);
  const [modelFailed, setModelFailed] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  // Character-only horizontal 3D drag rotation (keeps room/background stationary!)
  const dragYawRef = useRef(0);
  const stretchPhaseRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    if (mode !== "wave") return;
    const id = window.setInterval(() => {
      setHelloPulse((p) => (p + 1) % 2);
    }, 2200);
    return () => window.clearInterval(id);
  }, [mode]);

  useOverlayHistoryBack(
    mode === "wave" && activeFocus !== null,
    () => setActiveFocus(null),
    "studio-photo-zoom"
  );

  useEffect(() => {
    if (mode !== "wave" || !activeFocus) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveFocus(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, activeFocus]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    lastXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    dragYawRef.current += dx * 0.012;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const isWaveOffice = mode === "wave";

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: "pan-y" }}
      className={`relative h-[380px] w-full sm:h-[480px] lg:h-[540px] 2xl:h-[600px] rounded-[28px] sm:rounded-[32px] overflow-hidden select-none border ${
        isWaveOffice
          ? "surface-stage"
          : "bg-[#06040d] border-purple-400/25 shadow-[0_20px_70px_rgba(0,0,0,0.6)]"
      }`}
    >
      {hasEntered && !modelLoaded && !modelFailed && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center justify-center gap-2 text-center">
          <div className="h-10 w-10 rounded-full border-2 border-purple-400/35 border-t-amber-300 animate-spin" />
          <span className="keep-white rounded-full border border-white/15 bg-black/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            Loading 3D Character{modelPct > 0 ? ` (${Math.round(modelPct)}%)` : "..."}
          </span>
        </div>
      )}

      {modelFailed && !modelLoaded && (
        <div className="absolute inset-x-0 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-2 text-center">
          <button
            type="button"
            onClick={() => {
              setModelFailed(false);
              setModelPct(0);
              setRetryNonce((n) => n + 1);
            }}
            className="keep-white rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1.5 text-xs font-bold text-white shadow-lg"
          >
            Retry 3D Character
          </button>
        </div>
      )}

      <CanvasErrorBoundary fallback={PORTRAIT_FALLBACK}>
        {hasEntered ? (
          <Canvas
            shadows={perf.enableShadows}
            frameloop={inView ? "always" : "never"}
            dpr={perf.dpr}
            camera={{
              position: [0, isWaveOffice ? 0.28 : 0.16, isWaveOffice ? 4.85 : 5.1],
              fov: isWaveOffice ? 42 : 39,
            }}
            gl={{
              antialias: perf.tier !== "lite",
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
              powerPreference: "high-performance",
            }}
            className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
          >
            <StudioLighting envRes={perf.envRes} enableShadows={perf.enableShadows} />
            {isWaveOffice ? (
              <>
                <StudioCameraController activeFocus={activeFocus} />
                <StudioKS3DRoom activeFocus={activeFocus} onSelectFocus={setActiveFocus} />
              </>
            ) : (
              <CreativeTransformationBackdrop3D phaseRef={stretchPhaseRef} />
            )}

            <group position={[0, 0, isWaveOffice ? 0.45 : 0.25]}>
              <RiggedStandingCharacter
                mode={mode}
                retryNonce={retryNonce}
                dragYawRef={dragYawRef}
                phaseRef={isWaveOffice ? undefined : stretchPhaseRef}
                onPhaseStateChange={isWaveOffice ? undefined : setIsCleanLayoutPhase}
                onProgress={setModelPct}
                onLoaded={() => setModelLoaded(true)}
                onFailed={() => setModelFailed(true)}
              />
            </group>
            <ContactShadows
              frames={1}
              position={[0, -1.155, isWaveOffice ? 0.45 : 0.25]}
              opacity={0.55}
              scale={5}
              blur={2.1}
              far={3}
              color="#05030a"
            />
          </Canvas>
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs text-slate-400">
            Preparing 3D Scene...
          </div>
        )}
      </CanvasErrorBoundary>

      {/* Synchronized Animated "Hello!" + Dropped "Welcome to Kamlesh's Portfolio" Greeting (About Only) */}
      {isWaveOffice && !activeFocus && (
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col items-start gap-1.5 sm:left-6 sm:top-6 sm:gap-2">
          <div
            className={`keep-white inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-gradient-to-r from-amber-500 via-violet-600 to-cyan-500 px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 ${
              helloPulse === 1 ? "scale-105 -rotate-2" : "scale-100 rotate-0"
            }`}
          >
            <span className="inline-block animate-bounce">👋</span>
            <span>Hello! Hi there!</span>
          </div>

          <div className="keep-white rounded-2xl rounded-tl-sm border border-amber-300/35 bg-black/75 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-white backdrop-blur-xl shadow-lg">
            ✨ Welcome to <span className="font-bold text-amber-300">Kamlesh&apos;s Portfolio</span>
          </div>
        </div>
      )}

      {/* Interactive Studio Wall Frames & Plaque Controls (About Room Only) */}
      {isWaveOffice && (
        <>
          {activeFocus && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveFocus(null);
              }}
              className="keep-white absolute right-3 top-3 sm:right-5 sm:top-5 z-30 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-black/80 px-3.5 py-1.5 text-[11px] font-bold text-amber-200 backdrop-blur-xl transition hover:bg-amber-500/25"
            >
              ← Back to Studio Room
            </button>
          )}

          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-3 bottom-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
          >
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "photo1", label: "Photo Frame 1" },
                  { id: "photo2", label: "Photo Frame 2" },
                  { id: "plaque", label: "Studio K.S." },
                ] as const
              ).map((item) => {
                const selected = activeFocus === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveFocus(selected ? null : item.id)}
                    className={`keep-white rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold backdrop-blur-md border transition ${
                      selected
                        ? "border-amber-300 bg-amber-500/85 text-white shadow-[0_0_18px_rgba(245,158,11,0.5)]"
                        : "border-white/20 bg-black/70 text-slate-200 hover:border-amber-300/60"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <span className="keep-white hidden sm:inline-block rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[10px] backdrop-blur-md">
              {activeFocus ? "Tap Frame Again or Back to Reset" : "Tap Wall Frames to Zoom · Drag to Rotate 360°"}
            </span>
          </div>
        </>
      )}

      {/* Synced Bilingual Messages for Experience Transformation Loop */}
      {!isWaveOffice && (
        <>
          <div className="keep-white pointer-events-none absolute inset-x-4 bottom-12 z-20 flex flex-col items-center text-center">
            {!isCleanLayoutPhase ? (
              <div className="rounded-full border border-purple-400/25 bg-[#0c081a]/80 px-4 py-1.5 text-[11px] font-medium text-purple-200/85 backdrop-blur-md transition-opacity duration-500">
                Untangling raw concepts...
              </div>
            ) : (
              <div className="max-w-md rounded-2xl border border-cyan-400/35 bg-[#0a0717]/88 px-4 py-3 backdrop-blur-xl shadow-[0_0_30px_rgba(56,189,248,0.22)] transition-all duration-500">
                <p className="font-grotesk text-xs sm:text-sm font-bold text-cyan-200">
                  Stretching creative boundaries. Built for the next digital era.
                </p>
                <p className="mt-1 text-xs font-semibold text-amber-300">
                  कल्पना को डिजिटल हकीकत में बदलने के लिए तैयार।
                </p>
              </div>
            )}
          </div>
          <span className="keep-white pointer-events-none absolute right-4 bottom-3 z-20 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[10px] backdrop-blur-md">
            Drag to Rotate Character 360°
          </span>
        </>
      )}
    </div>
  );
}
