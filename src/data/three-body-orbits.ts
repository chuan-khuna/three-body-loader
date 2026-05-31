/**
 * Periodic solutions of the planar three-body problem, used as the physical
 * basis for loader animations. Each orbit defines the initial state (positions,
 * velocities, masses) needed to integrate the bodies' motion, plus metadata
 * describing where the solution comes from.
 */

import type { Triple, Vec2 } from "@/lib/three-body";

export type { Triple, Vec2 };

export interface ThreeBodyOrbit {
  /** Stable identifier / slug, e.g. `"BrouckeA12"`. */
  id: string;
  /** Human-readable name. */
  name: string;
  /** Family this orbit belongs to, e.g. `"Šuvakov - Broucke"`. */
  sequence: string;
  /** Initial position of each body. */
  initialPositions: Triple<Vec2>;
  /** Initial velocity of each body. */
  initialVelocities: Triple<Vec2>;
  /** Mass of each body (typically equal). */
  masses: Triple<number>;
  /** Free group element encoding the topology of the orbit. */
  freeGroupElement: string;
  /** Period of the orbit in normalized time units. */
  period: number;
  /** Total mechanical energy of the system. */
  energy?: number;
  /** Year the solution was first discovered. */
  discovered: number;
  /** Citation for the source of the solution. */
  reference: string;
}

export const threeBodyOrbits: ThreeBodyOrbit[] = [
  {
    id: "BrouckeA12",
    name: "Broucke A 12",
    sequence: "Šuvakov - Broucke",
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
    freeGroupElement: "AbAbAbAbA",
    period: 42.823219,
    energy: -0.592101,
    discovered: 1975,
    reference:
      "R. Broucke, D. Boggs, On relative periodic solutions of the planar general three-body problem, Celest. Mech. 12, 439 (1975).",
  },
  {
    id: "LiLiaoIb1",
    name: "Li–Liao I.B.1 (m=0.5)",
    sequence: "Li & Liao Unequal Mass",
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
    freeGroupElement: "BaBAbA",
    period: 8.5581422789,
    discovered: 2018,
    reference:
      "X. Li, Y. Jing, S. Liao, The 1223 new periodic orbits of planar three-body problem with unequal mass and zero angular momentum, Publications of the Astronomical Society of Japan, (2018). arXiv:1709.04775",
  },
  {
    id: "LoopEndedTriangles",
    name: "Loop-ended triangles",
    sequence: "Šuvakov - Sheen",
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
    freeGroupElement: "AbAbA",
    period: 3.820761325134286,
    discovered: 2016,
    reference: "Matthew Sheen, Solutions by Matthew Sheen.",
  },
];

export default threeBodyOrbits;
