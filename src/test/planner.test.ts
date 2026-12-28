import { describe, expect, it } from "vitest";
import yard from "@/data/yard.json";
import { free, planTour, reachable, waypoints, width } from "@/lib/planner";

const recorded = yard.route as [number, number][];

describe("route planner", () => {
  it("matches the route the Python planner recorded", () => {
    const metres = recorded.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - recorded[i][0], y - recorded[i][1]), 0) / 10;
    const tour = planTour([0, 1, 4, 5]);
    expect(tour.metres).toBeCloseTo(metres, 1);
    expect(tour.cells[0]).toBe(tour.cells[tour.cells.length - 1]);
  });

  it("stays on free ground and moves one cell at a time, for every set of waypoints", () => {
    const { cells, order } = planTour(waypoints.map((_, i) => i));
    expect(new Set(order).size).toBe(waypoints.filter((_, i) => reachable(i)).length);
    cells.forEach((c, i) => {
      expect(free[c]).toBe(1);
      if (!i) return;
      const dx = Math.abs((c % width) - (cells[i - 1] % width));
      const dy = Math.abs(Math.floor(c / width) - Math.floor(cells[i - 1] / width));
      expect(Math.max(dx, dy)).toBe(1);
    });
  });

  it("stays at the base when nothing is selected", () => {
    expect(planTour([])).toMatchObject({ order: [], metres: 0 });
  });
});
