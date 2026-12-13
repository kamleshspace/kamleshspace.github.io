export type DeviceTier = "lite" | "balanced" | "high";

export interface DevicePerfProfile {
  tier: DeviceTier;
  isTouch: boolean;
  isLowNet: boolean;
  dpr: [number, number] | number;
  enableShadows: boolean;
  envRes: number;
  sparkleFactor: number;
}

let cachedProfile: DevicePerfProfile | null = null;

export function getDevicePerfProfile(): DevicePerfProfile {
  if (cachedProfile) return cachedProfile;
  if (typeof window === "undefined") {
    return {
      tier: "high",
      isTouch: false,
      isLowNet: false,
      dpr: [1, 1.5],
      enableShadows: true,
      envRes: 256,
      sparkleFactor: 1,
    };
  }

  const isTouch =
    window.matchMedia?.("(pointer: coarse)")?.matches ||
    window.matchMedia?.("(hover: none)")?.matches ||
    window.innerWidth < 900;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; saveData?: boolean };
  };

  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || (isTouch ? 4 : 8);
  const netType = nav.connection?.effectiveType || "";
  const saveData = Boolean(nav.connection?.saveData);
  const isLowNet = saveData || netType === "slow-2g" || netType === "2g" || netType === "3g";

  let tier: DeviceTier = "high";
  if (isLowNet || mem <= 3 || (isTouch && cores <= 4)) {
    tier = "lite";
  } else if (isTouch || cores <= 4 || mem <= 4) {
    tier = "balanced";
  }

  // Apply adaptive GPU scroll class cleanly on root HTML so heavy CSS blurs auto-scale down on mobile/older GPUs
  const root = document.documentElement;
  root.classList.remove("perf-lite", "perf-balanced");
  if (tier === "lite") root.classList.add("perf-lite");
  else if (tier === "balanced") root.classList.add("perf-balanced");

  cachedProfile =
    tier === "lite"
      ? {
          tier,
          isTouch,
          isLowNet,
          dpr: 1,
          enableShadows: false,
          envRes: 64,
          sparkleFactor: 0.3,
        }
      : tier === "balanced"
      ? {
          tier,
          isTouch,
          isLowNet,
          dpr: [1, 1.25],
          enableShadows: false,
          envRes: 128,
          sparkleFactor: 0.55,
        }
      : {
          tier,
          isTouch,
          isLowNet,
          dpr: [1, 1.5],
          enableShadows: true,
          envRes: 256,
          sparkleFactor: 1,
        };

  return cachedProfile;
}
