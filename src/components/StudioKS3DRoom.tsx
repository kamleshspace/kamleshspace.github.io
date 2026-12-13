import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { OWNER } from "../data/portfolioData";
import { getDevicePerfProfile } from "../utils/deviceTier";

export type StudioFocusId = "photo1" | "photo2" | "plaque" | null;

// Procedural stylized PBR textures tailored to match the 3D character's look
function createMarbleFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(c);

  // Warm beige-cream marble base
  const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, "#d8cfc2");
  grad.addColorStop(0.5, "#cfc3b2");
  grad.addColorStop(1, "#c4b6a4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft natural marble veins
  for (let i = 0; i < 28; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(120, 104, 88, 0.16)" : "rgba(255, 250, 240, 0.25)";
    ctx.lineWidth = 2 + (i % 4);
    ctx.beginPath();
    const y0 = Math.random() * 1024;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(320, y0 + (Math.random() - 0.5) * 260, 700, y0 + (Math.random() - 0.5) * 260, 1024, y0 + (Math.random() - 0.5) * 180);
    ctx.stroke();
  }

  // Dark marble rectangular inlay border matching reference room
  ctx.strokeStyle = "#1f1d24";
  ctx.lineWidth = 26;
  ctx.strokeRect(110, 110, 804, 804);

  // Subtle floor tile joints
  ctx.strokeStyle = "rgba(85, 75, 65, 0.22)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const p = i * 256;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getDevicePerfProfile().anisotropy;
  return tex;
}

function createDarkGoldMarbleSlatsTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(c);

  ctx.fillStyle = "#181a20";
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal gold & cream marble veins
  for (let i = 0; i < 16; i++) {
    ctx.strokeStyle = i % 3 === 0 ? "rgba(234, 179, 8, 0.45)" : "rgba(203, 213, 225, 0.14)";
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    const x0 = (i * 55) % 512;
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 180, 512);
    ctx.stroke();
  }

  // Vertical architectural slat grooves
  for (let x = 0; x < 512; x += 24) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(x, 0, 5, 512);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fillRect(x + 5, 0, 2, 512);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createWoodSlatsTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(c);

  ctx.fillStyle = "#6c3d1e";
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 22) {
    ctx.fillStyle = "#7c4724";
    ctx.fillRect(x + 4, 0, 14, 512);
    ctx.fillStyle = "#2b1609";
    ctx.fillRect(x, 0, 4, 512);
    ctx.fillStyle = "rgba(255, 220, 180, 0.08)";
    ctx.fillRect(x + 4, 0, 2, 512);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioPlaqueTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getDevicePerfProfile().anisotropy;

  const paintText = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, 768, 512);
    ctx.fillStyle = "rgba(20, 12, 6, 0.25)";
    ctx.fillRect(0, 0, 768, 512);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 748, 492);

    ctx.fillStyle = "#eab308";
    ctx.font = "800 54px Space Grotesk, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("STUDIO K.S.", 384, 425);
  };

  paintText();
  const img = new Image();
  img.src = OWNER.logo;
  img.onload = () => {
    if (!ctx) return;
    paintText();
    ctx.drawImage(img, 244, 48, 280, 280);
    tex.needsUpdate = true;
  };

  return tex;
}

function createClockTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(c);

  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hands at 10:10
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(84, 96);
  ctx.moveTo(128, 128);
  ctx.lineTo(182, 92);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNameplateTexture(
  title: string,
  subtitle: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 240;
  const ctx = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getDevicePerfProfile().anisotropy;
  if (!ctx) return tex;

  // Obsidian luxury plaque gradient
  const grad = ctx.createLinearGradient(0, 0, 960, 240);
  grad.addColorStop(0, "#120c22");
  grad.addColorStop(0.5, "#1b1233");
  grad.addColorStop(1, "#0e091b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 240);

  // Double gold hairline border
  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 940, 220);

  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 916, 196);

  // Owner Title ("Kamlesh Kumar")
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 64px Space Grotesk, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 480, 92);

  // Gold accent divider line
  const divGrad = ctx.createLinearGradient(180, 134, 780, 134);
  divGrad.addColorStop(0, "rgba(234,179,8,0)");
  divGrad.addColorStop(0.5, "#eab308");
  divGrad.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = divGrad;
  ctx.fillRect(180, 132, 600, 4);

  // Job Profiles Subtitle
  ctx.fillStyle = "#fde68a";
  ctx.font = "700 32px Space Grotesk, Arial, sans-serif";
  ctx.fillText(subtitle, 480, 178);

  return tex;
}

function FramedWallPortrait({
  id,
  imgUrl,
  position,
  photoWidth,
  photoHeight,
  isSelected,
  onSelect,
  plateTitle,
  plateProfiles,
}: {
  id: "photo1" | "photo2";
  imgUrl: string;
  position: [number, number, number];
  photoWidth: number;
  photoHeight: number;
  isSelected: boolean;
  onSelect: (id: "photo1" | "photo2") => void;
  plateTitle: string;
  plateProfiles: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const flipProgressRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const photoTex = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const t = loader.load(imgUrl);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = getDevicePerfProfile().anisotropy;
    return t;
  }, [imgUrl]);

  const nameplateTex = useMemo(
    () => createNameplateTexture(plateTitle, plateProfiles),
    [plateTitle, plateProfiles]
  );

  useEffect(() => {
    return () => {
      photoTex.dispose();
      nameplateTex.dispose();
    };
  }, [photoTex, nameplateTex]);

  const matPad = 0.09;
  const framePad = 0.06;
  const matW = photoWidth + matPad;
  const matH = photoHeight + matPad;
  const frameW = matW + framePad;
  const frameH = matH + framePad;
  const plateW = Math.max(frameW * 1.06, 0.94);
  const plateH = plateW * 0.25;

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const target = isSelected ? 1 : 0;
    flipProgressRef.current = THREE.MathUtils.lerp(
      flipProgressRef.current,
      target,
      1 - Math.exp(-dt * 4.2)
    );

    const p = flipProgressRef.current;
    // Smoothstep easing for cinematic zoom-forward + 360-degree flip showcase
    const smooth = p * p * (3 - 2 * p);
    groupRef.current.position.set(
      position[0],
      position[1] + smooth * 0.04,
      position[2] + smooth * 0.62
    );
    groupRef.current.rotation.y = smooth * Math.PI * 2;
    groupRef.current.scale.setScalar(1 + smooth * 0.38);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta <= 8) onSelect(id);
      }}
    >
      {/* Outer Ebony-Gold 3D Frame Box */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[frameW, frameH, 0.045]} />
        <meshStandardMaterial
          color="#1f160d"
          roughness={0.35}
          metalness={0.5}
          emissive={hovered || isSelected ? "#f59e0b" : "#000000"}
          emissiveIntensity={isSelected ? 0.16 : hovered ? 0.12 : 0}
        />
      </mesh>
      {/* Decorative Studio Seal Backplate (visible mid-flip!) */}
      <mesh position={[0, 0, -0.024]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[frameW * 0.92, frameH * 0.92]} />
        <meshStandardMaterial color="#120b1d" roughness={0.5} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0, -0.026]} rotation={[0, Math.PI, 0]}>
        <ringGeometry args={[0.14, 0.19, 32]} />
        <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Inner Metallic Gold Bevel Rim */}
      <mesh position={[0, 0, 0.018]}>
        <boxGeometry args={[matW + 0.022, matH + 0.022, 0.018]} />
        <meshStandardMaterial
          color="#eab308"
          metalness={0.85}
          roughness={0.22}
          emissive="#fbbf24"
          emissiveIntensity={hovered || isSelected ? 0.35 : 0.06}
        />
      </mesh>
      {/* Ivory Museum Mat Board */}
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[matW, matH]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.85} />
      </mesh>
      {/* Exact Unmodified Portrait Photo */}
      <mesh position={[0, 0, 0.029]}>
        <planeGeometry args={[photoWidth, photoHeight]} />
        <meshBasicMaterial map={photoTex} />
      </mesh>

      {/* Engraved Brass/Obsidian Nameplate Underneath Frame ("Kamlesh Kumar" + Job Profiles) */}
      <group position={[0, -(frameH / 2 + plateH / 2 + 0.055), 0.02]}>
        <mesh castShadow>
          <boxGeometry args={[plateW, plateH, 0.026]} />
          <meshStandardMaterial
            color="#eab308"
            metalness={0.82}
            roughness={0.24}
            emissive="#f59e0b"
            emissiveIntensity={isSelected ? 0.25 : 0.05}
          />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[plateW * 0.97, plateH * 0.93]} />
          <meshBasicMaterial map={nameplateTex} />
        </mesh>
      </group>

      {/* Subtle Gold Picture Gallery Light Bar Above Frame */}
      <mesh position={[0, frameH / 2 + 0.045, 0.07]}>
        <boxGeometry args={[photoWidth * 0.6, 0.02, 0.04]} />
        <meshStandardMaterial
          color="#eab308"
          emissive="#fef08a"
          emissiveIntensity={isSelected ? 1.35 : hovered ? 1.0 : 0.6}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function InteractiveStudioPlaque({
  position,
  plaqueTex,
  isSelected,
  onSelect,
}: {
  position: [number, number, number];
  plaqueTex: THREE.CanvasTexture;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const flipProgressRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const nameplateTex = useMemo(
    () =>
      createNameplateTexture(
        "Kamlesh Kumar · Studio K.S.",
        "Creative Designer • AI Prompt Associate • Visual Builder"
      ),
    []
  );

  useEffect(() => {
    return () => {
      nameplateTex.dispose();
    };
  }, [nameplateTex]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    flipProgressRef.current = THREE.MathUtils.lerp(
      flipProgressRef.current,
      isSelected ? 1 : 0,
      1 - Math.exp(-dt * 4.2)
    );
    const p = flipProgressRef.current;
    const smooth = p * p * (3 - 2 * p);
    groupRef.current.position.set(position[0], position[1], position[2] + smooth * 0.52);
    groupRef.current.rotation.y = smooth * Math.PI * 2;
    groupRef.current.scale.setScalar(1 + smooth * 0.24);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta <= 8) onSelect();
      }}
    >
      <mesh>
        <planeGeometry args={[1.45, 0.96]} />
        <meshStandardMaterial
          map={plaqueTex}
          transparent
          roughness={0.22}
          metalness={0.35}
          emissive={hovered || isSelected ? "#eab308" : "#000000"}
          emissiveIntensity={isSelected ? 0.22 : hovered ? 0.14 : 0}
        />
      </mesh>
      {isSelected && (
        <mesh position={[0, -0.62, 0.015]}>
          <planeGeometry args={[1.18, 0.28]} />
          <meshBasicMaterial map={nameplateTex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Scratch-built 3D Studio K.S. architectural room matched to Kamlesh's 3D character scale & PBR feel.
 * Floor is anchored at y = -1.16 (exact standing surface for the 2.05u character).
 * Interactive 3D photo frames & Studio K.S. plaque zoom + 360-flip smoothly when touched/clicked.
 */
export function StudioKS3DRoom({
  activeFocus = null,
  onSelectFocus,
}: {
  activeFocus?: StudioFocusId;
  onSelectFocus?: (id: StudioFocusId) => void;
}) {
  const floorTex = useMemo(() => createMarbleFloorTexture(), []);
  const darkMarbleTex = useMemo(() => createDarkGoldMarbleSlatsTexture(), []);
  const woodSlatsTex = useMemo(() => createWoodSlatsTexture(), []);
  const plaqueTex = useMemo(() => createStudioPlaqueTexture(), []);
  const clockTex = useMemo(() => createClockTexture(), []);

  // Floor level matches RiggedStandingCharacter feet (-1.16)
  const FLOOR_Y = -1.16;
  const WALL_H = 3.8;
  const WALL_CENTER_Y = FLOOR_Y + WALL_H / 2;

  return (
    <group>
      {/* Room Lighting Matching Studio Reference */}
      <pointLight position={[0, 2.35, 0.2]} intensity={2.2} color="#fef3c7" distance={9} />
      <pointLight position={[-2.2, 1.0, -0.5]} intensity={1.1} color="#fbbf24" distance={6} />
      <pointLight position={[2.2, 0.3, -0.6]} intensity={1.4} color="#38bdf8" distance={6} />

      {/* 1. REAL 3D MARBLE FLOOR SURFACE (Character stands physically on this surface!) */}
      <mesh position={[0, FLOOR_Y, -0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.4, 6.8]} />
        <meshStandardMaterial map={floorTex} roughness={0.38} metalness={0.08} />
      </mesh>

      {/* 2. CEILING & RECESSED WARM LED COVE LIGHTING */}
      <mesh position={[0, FLOOR_Y + WALL_H, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.4, 6.8]} />
        <meshStandardMaterial color="#e2ddd5" roughness={0.85} />
      </mesh>
      {/* Glowing Ceiling Cove Frame */}
      <mesh position={[0, FLOOR_Y + WALL_H - 0.04, -0.8]}>
        <boxGeometry args={[5.8, 0.04, 0.05]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      {/* Ceiling Track Spotlights */}
      {[-1.8, -0.6, 0.6, 1.8].map((x) => (
        <mesh key={x} position={[x, FLOOR_Y + WALL_H - 0.1, -1.6]} rotation={[0.35, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.055, 0.14, 12]} />
          <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* 3. BACK WALL: CENTER FLUTED WALNUT WOOD + LEFT & RIGHT DARK GOLD-VEIN MARBLE */}
      {/* Left Dark Gold-Vein Marble Panel */}
      <mesh position={[-2.15, WALL_CENTER_Y, -2.55]} receiveShadow>
        <boxGeometry args={[2.5, WALL_H, 0.1]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.45} metalness={0.18} />
      </mesh>
      {/* Two Aligned Interactive 3D Framed Portrait Photos on the Back Black Marble Wall */}
      <FramedWallPortrait
        id="photo1"
        imgUrl="./assets/frame-photo-1.jpg"
        position={[-2.42, FLOOR_Y + 2.02, -2.47]}
        photoWidth={0.82}
        photoHeight={0.56}
        isSelected={activeFocus === "photo1"}
        onSelect={(id) => onSelectFocus?.(activeFocus === id ? null : id)}
        plateTitle="Kamlesh Kumar"
        plateProfiles="Creative Designer • AI Prompt Associate • Brand Identity"
      />
      <FramedWallPortrait
        id="photo2"
        imgUrl="./assets/frame-photo-2.jpg"
        position={[-1.44, FLOOR_Y + 2.02, -2.47]}
        photoWidth={0.62}
        photoHeight={0.82}
        isSelected={activeFocus === "photo2"}
        onSelect={(id) => onSelectFocus?.(activeFocus === id ? null : id)}
        plateTitle="Kamlesh Kumar"
        plateProfiles="UI/UX Concept Mockups • Motion Media • Visual Storyteller"
      />
      {/* Center Fluted Walnut Wood Panel */}
      <mesh position={[0, WALL_CENTER_Y, -2.52]} receiveShadow>
        <boxGeometry args={[1.82, WALL_H, 0.12]} />
        <meshStandardMaterial map={woodSlatsTex} roughness={0.62} metalness={0.05} />
      </mesh>
      {/* Right Dark Gold-Vein Marble Panel */}
      <mesh position={[2.15, WALL_CENTER_Y, -2.55]} receiveShadow>
        <boxGeometry args={[2.5, WALL_H, 0.1]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.45} metalness={0.18} />
      </mesh>

      {/* Wall Clock Above STUDIO K.S. */}
      <mesh position={[0, FLOOR_Y + 2.85, -2.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.05, 28]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.3} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 2.85, -2.39]}>
        <circleGeometry args={[0.21, 28]} />
        <meshBasicMaterial map={clockTex} />
      </mesh>

      {/* Interactive STUDIO K.S. Gold & Glass Wall Plaque */}
      <InteractiveStudioPlaque
        position={[0, FLOOR_Y + 1.82, -2.42]}
        plaqueTex={plaqueTex}
        isSelected={activeFocus === "plaque"}
        onSelect={() => onSelectFocus?.(activeFocus === "plaque" ? null : "plaque")}
      />

      {/* Monstera Plant Beside Center Wall */}
      <group position={[1.05, FLOOR_Y, -2.15]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.14, 0.44, 16]} />
          <meshStandardMaterial color="#b48a64" roughness={0.78} />
        </mesh>
        {[
          [0, 0.56, 0, 0.26],
          [-0.16, 0.48, 0.08, 0.2],
          [0.16, 0.5, 0.06, 0.21],
          [0.05, 0.68, -0.05, 0.18],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <icosahedronGeometry args={[r, 1]} />
            <meshStandardMaterial color="#15803d" roughness={0.72} flatShading />
          </mesh>
        ))}
      </group>

      {/* 4. LEFT SIDE WALL + HEADPHONE SHOWCASE NICHE (NO ALMIRAH!) */}
      <mesh position={[-3.38, WALL_CENTER_Y, -0.4]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[4.4, WALL_H, 0.12]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.5} metalness={0.15} />
      </mesh>
      {/* Left Wooden Illuminated Showcase Niche */}
      <group position={[-3.26, FLOOR_Y + 1.55, -1.25]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.55, 1.85, 0.16]} />
          <meshStandardMaterial color="#5c3317" roughness={0.68} />
        </mesh>
        {/* Warm Backlit Shelf Slots */}
        {[-0.45, 0.1, 0.62].map((y, idx) => (
          <group key={idx} position={[0, y, 0.08]}>
            <mesh>
              <boxGeometry args={[1.3, 0.36, 0.04]} />
              <meshStandardMaterial color="#2a1508" emissive="#f59e0b" emissiveIntensity={0.22} />
            </mesh>
            {/* Stylized Studio Headphone Silhouette */}
            <mesh position={[0, 0.02, 0.05]}>
              <torusGeometry args={[0.11, 0.02, 8, 20, Math.PI]} />
              <meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. RIGHT SIDE WALL + STUDIO DOOR + SHELF + DUAL-MONITOR DESK */}
      <mesh position={[3.38, WALL_CENTER_Y, -0.4]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[4.4, WALL_H, 0.12]} />
        <meshStandardMaterial map={darkMarbleTex} roughness={0.5} metalness={0.15} />
      </mesh>

      {/* Back-Right Wooden Studio Door */}
      <group position={[1.95, FLOOR_Y + 1.2, -2.46]}>
        <mesh>
          <boxGeometry args={[0.92, 2.38, 0.06]} />
          <meshStandardMaterial color="#4a2612" roughness={0.7} />
        </mesh>
        {/* Door Handle */}
        <mesh position={[-0.34, -0.05, 0.04]}>
          <boxGeometry args={[0.1, 0.03, 0.04]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Floating Wooden Shelf Above Right Door (Trophy + Camera + Books) */}
      <group position={[2.1, FLOOR_Y + 2.52, -2.3]}>
        <mesh castShadow>
          <boxGeometry args={[1.55, 0.05, 0.32]} />
          <meshStandardMaterial color="#5c3317" roughness={0.65} />
        </mesh>
        {/* Gold Trophy */}
        <mesh position={[-0.48, 0.14, 0]}>
          <cylinderGeometry args={[0.07, 0.04, 0.22, 12]} />
          <meshStandardMaterial color="#eab308" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Vintage Camera */}
        <mesh position={[-0.12, 0.09, 0]}>
          <boxGeometry args={[0.18, 0.12, 0.1]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Stack of Design Books */}
        <mesh position={[0.35, 0.08, 0]}>
          <boxGeometry args={[0.36, 0.1, 0.22]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.6} />
        </mesh>
      </group>

      {/* Right-Side Executive Walnut Desk + Dual Monitors + Mic */}
      <group position={[2.68, FLOOR_Y, -0.95]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Desk Top */}
        <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.85, 0.07, 0.78]} />
          <meshStandardMaterial color="#5c3317" roughness={0.58} metalness={0.08} />
        </mesh>
        {/* Desk Legs / Drawer Cabinet */}
        <mesh position={[-0.68, 0.42, 0]} castShadow>
          <boxGeometry args={[0.42, 0.82, 0.72]} />
          <meshStandardMaterial color="#3e210e" roughness={0.68} />
        </mesh>
        <mesh position={[0.82, 0.42, 0]} castShadow>
          <boxGeometry args={[0.08, 0.82, 0.72]} />
          <meshStandardMaterial color="#1f1726" metalness={0.6} roughness={0.35} />
        </mesh>

        {/* Dual Glowing Monitors */}
        <mesh position={[-0.25, 1.24, -0.18]} rotation={[0, 0.16, 0]}>
          <boxGeometry args={[0.76, 0.44, 0.035]} />
          <meshStandardMaterial color="#090d1a" emissive="#1d4ed8" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0.48, 1.24, -0.16]} rotation={[0, -0.16, 0]}>
          <boxGeometry args={[0.72, 0.44, 0.035]} />
          <meshStandardMaterial color="#090d1a" emissive="#0284c7" emissiveIntensity={0.55} />
        </mesh>

        {/* RGB Mechanical Keyboard + Mousepad */}
        <mesh position={[0.05, 0.88, 0.14]}>
          <boxGeometry args={[0.82, 0.015, 0.34]} />
          <meshStandardMaterial color="#1e1b2e" roughness={0.8} />
        </mesh>
        <mesh position={[0.02, 0.9, 0.13]}>
          <boxGeometry args={[0.42, 0.025, 0.15]} />
          <meshStandardMaterial color="#0f172a" emissive="#c481ff" emissiveIntensity={0.4} />
        </mesh>

        {/* Studio Condenser Microphone */}
        <mesh position={[-0.55, 1.12, 0.05]}>
          <cylinderGeometry args={[0.04, 0.04, 0.14, 12]} />
          <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
