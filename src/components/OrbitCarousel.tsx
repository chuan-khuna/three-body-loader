import { useState } from "react";

import brouckeA12Raw from "@/components/orbits/broucke-a12.tsx?raw";
import liLiaoIb1Raw from "@/components/orbits/li-liao-ib1.tsx?raw";
import loopEndedTrianglesRaw from "@/components/orbits/loop-ended-triangles.tsx?raw";
import animatorRaw from "@/components/ui/three-body-animator.tsx?raw";
import libRaw from "@/lib/three-body.ts?raw";
import ThreeBodyAnimator from "@/components/ui/three-body-animator";
import type { Triple } from "@/lib/three-body";
import type { ThreeBodyOrbit } from "@/data/three-body-orbits";

const ORBIT_SNIPPETS: Record<string, string> = {
  BrouckeA12: brouckeA12Raw,
  LiLiaoIb1: liLiaoIb1Raw,
  LoopEndedTriangles: loopEndedTrianglesRaw,
};

const DEFAULT_COLORS: Triple<string> = ["#ff5d73", "#5dd9ff", "#ffd35d"];

function wrap(i: number, n: number) {
  return ((i % n) + n) % n;
}

function toKebab(s: string) {
  return s.replace(/([A-Z])/g, (m, _l, offset: number) =>
    offset === 0 ? m.toLowerCase() : `-${m.toLowerCase()}`,
  );
}

function orbitConfig(o: ThreeBodyOrbit) {
  return {
    initialPositions: o.initialPositions,
    initialVelocities: o.initialVelocities,
    masses: o.masses,
  };
}

interface CodeBlockProps {
  path: string;
  code: string;
  copyKey: string;
  copied: string | null;
  onCopy: (key: string, code: string) => void;
  truncated?: boolean;
}

function CodeBlock({ path, code, copyKey, copied, onCopy, truncated = false }: CodeBlockProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-mono text-xs text-neutral-500">{path}</span>
        <button
          onClick={() => onCopy(copyKey, code)}
          className="text-xs text-neutral-500 transition-colors hover:text-neutral-100"
          aria-label={`Copy ${path}`}
        >
          {copied === copyKey ? "✓ copied" : "⎘ copy"}
        </button>
      </div>
      <div className="relative">
        <pre
          className="overflow-x-auto rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-xs leading-relaxed text-neutral-400"
          style={truncated ? { maxHeight: "11.5rem", overflow: "hidden" } : undefined}
        >
          <code>{code}</code>
        </pre>
        {truncated && (
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-16 rounded-b-lg"
            style={{ background: "linear-gradient(to bottom, transparent, oklch(14.5% 0 0))" }}
          />
        )}
      </div>
    </div>
  );
}

interface OrbitCarouselProps {
  orbits: ThreeBodyOrbit[];
  registryUrl: string;
  title: string;
  description: string;
}

export default function OrbitCarousel({
  orbits,
  registryUrl,
  title,
  description,
}: OrbitCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [speed, setSpeed] = useState(4);
  const [trailLength, setTrailLength] = useState(220);
  const [viewExtent, setViewExtent] = useState(2.6);
  const [colors, setColors] = useState<Triple<string>>([...DEFAULT_COLORS] as Triple<string>);
  const [copied, setCopied] = useState(false);
  const [snippetCopied, setSnippetCopied] = useState<string | null>(null);

  const n = orbits.length;
  const prevIdx = wrap(current - 1, n);
  const nextIdx = wrap(current + 1, n);
  const active = orbits[current];

  const command = `bunx shadcn@latest add ${registryUrl.replace("{name}", toKebab(active.id))}`;

  async function copy() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function copySnippet(key: string, code: string) {
    await navigator.clipboard.writeText(code);
    setSnippetCopied(key);
    setTimeout(() => setSnippetCopied(null), 2000);
  }

  function setColor(i: 0 | 1 | 2, value: string) {
    setColors((prev) => {
      const next = [...prev] as Triple<string>;
      next[i] = value;
      return next;
    });
  }

  const orbitKebab = toKebab(active.id);

  const propsSnippet =
    `<${active.id}\n` +
    `  speed={${speed.toFixed(1)}}\n` +
    `  trailLength={${trailLength}}\n` +
    `  viewExtent={${viewExtent.toFixed(1)}}\n` +
    `  colors={${JSON.stringify([...colors])}}\n` +
    `/>`;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/50">
      {/* Fixed title */}
      <div className="border-b border-neutral-800 px-6 py-5">
        <h1 className="text-lg font-semibold tracking-tight text-neutral-100">
          {title}
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500">{description}</p>
      </div>

      {/* Carousel */}
      <div className="flex items-center justify-center gap-4 bg-neutral-950 px-6 py-8 sm:gap-8">
        {/* Prev */}
        <button
          className="flex flex-col items-center gap-3 opacity-30 transition-opacity hover:opacity-60 focus-visible:outline-none"
          onClick={() => setCurrent(prevIdx)}
          aria-label={`Previous orbit: ${orbits[prevIdx].name}`}
        >
          <ThreeBodyAnimator
            orbit={orbitConfig(orbits[prevIdx])}
            size={140}
            speed={speed}
            viewExtent={viewExtent}
            trailLength={trailLength}
            colors={colors}
          />
          <span className="text-xs text-neutral-400">{orbits[prevIdx].name}</span>
        </button>

        {/* Current */}
        <div className="flex flex-col items-center gap-3">
          <ThreeBodyAnimator
            orbit={orbitConfig(active)}
            size={260}
            speed={speed}
            viewExtent={viewExtent}
            trailLength={trailLength}
            colors={colors}
          />
          <div className="text-center">
            <p className="text-sm font-medium text-neutral-100">{active.name}</p>
            <p className="text-xs text-neutral-500">
              {active.sequence} · {active.discovered}
            </p>
          </div>
        </div>

        {/* Next */}
        <button
          className="flex flex-col items-center gap-3 opacity-30 transition-opacity hover:opacity-60 focus-visible:outline-none"
          onClick={() => setCurrent(nextIdx)}
          aria-label={`Next orbit: ${orbits[nextIdx].name}`}
        >
          <ThreeBodyAnimator
            orbit={orbitConfig(orbits[nextIdx])}
            size={140}
            speed={speed}
            viewExtent={viewExtent}
            trailLength={trailLength}
            colors={colors}
          />
          <span className="text-xs text-neutral-400">{orbits[nextIdx].name}</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 border-t border-neutral-800/50 px-6 py-5">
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

        <label className="flex items-center gap-3 text-xs text-neutral-400">
          <span className="w-10 shrink-0">Zoom</span>
          <input
            type="range"
            min={0.5}
            max={6}
            step={0.1}
            value={viewExtent}
            onChange={(e) => setViewExtent(Number(e.target.value))}
            className="w-full accent-neutral-100"
            aria-label="View extent (zoom)"
          />
          <span className="w-8 shrink-0 text-right font-mono tabular-nums text-neutral-300">
            {viewExtent.toFixed(1)}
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

      {/* Install command */}
      <div className="border-t border-neutral-800/50 px-6 py-4">
        <div className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2.5 text-xs font-mono text-neutral-300">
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

      {/* Props / config */}
      <div className="flex flex-col gap-3 border-t border-neutral-800/50 px-6 py-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-neutral-500">Current props</p>
          <button
            onClick={() => copySnippet("props", propsSnippet)}
            className="text-xs text-neutral-500 transition-colors hover:text-neutral-100"
            aria-label="Copy current props"
          >
            {snippetCopied === "props" ? "✓ copied" : "⎘ copy"}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-neutral-800 bg-neutral-950 p-3 text-xs leading-relaxed text-neutral-400">
          <code>{propsSnippet}</code>
        </pre>
      </div>

      {/* Source files */}
      <div className="flex flex-col gap-5 border-t border-neutral-800/50 px-6 py-5">
        <p className="text-xs font-medium text-neutral-500">Source files</p>
        <CodeBlock
          path={`components/orbits/${orbitKebab}.tsx`}
          code={ORBIT_SNIPPETS[active.id] ?? ""}
          copyKey="orbit"
          copied={snippetCopied}
          onCopy={copySnippet}
          truncated
        />
        <CodeBlock
          path="components/ui/three-body-animator.tsx"
          code={animatorRaw}
          copyKey="animator"
          copied={snippetCopied}
          onCopy={copySnippet}
          truncated
        />
        <CodeBlock
          path="lib/three-body.ts"
          code={libRaw}
          copyKey="lib"
          copied={snippetCopied}
          onCopy={copySnippet}
          truncated
        />
      </div>
    </div>
  );
}
