import { useEffect, useRef } from "react";

import {
  ThreeBodySimulation,
  centerOfMass,
  type Triple,
  type Vec2,
} from "@/lib/three-body";

/** Initial conditions for a planar three-body orbit, supplied by value. */
export interface OrbitConfig {
  /** Initial position of each body. */
  initialPositions: Triple<Vec2>;
  /** Initial velocity of each body. */
  initialVelocities: Triple<Vec2>;
  /** Mass of each body (typically equal). */
  masses: Triple<number>;
}

export interface ThreeBodyAnimatorProps {
  /** Orbit to integrate: initial positions, velocities, and masses. */
  orbit: OrbitConfig;
  /** Canvas size in CSS pixels. */
  size?: number;
  /**
   * Simulation time advanced per real second. Higher = faster motion. Updating
   * this prop changes the speed live without restarting the orbit.
   */
  speed?: number;
  /** World-space half-width mapped to the canvas. Smaller = more zoomed in. */
  viewExtent?: number;
  /** Number of trail points kept per body. */
  trailLength?: number;
  /** Per-body colors. */
  colors?: Triple<string>;
}

const DEFAULT_COLORS: Triple<string> = ["#ff5d73", "#5dd9ff", "#ffd35d"];

export default function ThreeBodyAnimator({
  orbit,
  size = 320,
  speed = 1,
  viewExtent = 2.6,
  trailLength = 220,
  colors = DEFAULT_COLORS,
}: ThreeBodyAnimatorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Speed is read through a ref so the animation loop always sees the latest
  // value without the render effect re-running (which would reset the orbit).
  const speedRef = useRef(speed);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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

      const state = sim.advance(dtReal * speedRef.current, 0.002);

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
  }, [orbit, size, viewExtent, trailLength, colors]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      aria-label="Three-body orbit animation"
      role="img"
    />
  );
}
