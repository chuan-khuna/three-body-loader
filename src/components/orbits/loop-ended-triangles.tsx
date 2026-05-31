import ThreeBodyAnimator, {
  type OrbitConfig,
  type ThreeBodyAnimatorProps,
} from "@/components/ui/three-body-animator";

const ORBIT: OrbitConfig = {
  initialPositions: [
    [0.6661637520772179, -0.081921852656887],
    [-0.025192663684493022, 0.45444857588251897],
    [-0.10301329374224, -0.765806200083609],
  ],
  initialVelocities: [
    [0.84120297540307, 0.029746212757039],
    [0.142642469612081, -0.492315648524683],
    [-0.98384544501151, 0.462569435774018],
  ],
  masses: [1, 1, 1],
};

export type LoopEndedTrianglesProps = Omit<ThreeBodyAnimatorProps, "orbit">;

export default function LoopEndedTriangles(props: LoopEndedTrianglesProps) {
  return <ThreeBodyAnimator orbit={ORBIT} {...props} />;
}
