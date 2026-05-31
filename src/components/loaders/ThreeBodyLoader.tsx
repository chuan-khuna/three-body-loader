import { useEffect, useRef, useState } from "react";

import {
  ThreeBodySimulation,
  centerOfMass,
  type Triple,
  type Vec2,
} from "@/lib/three-body";
import { threeBodyOrbits, type ThreeBodyOrbit } from "@/data/three-body-orbits";

export interface ThreeBodyLoaderProps {
  /** Orbit id from `@/data/three-body-orbits`. Defaults to the first orbit. */
  orbitId?: string;
  /** Canvas size in CSS pixels. */
  size?: number;
  /** Initial simulation time advanced per real second. Higher = faster motion. */
  speed?: number;
  /** Render an interactive speed slider below the canvas. */
  showSpeedSlider?: boolean;
  /** Bounds for the speed slider. */
  minSpeed?: number;
  maxSpeed?: number;
  /** World-space half-width mapped to the canvas. Smaller = more zoomed in. */
  viewExtent?: number;
  /** Number of trail points kept per body. */
  trailLength?: number;
  /** Per-body colors. */
  colors?: Triple<string>;
}

const DEFAULT_COLORS: Triple<string> = ["#ff5d73", "#5dd9ff", "#ffd35d"];

function resolveOrbit(orbitId?: string): ThreeBodyOrbit {
  if (orbitId) {
    const match = threeBodyOrbits.find((o) => o.id === orbitId);
    if (match) return match;
  }
  return threeBodyOrbits[0];
}

export default function ThreeBodyLoader({
  orbitId,
  size = 320,
  speed = 1,
  showSpeedSlider = false,
  minSpeed = 0,
  maxSpeed = 10,
  viewExtent = 2.6,
  trailLength = 220,
  colors = DEFAULT_COLORS,
}: ThreeBodyLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Speed lives in a ref so the animation loop reads the latest value without
  // the effect re-running (which would reset the orbit). State mirrors it for UI.
  const [speedState, setSpeedState] = useState(speed);
  const speedRef = useRef(speed);
  const setSpeed = (value: number) => {
    speedRef.current = value;
    setSpeedState(value);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const orbit = resolveOrbit(orbitId);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const sim = new ThreeBodySimulation(
      {
        positions: orbit.initialPositions,
        velocities: orbit.initialVelocities,
      },
      { masses: orbit.masses },
    );

    const trails: Array<Array<[number, number]>> = [[], [], []];

    // World → screen: center on the (fixed) center of mass and scale by extent.
    const com = centerOfMass(orbit.initialPositions, orbit.masses);
    const half = size / 2;
    const worldToScreen = (p: Vec2): [number, number] => [
      half + ((p[0] - com[0]) / viewExtent) * half,
      half - ((p[1] - com[1]) / viewExtent) * half,
    ];

    let raf = 0;
    let prev = 0;
    let stopped = false;

    const frame = (now: number) => {
      if (stopped) return;
      if (prev === 0) prev = now;
      const dtReal = Math.min((now - prev) / 1000, 1 / 30); // clamp big gaps
      prev = now;

      const state = sim.advance(dtReal * speedRef.current);

      for (let i = 0; i < 3; i++) {
        trails[i].push(worldToScreen(state.positions[i]));
        if (trails[i].length > trailLength) trails[i].shift();
      }

      ctx.clearRect(0, 0, size, size);

      for (let i = 0; i < 3; i++) {
        const trail = trails[i];
        if (trail.length > 1) {
          for (let k = 1; k < trail.length; k++) {
            ctx.beginPath();
            ctx.moveTo(trail[k - 1][0], trail[k - 1][1]);
            ctx.lineTo(trail[k][0], trail[k][1]);
            ctx.strokeStyle = colors[i];
            ctx.globalAlpha = (k / trail.length) * 0.7;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }

        const head = trail[trail.length - 1];
        if (head) {
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(head[0], head[1], 4, 0, Math.PI * 2);
          ctx.fillStyle = colors[i];
          ctx.shadowColor = colors[i];
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
    // `speed` is intentionally excluded — it is read via `speedRef` so changing
    // it does not restart the simulation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orbitId, size, viewExtent, trailLength, colors]);

  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 12, width: size }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        aria-label="Three-body orbit animation"
        role="img"
      />
      {showSpeedSlider && (
        <label className="flex items-center gap-3 text-xs text-neutral-400">
          <span className="shrink-0">Speed</span>
          <input
            type="range"
            min={minSpeed}
            max={maxSpeed}
            step={0.1}
            value={speedState}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full accent-neutral-100"
            aria-label="Animation speed"
          />
          <span className="w-8 shrink-0 text-right font-mono tabular-nums text-neutral-300">
            {speedState.toFixed(1)}×
          </span>
        </label>
      )}
    </div>
  );
}
