import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const LINE_COUNT = 18;
const SEGMENTS = 28;
const CARD_COUNT = 9;

interface WireRibbonData {
  tangledPts: THREE.Vector3[];
  cleanPts: THREE.Vector3[];
  distFromCenter: number;
}

interface FloatingModuleData {
  messyPos: THREE.Vector3;
  messyRot: THREE.Euler;
  messyScale: THREE.Vector3;
  cleanPos: THREE.Vector3;
  cleanRot: THREE.Euler;
  cleanScale: THREE.Vector3;
  color: string;
}

/**
 * Dark-mode 3D creative transformation backdrop synced to the character's stretching loop
 * and cursor movement: tangled wireframes and cluttered blocks untangle via an energy wave
 * into a clean, modern, minimal UI grid layout.
 */
export function CreativeTransformationBackdrop3D({
  phaseRef,
}: {
  phaseRef: React.MutableRefObject<number>;
}) {
  const lineRefs = useRef<(THREE.Line | null)[]>([]);
  const moduleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const waveRingRef = useRef<THREE.Mesh>(null);
  const waveRing2Ref = useRef<THREE.Mesh>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);

  const { pointer } = useThree();

  // Precompute paired (tangled -> clean UI grid) 3D spline paths
  const ribbons = useMemo<WireRibbonData[]>(() => {
    const list: WireRibbonData[] = [];
    for (let i = 0; i < LINE_COUNT; i++) {
      const isHorizontal = i < 10;
      const tangledPts: THREE.Vector3[] = [];
      const cleanPts: THREE.Vector3[] = [];

      const rowY = -1.25 + (i % 10) * 0.28;
      const colX = -2.1 + (i - 10) * 0.58;
      const seed = i * 1.73;

      for (let s = 0; s <= SEGMENTS; s++) {
        const u = s / SEGMENTS;
        // Clean target: crisp minimal architectural UI grid lines behind character
        const cx = isHorizontal ? -2.4 + u * 4.8 : colX;
        const cy = isHorizontal ? rowY : -1.3 + u * 2.75;
        const cz = -1.65;
        cleanPts.push(new THREE.Vector3(cx, cy, cz));

        // Tangled chaotic wireframe state: knotted overlapping coils
        const swirl = Math.sin(u * Math.PI * 3.5 + seed) * 0.65;
        const coilY = Math.cos(u * Math.PI * 2.8 + seed * 1.4) * 0.58;
        const coilZ = -1.55 + Math.sin(u * Math.PI * 4 + seed) * 0.55;
        const tx = THREE.MathUtils.lerp(cx, Math.sin(seed + u * 5) * 2.0, 0.55) + swirl * 0.45;
        const ty = THREE.MathUtils.lerp(cy, Math.cos(seed * 1.2 + u * 4) * 1.2, 0.55) + coilY * 0.45;
        tangledPts.push(new THREE.Vector3(tx, ty, coilZ));
      }

      const mid = cleanPts[Math.floor(SEGMENTS / 2)];
      list.push({
        tangledPts,
        cleanPts,
        distFromCenter: Math.hypot(mid.x, mid.y),
      });
    }
    return list;
  }, []);

  const lineObjects = useMemo(() => {
    return ribbons.map((r) => {
      const geo = new THREE.BufferGeometry().setFromPoints(r.tangledPts);
      const mat = new THREE.LineBasicMaterial({
        color: "#6d28d9",
        transparent: true,
        opacity: 0.45,
      });
      return new THREE.Line(geo, mat);
    });
  }, [ribbons]);

  // Precompute paired (cluttered raw shapes -> clean minimal UI layout cards)
  const modules = useMemo<FloatingModuleData[]>(() => {
    // 3x3 clean minimalist UI layout positions (top bar, left/right cards, grid tiles)
    const cleanLayouts: [number, number, number, number, string][] = [
      // Top navbar bar
      [0, 1.25, 2.8, 0.2, "#38bdf8"],
      // Left UI panel cards
      [-1.7, 0.65, 0.95, 0.55, "#c481ff"],
      [-1.7, -0.05, 0.95, 0.55, "#818cf8"],
      [-1.7, -0.75, 0.95, 0.55, "#38bdf8"],
      // Right UI panel cards
      [1.7, 0.65, 0.95, 0.55, "#c481ff"],
      [1.7, -0.05, 0.95, 0.55, "#2dd4bf"],
      [1.7, -0.75, 0.95, 0.55, "#f59e0b"],
      // Subtle center-back balance accents
      [-0.82, 0.88, 0.52, 0.24, "#38bdf8"],
      [0.82, 0.88, 0.52, 0.24, "#c481ff"],
    ];

    return cleanLayouts.slice(0, CARD_COUNT).map(([cx, cy, cw, ch, color], idx) => {
      const angle = idx * 1.1;
      return {
        messyPos: new THREE.Vector3(
          cx * 0.8 + Math.sin(angle) * 0.7,
          cy * 0.75 + Math.cos(angle * 1.3) * 0.65,
          -1.2 - (idx % 3) * 0.35
        ),
        messyRot: new THREE.Euler(
          Math.sin(angle) * 0.65,
          Math.cos(angle) * 0.75,
          (idx % 2 === 0 ? 1 : -1) * (0.45 + (idx % 3) * 0.25)
        ),
        messyScale: new THREE.Vector3(0.45 + (idx % 3) * 0.22, 0.45 + (idx % 2) * 0.3, 1),
        cleanPos: new THREE.Vector3(cx, cy, -1.52),
        cleanRot: new THREE.Euler(0, 0, 0),
        cleanScale: new THREE.Vector3(cw, ch, 1),
        color,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = phaseRef.current; // 0..1 continuous stretch animation phase

    // Smooth wave curve:
    // 0.00 -> 0.30: tangled messy state
    // 0.30 -> 0.65: energy wave sweeps outward & untangles wires into clean UI
    // 0.65 -> 0.90: clean minimal UI holds calmly
    // 0.90 -> 1.00: gentle smooth dissolve back to start of next stretch loop
    let globalClarity = 0;
    if (p < 0.25) {
      globalClarity = 0;
    } else if (p < 0.62) {
      globalClarity = THREE.MathUtils.smoothstep(p, 0.25, 0.62);
    } else if (p < 0.88) {
      globalClarity = 1;
    } else {
      globalClarity = 1 - THREE.MathUtils.smoothstep(p, 0.88, 1.0);
    }

    // Cursor + subtle ambient wave energy influence (keeps 3D motion alive on touch & TV devices too)
    const ambX = Math.sin(t * 0.55) * 0.35;
    const ambY = Math.cos(t * 0.42) * 0.25;
    const effX = pointer.x !== 0 || pointer.y !== 0 ? pointer.x : ambX;
    const effY = pointer.x !== 0 || pointer.y !== 0 ? pointer.y : ambY;
    const cursorX = effX * 2.6;
    const cursorY = effY * 1.5;

    if (cursorLightRef.current) {
      cursorLightRef.current.position.set(cursorX, cursorY, -0.6);
    }

    // Expanding glowing energy ripple synced with the stretch wave
    const waveRadius = THREE.MathUtils.lerp(0.2, 4.2, globalClarity);
    const waveAlpha = Math.sin(globalClarity * Math.PI) * 0.7;

    if (waveRingRef.current) {
      waveRingRef.current.scale.setScalar(waveRadius);
      (waveRingRef.current.material as THREE.MeshBasicMaterial).opacity = waveAlpha;
    }
    if (waveRing2Ref.current) {
      waveRing2Ref.current.scale.setScalar(Math.max(0.2, waveRadius * 0.72));
      (waveRing2Ref.current.material as THREE.MeshBasicMaterial).opacity = waveAlpha * 0.6;
    }

    // Update every wireframe ribbon vertex smoothly from tangled -> untangled clean grid
    const tmp = new THREE.Vector3();
    for (let i = 0; i < ribbons.length; i++) {
      const lineObj = lineObjects[i];
      const r = ribbons[i];
      const posAttr = lineObj.geometry.getAttribute("position") as THREE.BufferAttribute;
      const mat = lineObj.material as THREE.LineBasicMaterial;

      // Local wave timing based on distance from center + pointer proximity
      const localReveal = THREE.MathUtils.clamp(
        globalClarity * 1.35 - r.distFromCenter * 0.14,
        0,
        1
      );

      for (let s = 0; s <= SEGMENTS; s++) {
        const tp = r.tangledPts[s];
        const cp = r.cleanPts[s];
        const driftX = Math.sin(t * 0.8 + i + s * 0.2) * 0.06 * (1 - localReveal);
        const driftY = Math.cos(t * 0.7 + i + s * 0.2) * 0.06 * (1 - localReveal);
        const cursorPush = Math.exp(-Math.hypot(cp.x - cursorX, cp.y - cursorY) * 0.85) * 0.12;

        tmp.set(
          THREE.MathUtils.lerp(tp.x + driftX, cp.x, localReveal) + effX * cursorPush,
          THREE.MathUtils.lerp(tp.y + driftY, cp.y, localReveal) + effY * cursorPush,
          THREE.MathUtils.lerp(tp.z, cp.z, localReveal)
        );
        posAttr.setXYZ(s, tmp.x, tmp.y, tmp.z);
      }
      posAttr.needsUpdate = true;

      // Color shifts from dim messy slate-violet -> luminous cyan/violet as wave passes
      mat.color.set(localReveal > 0.55 ? "#38bdf8" : "#6d28d9");
      mat.opacity = THREE.MathUtils.lerp(0.24, 0.55, localReveal);
    }

    // Morph cluttered wireframe blocks into clean, aligned modern UI layout cards
    for (let i = 0; i < modules.length; i++) {
      const mesh = moduleRefs.current[i];
      if (!mesh) continue;
      const m = modules[i];
      const dist = Math.hypot(m.cleanPos.x, m.cleanPos.y);
      const localReveal = THREE.MathUtils.clamp(globalClarity * 1.3 - dist * 0.12, 0, 1);

      const drift = (1 - localReveal) * 0.08;
      mesh.position.set(
        THREE.MathUtils.lerp(m.messyPos.x, m.cleanPos.x, localReveal) +
          Math.sin(t + i) * drift +
          effX * 0.08,
        THREE.MathUtils.lerp(m.messyPos.y, m.cleanPos.y, localReveal) +
          Math.cos(t + i) * drift +
          effY * 0.06,
        THREE.MathUtils.lerp(m.messyPos.z, m.cleanPos.z, localReveal)
      );
      mesh.rotation.set(
        THREE.MathUtils.lerp(m.messyRot.x, m.cleanRot.x, localReveal),
        THREE.MathUtils.lerp(m.messyRot.y, m.cleanRot.y, localReveal),
        THREE.MathUtils.lerp(m.messyRot.z, m.cleanRot.z, localReveal)
      );
      mesh.scale.set(
        THREE.MathUtils.lerp(m.messyScale.x, m.cleanScale.x, localReveal),
        THREE.MathUtils.lerp(m.messyScale.y, m.cleanScale.y, localReveal),
        1
      );

      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(0.18, 0.42, localReveal);
    }
  });

  return (
    <group>
      {/* Pure dark-mode creative space */}
      <color attach="background" args={["#06040d"]} />
      <pointLight ref={cursorLightRef} intensity={1.8} color="#38bdf8" distance={5} />

      {/* Expanding Energy Ripple Rings Synced with Arm Stretch */}
      <mesh ref={waveRingRef} position={[0, 0.1, -1.35]}>
        <ringGeometry args={[0.92, 0.98, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0} />
      </mesh>
      <mesh ref={waveRing2Ref} position={[0, 0.1, -1.4]}>
        <ringGeometry args={[0.94, 0.98, 64]} />
        <meshBasicMaterial color="#c481ff" transparent opacity={0} />
      </mesh>

      {/* Dynamic Tangled-to-Grid Wireframe Ribbons */}
      {lineObjects.map((obj, idx) => (
        <primitive
          key={idx}
          object={obj}
          ref={(el: THREE.Line | null) => {
            lineRefs.current[idx] = el;
          }}
        />
      ))}

      {/* Cluttered Wireframe Blocks -> Clean Minimal UI Grid Cards */}
      {modules.map((m, idx) => (
        <mesh
          key={`mod-${idx}`}
          ref={(el) => {
            moduleRefs.current[idx] = el;
          }}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color={m.color} wireframe transparent opacity={0.22} />
        </mesh>
      ))}
    </group>
  );
}
