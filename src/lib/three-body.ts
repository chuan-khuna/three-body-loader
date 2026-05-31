/**
 * Numerical integrator for the planar gravitational three-body problem.
 *
 * Uses normalized units where the gravitational constant G = 1, matching the
 * convention used by published periodic three-body solutions.
 *
 * Each body has a 2D position and velocity. The acceleration on body `i` is the
 * sum of the Newtonian gravitational pull from the other two bodies:
 *
 *   a_i = Σ_{j ≠ i}  m_j · (r_j − r_i) / |r_j − r_i|³
 *
 * Integration uses classic 4th-order Runge–Kutta (RK4), which is accurate and
 * stable enough to trace these closed orbits over many periods.
 */

/** A 2D vector `[x, y]`. */
export type Vec2 = readonly [x: number, y: number];

/** A value that applies to each of the three bodies, in order. */
export type Triple<T> = readonly [T, T, T];

/** Full instantaneous state of the system. */
export interface ThreeBodyState {
  positions: Triple<Vec2>;
  velocities: Triple<Vec2>;
}

export interface SimulationOptions {
  /** Mass of each body. Defaults to `[1, 1, 1]`. */
  masses?: Triple<number>;
  /**
   * Softening length added to inter-body distances to keep accelerations finite
   * during close encounters. `0` reproduces the exact Newtonian potential.
   */
  softening?: number;
}

type Mutable3<T> = [T, T, T];
type MutableState = {
  positions: Mutable3<[number, number]>;
  velocities: Mutable3<[number, number]>;
};

const DEFAULT_MASSES: Triple<number> = [1, 1, 1];

function cloneState(state: ThreeBodyState): MutableState {
  return {
    positions: state.positions.map(([x, y]) => [x, y]) as Mutable3<
      [number, number]
    >,
    velocities: state.velocities.map(([x, y]) => [x, y]) as Mutable3<
      [number, number]
    >,
  };
}

/**
 * Gravitational acceleration on each body for the given positions.
 */
export function accelerations(
  positions: Triple<Vec2>,
  masses: Triple<number> = DEFAULT_MASSES,
  softening = 0,
): Mutable3<[number, number]> {
  const acc: Mutable3<[number, number]> = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  const soft2 = softening * softening;

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i === j) continue;
      const dx = positions[j][0] - positions[i][0];
      const dy = positions[j][1] - positions[i][1];
      const dist2 = dx * dx + dy * dy + soft2;
      const invDist3 = 1 / (dist2 * Math.sqrt(dist2));
      const f = masses[j] * invDist3;
      acc[i][0] += f * dx;
      acc[i][1] += f * dy;
    }
  }

  return acc;
}

/**
 * Advance the system by a single RK4 step of size `dt`, returning a new state.
 * The input state is not mutated.
 */
export function step(
  state: ThreeBodyState,
  dt: number,
  options: SimulationOptions = {},
): ThreeBodyState {
  const masses = options.masses ?? DEFAULT_MASSES;
  const softening = options.softening ?? 0;

  // Derivative of the state at a point offset from `state` by `scale * k`.
  const derivative = (
    posOffset: Mutable3<[number, number]>,
    velOffset: Mutable3<[number, number]>,
  ) => {
    const pos = state.positions.map(([x, y], i) => [
      x + posOffset[i][0],
      y + posOffset[i][1],
    ]) as Mutable3<[number, number]>;
    const vel = state.velocities.map(([x, y], i) => [
      x + velOffset[i][0],
      y + velOffset[i][1],
    ]) as Mutable3<[number, number]>;
    return {
      dPos: vel,
      dVel: accelerations(pos, masses, softening),
    };
  };

  const zero: Mutable3<[number, number]> = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  const scale = (
    v: Mutable3<[number, number]>,
    s: number,
  ): Mutable3<[number, number]> =>
    v.map(([x, y]) => [x * s, y * s]) as Mutable3<[number, number]>;

  const k1 = derivative(zero, zero);
  const k2 = derivative(scale(k1.dPos, dt / 2), scale(k1.dVel, dt / 2));
  const k3 = derivative(scale(k2.dPos, dt / 2), scale(k2.dVel, dt / 2));
  const k4 = derivative(scale(k3.dPos, dt), scale(k3.dVel, dt));

  const combine = (
    a: Mutable3<[number, number]>,
    b: Mutable3<[number, number]>,
    c: Mutable3<[number, number]>,
    d: Mutable3<[number, number]>,
    base: Triple<Vec2>,
  ): Mutable3<[number, number]> =>
    base.map(([x, y], i) => [
      x + (dt / 6) * (a[i][0] + 2 * b[i][0] + 2 * c[i][0] + d[i][0]),
      y + (dt / 6) * (a[i][1] + 2 * b[i][1] + 2 * c[i][1] + d[i][1]),
    ]) as Mutable3<[number, number]>;

  return {
    positions: combine(
      k1.dPos,
      k2.dPos,
      k3.dPos,
      k4.dPos,
      state.positions,
    ),
    velocities: combine(
      k1.dVel,
      k2.dVel,
      k3.dVel,
      k4.dVel,
      state.velocities,
    ),
  };
}

/** Total kinetic + potential energy — a conserved quantity, useful as a sanity check. */
export function totalEnergy(
  state: ThreeBodyState,
  masses: Triple<number> = DEFAULT_MASSES,
): number {
  let kinetic = 0;
  for (let i = 0; i < 3; i++) {
    const [vx, vy] = state.velocities[i];
    kinetic += 0.5 * masses[i] * (vx * vx + vy * vy);
  }

  let potential = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      const dx = state.positions[j][0] - state.positions[i][0];
      const dy = state.positions[j][1] - state.positions[i][1];
      const dist = Math.hypot(dx, dy);
      potential -= (masses[i] * masses[j]) / dist;
    }
  }

  return kinetic + potential;
}

/** Center of mass of the system, used to keep the simulation centered on screen. */
export function centerOfMass(
  positions: Triple<Vec2>,
  masses: Triple<number> = DEFAULT_MASSES,
): [number, number] {
  const totalMass = masses[0] + masses[1] + masses[2];
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < 3; i++) {
    cx += masses[i] * positions[i][0];
    cy += masses[i] * positions[i][1];
  }
  return [cx / totalMass, cy / totalMass];
}

/**
 * A small stateful simulator that advances an orbit over time and exposes the
 * current state. Sub-steps each frame for numerical stability at large `dt`.
 */
export class ThreeBodySimulation {
  private state: MutableState;
  private readonly masses: Triple<number>;
  private readonly softening: number;

  constructor(initial: ThreeBodyState, options: SimulationOptions = {}) {
    this.state = cloneState(initial);
    this.masses = options.masses ?? DEFAULT_MASSES;
    this.softening = options.softening ?? 0;
  }

  /**
   * Advance time by `dt`, using RK4 steps no larger than `maxH`.
   * Keeping `maxH` constant (regardless of `dt`) preserves accuracy at any speed.
   */
  advance(dt: number, maxH = 0.002): ThreeBodyState {
    const subSteps = Math.max(1, Math.ceil(dt / maxH));
    const h = dt / subSteps;
    let current: ThreeBodyState = this.state;
    for (let s = 0; s < subSteps; s++) {
      current = step(current, h, {
        masses: this.masses,
        softening: this.softening,
      });
    }
    this.state = cloneState(current);
    return this.getState();
  }

  getState(): ThreeBodyState {
    return cloneState(this.state);
  }

  getEnergy(): number {
    return totalEnergy(this.state, this.masses);
  }
}
