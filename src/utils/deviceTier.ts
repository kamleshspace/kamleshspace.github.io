export type DeviceTier = "lite" | "balanced" | "flagship" | "ultra";

export interface DevicePerfProfile {
  tier: DeviceTier;
  isTouch: boolean;
  isLowNet: boolean;
  nativeDpr: number;
  dpr: [number, number] | number;
  anisotropy: number;
  enableShadows: boolean;
  envRes: number;
  sparkleFactor: number;
}

let cachedProfile: DevicePerfProfile | null = null;

function probeGpuStrength(): "strong" | "weak" | "unknown" {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return "weak";

    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "")
      : "";

    const loseExt = gl.getExtension("WEBGL_lose_context");
    loseExt?.loseContext();

    if (/swiftshader|llvmpipe|softpipe|mali-g5[0-2]|adreno\s*[345]\d\d/i.test(renderer)) {
      return "weak";
    }
    if (
      /adreno\s*(7|8)\d\d|apple gpu|m[1-5]|nvidia|rtx|gtx|radeon rx|arc|immortalis/i.test(
        renderer
      ) ||
      maxTex >= 16384
    ) {
      return "strong";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function getDevicePerfProfile(): DevicePerfProfile {
  if (cachedProfile) return cachedProfile;
  if (typeof window === "undefined") {
    return {
      tier: "ultra",
      isTouch: false,
      isLowNet: false,
      nativeDpr: 2,
      dpr: [1.25, 2],
      anisotropy: 8,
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

  const nativeDpr = Math.max(1, window.devicePixelRatio || 1);
  const physicalMax = Math.max(
    (window.screen?.width || window.innerWidth) * nativeDpr,
    (window.screen?.height || window.innerHeight) * nativeDpr
  );

  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || (isTouch ? 4 : 8);
  const netType = nav.connection?.effectiveType || "";
  const saveData = Boolean(nav.connection?.saveData);
  const isLowNet = saveData || netType === "slow-2g" || netType === "2g" || netType === "3g";
  const gpu = probeGpuStrength();

  let tier: DeviceTier = "balanced";

  if (isLowNet || mem <= 3 || gpu === "weak" || (isTouch && cores <= 4 && nativeDpr < 2)) {
    tier = "lite";
  } else if (isTouch) {
    // Flagship QHD+/Retina phones & pro tablets (e.g., Galaxy S24 Ultra, iPhone Pro, iPad Pro)
    const isFlagshipMobile =
      (nativeDpr >= 2.2 || physicalMax >= 2400) &&
      (cores >= 6 || mem >= 6 || gpu === "strong");
    tier = isFlagshipMobile ? "flagship" : "balanced";
  } else {
    // Desktop, Workstation, 4K & 8K screens
    const isUltraDesktop =
      cores >= 6 || mem >= 8 || physicalMax >= 2560 || gpu === "strong";
    tier = isUltraDesktop ? "ultra" : "balanced";
  }

  // Apply adaptive CSS GPU class cleanly on root HTML
  const root = document.documentElement;
  root.classList.remove("perf-lite", "perf-balanced");
  if (tier === "lite") root.classList.add("perf-lite");
  else if (tier === "balanced" || tier === "flagship") root.classList.add("perf-balanced");

  const isHighResDesktop = physicalMax >= 3600;

  cachedProfile =
    tier === "lite"
      ? {
          tier,
          isTouch,
          isLowNet,
          nativeDpr,
          dpr: 1,
          anisotropy: 2,
          enableShadows: false,
          envRes: 64,
          sparkleFactor: 0.3,
        }
      : tier === "balanced"
      ? {
          tier,
          isTouch,
          isLowNet,
          nativeDpr,
          dpr: [1, Math.min(nativeDpr, 1.5)],
          anisotropy: 4,
          enableShadows: false,
          envRes: 128,
          sparkleFactor: 0.6,
        }
      : tier === "flagship"
      ? {
          tier,
          isTouch,
          isLowNet,
          nativeDpr,
          dpr: [1.5, Math.min(nativeDpr, physicalMax >= 3000 ? 3 : 2.5)],
          anisotropy: 8,
          enableShadows: false,
          envRes: 256,
          sparkleFactor: 0.9,
        }
      : {
          tier,
          isTouch,
          isLowNet,
          nativeDpr,
          dpr: [1.25, Math.min(Math.max(nativeDpr, isHighResDesktop ? 2.5 : 1.75), physicalMax >= 3600 ? 3 : 2.5)],
          anisotropy: isHighResDesktop ? 16 : 8,
          enableShadows: true,
          envRes: isHighResDesktop ? 384 : 256,
          sparkleFactor: isHighResDesktop ? 1.15 : 1,
        };

  return cachedProfile;
}
