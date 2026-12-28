import { useEffect, useRef, useState } from "react";
import { hasFallen, step, UPRIGHT, type State } from "@/lib/pendulum";

const SCALE = 88;
const FLOOR = 318;

/** The balanced triple pendulum. It rests until someone nudges it, then recovers or falls. */
const Pendulum = () => {
  const [state, setState] = useState<State>(UPRIGHT);
  const [fallen, setFallen] = useState(false);
  const [run, setRun] = useState(0);
  const now = useRef<State>(UPRIGHT);
  const down = useRef(false);

  useEffect(() => {
    if (!run) return;
    let last = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const steps = Math.min(10, Math.max(1, Math.round((t - last) / 5)));
      last = t;
      for (let i = 0; i < steps; i++) {
        now.current = step(now.current, 0.005, !down.current);
        if (!down.current && hasFallen(now.current)) {
          down.current = true;
          setFallen(true);
        }
      }
      setState(now.current);
      if (now.current.slice(down.current ? 4 : 0).some((x) => Math.abs(x) > 0.002)) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run]);

  const nudge = (kick: number) => {
    now.current = now.current.map((x, i) => (i === 5 ? x + kick : x)) as State;
    setRun((r) => r + 1);
  };
  const reset = () => {
    now.current = UPRIGHT;
    down.current = false;
    setFallen(false);
    setState(UPRIGHT);
    setRun(0);
  };

  const cart = 450 + Math.max(-4.4, Math.min(4.4, state[0])) * SCALE;
  let x = cart;
  let y = FLOOR - 14;
  const pts = [1, 2, 3].map((i) => {
    x += Math.sin(state[i]) * SCALE;
    y -= Math.cos(state[i]) * SCALE;
    return [x, y];
  });

  return (
    <div className="bg-ink text-white">
      <svg viewBox="0 0 900 400" className="block w-full" role="img" aria-label="A cart on a rail balancing three linked rods upright">
        <path d={`M30 ${FLOOR + 14}H870`} stroke="#8d939c" strokeWidth="3" />
        <path d={`M450 ${FLOOR + 24}v10`} stroke="#8d939c" strokeWidth="2" />
        <rect x={cart - 40} y={FLOOR - 10} width="80" height="22" rx="4" fill="#d9d6d0" />
        <path d={`M${cart} ${FLOOR - 14}${pts.map((p) => `L${p[0]} ${p[1]}`).join("")}`} fill="none" stroke="#b9bec6" strokeWidth="6" strokeLinejoin="round" />
        {[[cart, FLOOR - 14], ...pts].map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i === 3 ? 13 : 8} fill={i === 3 ? "#d2571d" : "#16181c"} stroke={i === 3 ? "#d2571d" : "#b9bec6"} strokeWidth="3" />
        ))}
      </svg>
      <div className="flex flex-wrap items-center gap-3 px-5 pb-5">
        {fallen ? (
          <button type="button" onClick={reset} className="btn-main">Stand it up again</button>
        ) : (
          <>
            <button type="button" onClick={() => nudge(-0.45)} className="btn-main">Nudge left</button>
            <button type="button" onClick={() => nudge(0.45)} className="btn-main">Nudge right</button>
          </>
        )}
        <p aria-live="polite" className="text-white/80">
          {fallen ? "Too much at once: the motor is not strong enough to catch it." : "The cart moves to keep the rods upright. Nudge it several times quickly and it falls."}
        </p>
      </div>
    </div>
  );
};

export default Pendulum;
