import ThreeBodyAnimator, {
  type OrbitConfig,
  type ThreeBodyAnimatorProps,
} from "@/components/ui/three-body-animator";

const ORBIT: OrbitConfig = {
  initialPositions: [
    [-1, 0],
    [1, 0],
    [0, 0],
  ],
  initialVelocities: [
    [0.2374365149, 0.2536896353],
    [0.2374365149, 0.2536896353],
    [-0.9497460596, -1.0147585412],
  ],
  masses: [1, 1, 0.5],
};

export type LiLiaoIb1Props = Omit<ThreeBodyAnimatorProps, "orbit">;

export default function LiLiaoIb1(props: LiLiaoIb1Props) {
  return <ThreeBodyAnimator orbit={ORBIT} {...props} />;
}
