/*
 * Triple pendulum on a cart, balanced upright by a linear-quadratic regulator.
 * Same equations and weights as triple_pendulum_rl.py in github.com/MrxYacinex/pendulum,
 * without its sensor noise, delay and joint friction.
 *
 * State: cart position, three rod angles from upright, then their four speeds.
 */
export type State = [number, number, number, number, number, number, number, number];
export const UPRIGHT: State = [0, 0, 0, 0, 0, 0, 0, 0];

const G = 9.81;
const DAMPING = 0.02;
const CART = 2;
const MAX_FORCE = 18;
/** Solution of the Riccati equation for Q = diag(30, 700, 700, 700, 20, 100, 100, 100), R = 0.8. */
const GAIN = [-6.1237, 1176.2688, -3361.8449, 2454.9564, -18.3526, 87.5871, -377.0112, 496.8132];

const force = (s: State) => Math.max(-MAX_FORCE, Math.min(MAX_FORCE, -s.reduce((sum, x, i) => sum + GAIN[i] * x, 0)));

const slope = (s: State, f: number, damping: number): State => {
  const [, a, b, c, v, p, q, r] = s;
  const { sin, cos } = Math;
  const push = f / CART;
  const ab = cos(a - b), ac = cos(a - c), bc = cos(b - c);
  const f1 = 3 * G * sin(a) - 2 * q * q * sin(a - b) - r * r * sin(a - c) - damping * p + 3 * push * cos(a);
  const f2 = 2 * G * sin(b) + 2 * p * p * sin(a - b) - r * r * sin(b - c) - damping * q + 2 * push * cos(b);
  const f3 = G * sin(c) + p * p * sin(a - c) + q * q * sin(b - c) - damping * r + push * cos(c);
  // Solve [[3, 2ab, ac], [2ab, 2, bc], [ac, bc, 1]] · acceleration = [f1, f2, f3]
  const c11 = 2 - bc * bc, c12 = ac * bc - 2 * ab, c13 = 2 * ab * bc - 2 * ac;
  const c22 = 3 - ac * ac, c23 = 2 * ab * ac - 3 * bc, c33 = 6 - 4 * ab * ab;
  const det = 3 * c11 + 2 * ab * c12 + ac * c13;
  return [
    v, p, q, r, push,
    (c11 * f1 + c12 * f2 + c13 * f3) / det,
    (c12 * f1 + c22 * f2 + c23 * f3) / det,
    (c13 * f1 + c23 * f2 + c33 * f3) / det,
  ];
};

export const hasFallen = (s: State) => Math.max(Math.abs(s[1]), Math.abs(s[2]), Math.abs(s[3])) > 1;

/** One Runge-Kutta step. With `control` off, the motor stops and the rods swing out. */
export const step = (s: State, dt: number, control = true): State => {
  const f = control ? force(s) : -4 * s[4];
  const damping = control ? DAMPING : 0.5;
  const add = (k: State, h: number) => s.map((x, i) => x + k[i] * h) as State;
  const k1 = slope(s, f, damping);
  const k2 = slope(add(k1, dt / 2), f, damping);
  const k3 = slope(add(k2, dt / 2), f, damping);
  const k4 = slope(add(k3, dt), f, damping);
  return s.map((x, i) => x + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) as State;
};
