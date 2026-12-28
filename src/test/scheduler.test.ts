import { describe, expect, it } from "vitest";
import { averageWait, jobs, schedule, strategies, type Strategy } from "@/lib/scheduler";

const all = Object.keys(strategies) as Strategy[];

describe("scheduler", () => {
  it.each(all)("%s gives every process exactly the time it needs, never before it arrives", (s) => {
    const line = schedule(s);
    for (const j of jobs) {
      expect(line.filter((n) => n === j.name)).toHaveLength(j.burst);
      expect(line.indexOf(j.name)).toBeGreaterThanOrEqual(j.arrival);
    }
  });

  it("orders processes as each strategy demands", () => {
    expect(schedule("FCFS").join("")).toBe("AAAAABBBCCCCCCDD");
    expect(schedule("RR").join("")).toBe("AABBAACCBDDACCCC");
    expect(schedule("SRTN").join("")).toBe("ABBBADDAAACCCCCC");
    expect(schedule("PRIONP").join("")).toBe("AAAAADDBBBCCCCCC");
    expect(schedule("LCFSPR").join("")).toBe("ABBCCDDCCCCBAAAA");
  });

  it("shortest remaining time has the lowest average wait", () => {
    const best = averageWait(schedule("SRTN"));
    for (const s of all) expect(averageWait(schedule(s))).toBeGreaterThanOrEqual(best);
  });
});
