import { useEffect, useMemo, useRef, useState } from "react";
import { base, free, height, planTour, waypoints, width } from "@/lib/planner";

const START = [0, 1, 4, 5];
const pos = ([x, y]: [number, number]) => ({ left: `${((x + 0.5) / width) * 100}%`, top: `${((height - y - 0.5) / height) * 100}%` });

/** Paints every cell the rover must avoid onto a canvas that lies on top of the map. */
const paintBlocked = (canvas: HTMLCanvasElement | null) => {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(width, height);
  for (let i = 0; i < free.length; i++) {
    if (free[i]) continue;
    const o = ((height - 1 - Math.floor(i / width)) * width + (i % width)) * 4;
    img.data.set([14, 16, 22, 175], o);
  }
  ctx.putImageData(img, 0, 0);
};

/**
 * The Mars Yard with the route planner running on it.
 * Choosing waypoints recomputes the shortest round trip from the base.
 */
const YardMap = ({ eager = false }: { eager?: boolean }) => {
  const [selected, setSelected] = useState(START);
  const [showBlocked, setShowBlocked] = useState(false);
  const tour = useMemo(() => planTour(selected), [selected]);
  const cutOff = selected.length - tour.order.length;
  const line = useRef<SVGPathElement>(null);
  const casing = useRef<SVGPathElement>(null);
  const rover = useRef<SVGGElement>(null);

  const d = useMemo(
    () => tour.cells.map((c, i) => `${i ? "L" : "M"}${(c % width) + 0.5} ${height - Math.floor(c / width) - 0.5}`).join(""),
    [tour],
  );

  // Draw the new route once, with the rover at its tip.
  useEffect(() => {
    const path = line.current;
    if (!path?.getTotalLength) return;
    const total = path.getTotalLength();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = still || !total ? 0 : 700 + total * 3;
    const begin = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = duration ? Math.min(1, Math.max(0, (now - begin) / duration)) : 1;
      const at = total * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
      for (const p of [path, casing.current!]) {
        p.style.strokeDasharray = t < 1 ? `${at} ${total}` : "none";
      }
      const p = path.getPointAtLength(at);
      rover.current?.setAttribute("transform", `translate(${p.x} ${p.y})`);
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    draw(begin);
    return () => cancelAnimationFrame(frame);
  }, [d]);

  const toggle = (w: number) => setSelected((s) => (s.includes(w) ? s.filter((x) => x !== w) : [...s, w]));

  return (
    <figure>
      <div className="relative" style={{ aspectRatio: `${width} / ${height}` }}>
        <img
          src="/yard/relief.webp"
          srcSet="/yard/relief-s.webp 1080w, /yard/relief.webp 2160w"
          sizes="(min-width: 1024px) 62vw, 100vw"
          width={2160}
          height={1480}
          loading={eager ? "eager" : "lazy"}
          alt="Relief map of the Mars Yard: craters, ridges and boulders seen from above, with the rover's planned route"
          className="absolute inset-0 h-full w-full"
        />
        {showBlocked && (
          <div
            className="absolute inset-0"
            style={{ maskImage: "url(/yard/relief-s.webp)", maskSize: "100% 100%", WebkitMaskImage: "url(/yard/relief-s.webp)", WebkitMaskSize: "100% 100%" }}
          >
            <canvas ref={paintBlocked} width={width} height={height} className="h-full w-full" />
          </div>
        )}
        <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g fill="none" strokeLinejoin="round" strokeLinecap="round">
            <path ref={casing} d={d} stroke="#16181c" strokeOpacity="0.55" strokeWidth="5" />
            <path ref={line} d={d} stroke="#fff" strokeWidth="2.4" />
          </g>
          <g ref={rover} transform={`translate(${base[0]} ${height - base[1]})`}>
            <circle r="5" fill="#16181c" stroke="#fff" strokeWidth="1.6" />
          </g>
        </svg>
        <span className="pointer-events-none absolute translate-x-3 translate-y-1 rounded-sm bg-ink px-1.5 text-xs font-semibold leading-5 text-paper sm:text-sm sm:leading-6" style={pos(base)}>
          Base
        </span>
        {waypoints.map((w, i) => {
          const stop = tour.order.indexOf(i);
          const on = selected.includes(i);
          return (
            <button
              key={i}
              type="button"
              aria-pressed={on}
              aria-label={`Waypoint ${i + 1}${stop >= 0 ? `, stop ${stop + 1} on the route` : on ? ", no safe route" : ""}`}
              onClick={() => toggle(i)}
              className="group absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full sm:h-11 sm:w-11"
              style={pos(w)}
            >
              <span
                className={`grid place-items-center rounded-full border-2 font-bold leading-none transition-[width,height] ${
                  on ? `h-6 w-6 text-xs sm:h-8 sm:w-8 sm:text-sm ${stop >= 0 ? "border-ink bg-white text-ink" : "border-white bg-ink text-white"}` : "h-4 w-4 border-white bg-ink/40 group-hover:h-6 group-hover:w-6 sm:h-5 sm:w-5"
                }`}
              >
                {stop >= 0 ? stop + 1 : on ? "×" : ""}
              </span>
            </button>
          );
        })}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-start justify-between gap-x-8 gap-y-3 text-[0.9375rem] leading-snug">
        <p className="max-w-[30rem] text-muted">
          <strong className="font-semibold text-ink" aria-live="polite">
            {tour.order.length ? `Shortest round trip: ${tour.metres.toFixed(1)} m.` : "The rover stays at its base."}
            {cutOff === 1 && " No safe way to the crossed stop: the slopes around it are too steep."}
            {cutOff > 1 && " No safe way to the crossed stops: the slopes around them are too steep."}
          </strong>{" "}
          Select a circle to add or remove a stop. This is the team's planning method, running in your browser on a scan of a Mars Yard.
        </p>
        <label className="flex min-h-8 cursor-pointer items-center gap-2.5 font-medium">
          <input type="checkbox" checked={showBlocked} onChange={(e) => setShowBlocked(e.target.checked)} className="h-5 w-5 accent-rust" />
          Show ground that is too steep
        </label>
      </figcaption>
    </figure>
  );
};

export default YardMap;
