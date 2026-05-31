import ThreeBodyAnimator, {
  type OrbitConfig,
  type ThreeBodyAnimatorProps,
} from "@/components/ui/three-body-animator";

/**
 * Broucke A 12 — a Šuvakov–Broucke periodic three-body orbit (AbAbAbAbA, 1975).
 * Initial conditions are inlined so this wrapper is self-contained; it renders
 * the generic core animator. Installing it pulls in `three-body-core`.
 */
const ORBIT: OrbitConfig = {
  initialPositions: [
    [-0.337076702, 0],
    [2.1164029743, 0],
    [-1.7793262723, 0],
  ],
  initialVelocities: [
    [0, 0.9174260238],
    [0, -0.0922665014],
    [0, -0.8251595224],
  ],
  masses: [1, 1, 1],
};

export type BrouckeA12Props = Omit<ThreeBodyAnimatorProps, "orbit">;

export default function BrouckeA12(props: BrouckeA12Props) {
  return <ThreeBodyAnimator orbit={ORBIT} {...props} />;
}
