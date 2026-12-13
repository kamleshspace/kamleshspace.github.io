import { type ReactNode, useRef, useState } from "react";

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 8,
  onClick,
  role,
  tabIndex,
  onKeyDown,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const updateTiltFromPoint = (clientX: number, clientY: number, scaleMult = 1) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    setTilt({
      rx: -(ny - 0.5) * maxTilt * 2 * scaleMult,
      ry: (nx - 0.5) * maxTilt * 2 * scaleMult,
      gx: nx * 100,
      gy: ny * 100,
      hovered: true,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const mult = e.pointerType === "mouse" ? 1 : 0.7;
    updateTiltFromPoint(e.clientX, e.clientY, mult);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") {
      updateTiltFromPoint(e.clientX, e.clientY, 0.85);
    }
  };

  const handleLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handleLeave}
      onPointerCancel={handleLeave}
      onMouseLeave={handleLeave}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      style={{ perspective: "1100px" }}
      className="h-full"
    >
      <div
        className={`relative h-full transition-transform duration-200 ease-out will-change-transform ${className}`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${
            tilt.hovered ? "scale3d(1.012, 1.012, 1.012)" : "scale3d(1, 1, 1)"
          }`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Dynamic specular spotlight sheen following pointer */}
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.hovered ? 1 : 0,
            background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(196, 129, 255, 0.16), transparent 65%)`,
          }}
          aria-hidden="true"
        />
        {children}
      </div>
    </div>
  );
}
