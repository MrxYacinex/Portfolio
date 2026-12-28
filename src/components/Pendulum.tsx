import { useEffect, useRef, useState } from "react";

/*
 * Three equal rods hanging from a pivot: the linearised model from
 * github.com/MrxYacinex/pendulum (simulation.py), M·a = -(K·angle + damping·speed).
 */
const G = 9.81;
const DAMPING = 0.2;
// Inverse of [[3,2,1],[2,2,1],[1,1,1]]
const accel = ([a, b, c, u, v, w]: number[]) => {
  const f = -(3 * G * a + DAMPING * u);
  const g = -(2 * G * b + DAMPING * v);
  const h = -(G * c + DAMPING * w);
  return [u, v, w, f - g, -f + 2 * g - h, -g + 2 * h];
};
const step = (s: number[], dt: number) => {
  const add = (k: number[], f: number) => s.map((x, i) => x + k[i] * f);
  const k1 = accel(s);
  const k2 = accel(add(k1, dt / 2));
  const k3 = accel(add(k2, dt / 2));
  const k4 = accel(add(k3, dt));
  return s.map((x, i) => x + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
};

const REST = [0.16, 0.06, -0.2, 0, 0, 0];
const joints = (s: number[]) => {
  let x = 200;
  let y = 34;
  return s.slice(0, 3).map((a) => {
    x += Math.sin(a) * 72;
    y += Math.cos(a) * 72;
    return [x, y];
  });
};

const Pendulum = () => {
  const [state, setState] = useState(REST);
  const [run, setRun] = useState(0);
  const now = useRef(REST);

  useEffect(() => {
    if (!run) return;
    let last = performance.now();
    let frame = 0;
    const tick = (t: number) => {
      const steps = Math.min(8, Math.max(1, Math.round((t - last) / 5)));
      last = t;
      for (let i = 0; i < steps; i++) now.current = step(now.current, 0.005);
      setState(now.current);
      if (now.current.some((x) => Math.abs(x) > 0.004)) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run]);

  const push = () => {
    const kick = now.current[3] >= 0 ? 1 : -1;
    now.current = now.current.map((x, i) => (i === 3 ? x + 1.6 * kick : x));
    setRun((r) => r + 1);
  };

  const pts = joints(state);
  return (
    <div className="relative bg-sage">
      <svg viewBox="0 0 400 290" className="block w-full" role="img" aria-label="Three connected pendulums hanging from a rail">
        <path d="M40 34H360" stroke="#1b2b40" strokeWidth="3" />
        <path d={`M200 34 ${pts.map((p) => `L${p[0]} ${p[1]}`).join(" ")}`} fill="none" stroke="#1b2b40" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="176" y="22" width="48" height="24" rx="3" fill="#1b2b40" />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r="11" fill={i === 2 ? "#c1172f" : "#ffd32a"} stroke="#1b2b40" strokeWidth="3" />
        ))}
      </svg>
      <button type="button" onClick={push} className="btn-sign absolute bottom-4 left-4">
        Push it
      </button>
    </div>
  );
};

export default Pendulum;
