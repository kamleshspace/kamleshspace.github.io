import { useEffect, useState } from "react";
import { OWNER } from "../data/portfolioData";

interface PreloaderProps {
  ready: boolean;
  progress: number;
}

export function Preloader({ ready, progress }: PreloaderProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setHidden(true), 550);
    return () => window.clearTimeout(t);
  }, [ready]);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#07050f] transition-all duration-700 ${
        ready ? "opacity-0 pointer-events-none scale-105" : "opacity-100"
      }`}
    >
      <div className="relative flex flex-col items-center gap-6 px-6 text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span
            className="absolute inset-0 rounded-full bg-amber-400/20 blur-xl"
            aria-hidden="true"
          />
          <img
            src={OWNER.logo}
            alt={`${OWNER.brandName} Logo`}
            className="relative z-10 h-20 w-20 object-contain drop-shadow-[0_6px_22px_rgba(245,158,11,0.45)]"
          />
        </div>

        <div className="space-y-1">
          <p className="font-grotesk text-xs uppercase tracking-[0.35em] text-amber-300/85">
            {OWNER.brandName}
          </p>
          <h2 className="font-display text-xl font-bold tracking-wide text-white">
            {OWNER.name.toUpperCase()}
          </h2>
        </div>

        <div className="w-60 overflow-hidden rounded-full bg-white/10 p-[2px]">
          <div
            className="h-1.5 rounded-full bg-gradient-to-r from-amber-400 via-purple-400 to-cyan-400 transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(10, progress))}%` }}
          />
        </div>
        <span className="font-grotesk text-xs font-medium text-slate-400">
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
}
