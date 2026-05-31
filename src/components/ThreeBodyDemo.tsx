import { useState } from "react";

import ThreeBodyAnimator, {
  type OrbitConfig,
} from "@/components/ui/three-body-animator";
import SpeedSlider from "@/components/SpeedSlider";

/**
 * Showcase wrapper — composes the core animator with a speed slider in a single
 * React island. The slider owns `speed` state here and passes it into the
 * animator as data, keeping the published core (ThreeBodyAnimator) demo-free.
 */
export interface ThreeBodyDemoProps {
  /** Orbit to animate. */
  orbit: OrbitConfig;
  /** Canvas size in CSS pixels. */
  size?: number;
  /** Starting speed before the user touches the slider. */
  initialSpeed?: number;
  /** Bounds for the speed slider. */
  minSpeed?: number;
  maxSpeed?: number;
}

export default function ThreeBodyDemo({
  orbit,
  size = 320,
  initialSpeed = 1,
  minSpeed = 0,
  maxSpeed = 10,
}: ThreeBodyDemoProps) {
  const [speed, setSpeed] = useState(initialSpeed);

  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 12, width: size }}
    >
      <ThreeBodyAnimator orbit={orbit} size={size} speed={speed} />
      <SpeedSlider
        value={speed}
        onChange={setSpeed}
        min={minSpeed}
        max={maxSpeed}
      />
    </div>
  );
}
