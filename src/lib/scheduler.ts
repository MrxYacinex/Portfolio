/* The strategies from github.com/MrxYacinex/SysProg-3, replayed tick by tick. */

export interface Job {
  name: string;
  arrival: number;
  burst: number;
  /** Higher runs first. */
  priority: number;
}

export const jobs: Job[] = [
  { name: "A", arrival: 0, burst: 5, priority: 1 },
  { name: "B", arrival: 1, burst: 3, priority: 3 },
  { name: "C", arrival: 3, burst: 6, priority: 2 },
  { name: "D", arrival: 5, burst: 2, priority: 4 },
];

export const strategies = {
  FCFS: { name: "First come, first served", text: "Processes run in the order they arrive. This one came with the course template." },
  RR: { name: "Round Robin", text: "Everyone gets two ticks, then goes back to the end of the queue." },
  SRTN: { name: "Shortest remaining time", text: "The process that will finish soonest always runs, even if another one has to be interrupted." },
  HRRN: { name: "Highest response ratio", text: "Short processes go first, but the longer a process waits, the more urgent it becomes." },
  PRIONP: { name: "Priority", text: "The most important waiting process goes next. Whoever is running may finish." },
  MLF: { name: "Multilevel feedback", text: "New processes start on the top level. Those that need more time sink to lower levels with longer turns." },
  LCFSPR: { name: "Last come, first served", text: "A new arrival interrupts whoever is running." },
} as const;

export type Strategy = keyof typeof strategies;

interface Running extends Job {
  left: number;
  /** Ticks used in the current turn. */
  turn: number;
  level: number;
}

const MLF_TURN = [1, 2, 6, Infinity];

/** Returns which process owns each tick. */
export function schedule(strategy: Strategy, input: Job[] = jobs): string[] {
  const timeline: string[] = [];
  const total = input.reduce((s, j) => s + j.burst, 0);
  const queue: Running[] = [];
  let current: Running | null = null;

  const take = (better: (a: Running, b: Running) => boolean) => {
    if (!queue.length) return null;
    const best = queue.reduce((a, b) => (better(b, a) ? b : a));
    queue.splice(queue.indexOf(best), 1);
    best.turn = 0;
    return best;
  };

  for (let t = 0; timeline.filter(Boolean).length < total; t++) {
    const arrived = input.filter((j) => j.arrival === t).map((j) => ({ ...j, left: j.burst, turn: 0, level: 0 }));
    queue.push(...arrived);
    if (current && current.left === 0) current = null;

    // Does the running process have to step aside?
    if (current) {
      const c: Running = current;
      const interrupt =
        (strategy === "RR" && c.turn >= 2) ||
        (strategy === "SRTN" && queue.some((q) => q.left < c.left)) ||
        (strategy === "LCFSPR" && arrived.length > 0) ||
        (strategy === "MLF" && (c.turn >= MLF_TURN[c.level] || queue.some((q) => q.level < c.level)));
      if (interrupt) {
        if (strategy === "MLF" && c.turn >= MLF_TURN[c.level]) c.level++;
        queue.push(c);
        current = null;
      }
    }

    if (!current) {
      const ratio = (r: Running) => (t - r.arrival + r.burst) / r.burst;
      current = take((a, b) => {
        switch (strategy) {
          case "SRTN": return a.left < b.left;
          case "HRRN": return ratio(a) > ratio(b);
          case "PRIONP": return a.priority > b.priority;
          case "MLF": return a.level < b.level;
          case "LCFSPR": return a.arrival > b.arrival;
          default: return false;
        }
      });
    }

    timeline.push(current?.name ?? "");
    if (current) {
      current.left--;
      current.turn++;
    }
  }
  return timeline;
}

/** Average number of ticks a process spends waiting. */
export const averageWait = (timeline: string[], input: Job[] = jobs) =>
  input.reduce((s, j) => s + timeline.lastIndexOf(j.name) + 1 - j.arrival - j.burst, 0) / input.length;
