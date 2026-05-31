/**
 * Periodic solutions of the planar three-body problem, used as the physical
 * basis for loader animations. Each orbit defines the initial state (positions,
 * velocities, masses) needed to integrate the bodies' motion, plus metadata
 * describing where the solution comes from.
 */

/** A 2D vector `[x, y]`. */
export type Vec2 = readonly [x: number, y: number];

/** A value that applies to each of the three bodies, in order. */
export type Triple<T> = readonly [T, T, T];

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
  energy: number;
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
];

export default threeBodyOrbits;
