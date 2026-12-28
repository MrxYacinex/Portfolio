import { describe, expect, it } from "vitest";
import { hasFallen, step, UPRIGHT, type State } from "@/lib/pendulum";

const run = (kick: number, control = true) => {
  let s: State = [0, 0, 0, 0, 0, kick, 0, 0];
  for (let i = 0; i < 2400; i++) {
    s = step(s, 0.005, control);
    if (hasFallen(s)) return { fell: true, s };
  }
  return { fell: false, s };
};

describe("triple pendulum", () => {
  it("stays put when nothing disturbs it", () => {
    expect(step(UPRIGHT, 0.005).every((x) => Math.abs(x) < 1e-12)).toBe(true);
  });

  it("recovers from a nudge and returns to the middle, as in the Python simulation", () => {
    const { fell, s } = run(0.5);
    expect(fell).toBe(false);
    expect(Math.max(...s.map(Math.abs))).toBeLessThan(0.001);
  });

  it("falls when the nudge is too hard or nothing controls it", () => {
    expect(run(0.8).fell).toBe(true);
    expect(run(0.1, false).fell).toBe(true);
  });
});
