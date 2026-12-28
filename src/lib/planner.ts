import yard from "@/data/yard.json";

/*
 * Browser port of the global planner in
 * github.com/MrxYacinex/navigation_and_controls ("Global Planning/planner_utils.py"):
 * A* on a 10 cm traversability grid, then the shortest closed tour over the chosen waypoints.
 */

export const { width, height, resolution } = yard;
export const base = yard.base as [number, number];
export const waypoints = yard.waypoints as [number, number][];

/** 1 = the rover may drive here. Row 0 is the southern edge. */
export const free: Uint8Array = (() => {
  const bytes = atob(yard.free);
  const cells = new Uint8Array(width * height);
  for (let i = 0; i < cells.length; i++) cells[i] = (bytes.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1;
  return cells;
})();

export interface Tour {
  /** Waypoint indices in visiting order. */
  order: number[];
  /** Grid cells from the base, through every waypoint, back to the base. */
  cells: number[];
  metres: number;
}

const toCell = ([x, y]: [number, number]) => Math.round(y) * width + Math.round(x);
const stops = [toCell(base), ...waypoints.map(toCell)];

const STEPS = [
  [0, -1, 1], [0, 1, 1], [-1, 0, 1], [1, 0, 1],
  [-1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [1, 1, Math.SQRT2],
] as const;

/** Shortest 8-connected path between two free cells; diagonals never cut a blocked corner. */
export function astar(start: number, goal: number): { cells: number[]; cost: number } | null {
  if (!free[start] || !free[goal]) return null;
  const goalX = goal % width;
  const goalY = Math.floor(goal / width);
  const cost = new Float64Array(width * height).fill(Infinity);
  const from = new Int32Array(width * height).fill(-1);
  const done = new Uint8Array(width * height);
  const heap: [number, number][] = [];

  const push = (item: [number, number]) => {
    let i = heap.push(item) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= item[0]) break;
      heap[i] = heap[p];
      i = p;
    }
    heap[i] = item;
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[c][0] >= last[0]) break;
        heap[i] = heap[c];
        i = c;
      }
      heap[i] = last;
    }
    return top;
  };

  cost[start] = 0;
  push([0, start]);
  while (heap.length) {
    const cell = pop()[1];
    if (done[cell]) continue;
    done[cell] = 1;
    if (cell === goal) {
      const cells = [cell];
      for (let c = from[cell]; c !== -1; c = from[c]) cells.push(c);
      return { cells: cells.reverse(), cost: cost[goal] };
    }
    const x = cell % width;
    const y = Math.floor(cell / width);
    for (const [dy, dx, step] of STEPS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const next = ny * width + nx;
      if (!free[next]) continue;
      if (dx && dy && (!free[ny * width + x] || !free[y * width + nx])) continue;
      const g = cost[cell] + step;
      if (g < cost[next]) {
        cost[next] = g;
        from[next] = cell;
        push([g + Math.hypot(nx - goalX, ny - goalY), next]);
      }
    }
  }
  return null;
}

const legs = new Map<string, ReturnType<typeof astar>>();
function leg(a: number, b: number) {
  const [lo, hi] = a < b ? [a, b] : [b, a];
  const key = `${lo}-${hi}`;
  if (!legs.has(key)) legs.set(key, astar(stops[lo], stops[hi]));
  const found = legs.get(key)!;
  return found && a > b ? { ...found, cells: [...found.cells].reverse() } : found;
}

/** Waypoints that no route reaches from the base. */
export const reachable = (waypoint: number) => leg(0, waypoint + 1) !== null;

/** Shortest closed tour from the base through all given waypoints (exact, branch and bound). */
export function planTour(selected: number[]): Tour {
  const nodes = selected.filter(reachable).map((w) => w + 1);
  let best = Infinity;
  let bestOrder: number[] = [];
  const visit = (order: number[], length: number) => {
    if (length >= best) return;
    const at = order.length ? order[order.length - 1] : 0;
    if (order.length === nodes.length) {
      const total = length + (at ? leg(at, 0)!.cost : 0);
      if (total < best) {
        best = total;
        bestOrder = order;
      }
      return;
    }
    for (const n of nodes) if (!order.includes(n)) visit([...order, n], length + leg(at, n)!.cost);
  };
  visit([], 0);

  const cells: number[] = [stops[0]];
  if (nodes.length) [...bestOrder, 0].forEach((n, i) => cells.push(...leg(i ? bestOrder[i - 1] : 0, n)!.cells.slice(1)));
  return { order: bestOrder.map((n) => n - 1), cells, metres: (nodes.length ? best : 0) * resolution };
}
