import { useState } from "react";

import ThreeBodyAnimator from "@/components/ui/three-body-animator";
import type { Triple } from "@/lib/three-body";
import type { ThreeBodyOrbit } from "@/data/three-body-orbits";

const DEFAULT_COLORS: Triple<string> = ["#ff5d73", "#5dd9ff", "#ffd35d"];
const CARD_SIZE = 280;

function toKebab(s: string) {
  return s.replace(/([A-Z])/g, (m, _letter, offset: number) =>
    offset === 0 ? m.toLowerCase() : `-${m.toLowerCase()}`,
  );
}

interface OrbitCardProps {
  orbit: ThreeBodyOrbit;
  registryUrl: string;
}

export default function OrbitCard({ orbit, registryUrl }: OrbitCardProps) {
  const [speed, setSpeed] = useState(4);
  const [trailLength, setTrailLength] = useState(220);
  const [colors, setColors] = useState<Triple<string>>([...DEFAULT_COLORS] as Triple<string>);
  const [copied, setCopied] = useState(false);

  const registryId = toKebab(orbit.id);
  const command = `bunx shadcn@latest add ${registryUrl.replace("{name}", registryId)}`;

  async function copy() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function setColor(i: 0 | 1 | 2, value: string) {
    setColors((prev) => {
      const next = [...prev] as Triple<string>;
      next[i] = value;
      return next;
    });
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
      <div className="flex justify-center bg-neutral-950 p-6">
        <ThreeBodyAnimator
          orbit={{
            initialPositions: orbit.initialPositions,
            initialVelocities: orbit.initialVelocities,
            masses: orbit.masses,
          }}
          size={CARD_SIZE}
          speed={speed}
          trailLength={trailLength}
          colors={colors}
        />
      </div>

      <div className="px-5 pb-2 pt-4">
        <p className="font-medium text-neutral-100">{orbit.name}</p>
        <p className="mt-0.5 text-xs text-neutral-500">
          {orbit.sequence} · {orbit.discovered}
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-neutral-800/50 px-5 py-4">
        <label className="flex items-center gap-3 text-xs text-neutral-400">
          <span className="w-10 shrink-0">Speed</span>
          <input
            type="range"
            min={0}
            max={10}
            step={0.1}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full accent-neutral-100"
            aria-label="Animation speed"
          />
          <span className="w-8 shrink-0 text-right font-mono tabular-nums text-neutral-300">
            {speed.toFixed(1)}×
          </span>
        </label>

        <label className="flex items-center gap-3 text-xs text-neutral-400">
          <span className="w-10 shrink-0">Trail</span>
          <input
            type="range"
            min={20}
            max={500}
            step={10}
            value={trailLength}
            onChange={(e) => setTrailLength(Number(e.target.value))}
            className="w-full accent-neutral-100"
            aria-label="Trail length"
          />
          <span className="w-8 shrink-0 text-right font-mono tabular-nums text-neutral-300">
            {trailLength}
          </span>
        </label>

        <div className="flex items-center gap-3 text-xs text-neutral-400">
          <span className="w-10 shrink-0">Colors</span>
          <div className="flex gap-2">
            {([0, 1, 2] as const).map((i) => (
              <label key={i} className="relative block h-6 w-6 cursor-pointer">
                <span
                  className="block h-6 w-6 rounded-full border-2 border-neutral-700"
                  style={{ background: colors[i] }}
                />
                <input
                  type="color"
                  value={colors[i]}
                  onChange={(e) => setColor(i, e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  aria-label={`Body ${i + 1} color`}
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-800/50 px-5 py-4">
        <div className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs font-mono text-neutral-300">
          <span className="select-none text-neutral-600">$</span>
          <span className="flex-1 truncate">{command}</span>
          <button
            onClick={copy}
            className="shrink-0 text-neutral-500 transition-colors hover:text-neutral-100"
            aria-label="Copy install command"
          >
            {copied ? "✓" : "⎘"}
          </button>
        </div>
      </div>
    </div>
  );
}
