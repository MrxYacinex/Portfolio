import { useEffect, useRef, useState } from "react";
import Prism from "prismjs";
import "prismjs/components/prism-java";
import { algorithmDataMap, algorithmGroups, type AlgorithmData } from "@/data/algorithms";

const logFactorial = (n: number) => {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log10(i);
  return s;
};

// Each curve returns log10(steps), so that 100! still fits on the chart.
const curves = [
  { name: "log n", example: "Binary search", color: "#3f7a66", f: (n: number) => Math.log10(Math.max(1, Math.log2(n))) },
  { name: "n", example: "Linear search", color: "#2a5fa3", f: (n: number) => Math.log10(n) },
  { name: "n log n", example: "Merge sort", color: "#6a4fa0", f: (n: number) => Math.log10(Math.max(1, n * Math.log2(n))) },
  { name: "n²", example: "Bubble sort", color: "#a8660a", f: (n: number) => 2 * Math.log10(n) },
  { name: "2ⁿ", example: "Trying every subset", color: "#c1172f", f: (n: number) => n * Math.log10(2) },
  { name: "n!", example: "Trying every order", color: "#1b2b40", f: logFactorial },
];
const TOP = 18;
const X = (n: number) => 46 + ((n - 1) / 99) * 640;
const Y = (v: number) => 300 - (Math.min(v, TOP + 1) / TOP) * 280;

/** Time for 10^v steps at one billion steps per second. */
const duration = (v: number) => {
  const s = v - 9;
  if (s < -6) return "under a microsecond";
  if (s < -3) return `${Math.ceil(10 ** (s + 6))} microseconds`;
  if (s < 0) return `${Math.ceil(10 ** (s + 3))} milliseconds`;
  if (s < Math.log10(120)) {
    const sec = Math.round(10 ** s);
    return sec === 1 ? "1 second" : `${sec} seconds`;
  };
  if (s < Math.log10(7200)) return `${Math.round(10 ** s / 60)} minutes`;
  if (s < Math.log10(172800)) return `${Math.round(10 ** s / 3600)} hours`;
  if (s < Math.log10(3.15e7)) return `${Math.round(10 ** s / 86400)} days`;
  const years = s - Math.log10(3.156e7);
  if (years < 4) return `${Math.round(10 ** years).toLocaleString("en")} years`;
  if (years < 10.14) return "longer than recorded history";
  return "longer than the age of the universe";
};

const Growth = () => {
  const [n, setN] = useState(30);
  return (
    <section aria-labelledby="growth-title">
      <h2 id="growth-title" className="text-2xl font-semibold sm:text-3xl">Why running time matters</h2>
      <p className="mt-3 max-w-prose text-muted">
        Move the slider to change the size of the input. The table assumes a computer that does a billion steps per second.
      </p>
      <div className="mt-8 grid items-center gap-x-12 gap-y-8 lg:grid-cols-[7fr_5fr]">
        <div>
          <svg viewBox="0 0 700 330" className="w-full" role="img" aria-label="Number of steps for growing input, on a logarithmic scale">
            {[0, 6, 12, 18].map((v) => (
              <g key={v}>
                <path d={`M46 ${Y(v)}H686`} stroke="#cbd4d6" />
                <text x="38" y={Y(v) + 5} textAnchor="end" fontSize="14" fill="#52627a">{v ? <>10<tspan dy="-5" fontSize="10">{v}</tspan></> : 1}</text>
              </g>
            ))}
            {[1, 25, 50, 75, 100].map((v) => <text key={v} x={X(v)} y="324" textAnchor="middle" fontSize="14" fill="#52627a">{v}</text>)}
            <clipPath id="plot"><rect x="46" y="18" width="642" height="284" /></clipPath>
            <g clipPath="url(#plot)" fill="none" strokeWidth="3" strokeLinejoin="round">
              {curves.map((c) => (
                <path key={c.name} stroke={c.color} d={Array.from({ length: 100 }, (_, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Y(c.f(i + 1)).toFixed(1)}`).join("")} />
              ))}
            </g>
            <path d={`M${X(n)} 18V300`} stroke="#1b2b40" strokeWidth="1.5" strokeDasharray="4 4" />
            {curves.map((c) => c.f(n) <= TOP && <circle key={c.name} cx={X(n)} cy={Y(c.f(n))} r="5.5" fill={c.color} stroke="#fff" strokeWidth="2" />)}
          </svg>
          <label className="mt-4 flex items-center gap-4 font-medium">
            <span className="w-32 shrink-0 tabular-nums">Input size: {n}</span>
            <input type="range" min={1} max={100} value={n} onChange={(e) => setN(+e.target.value)} className="h-8 w-full accent-route" />
          </label>
        </div>
        <table className="w-full text-left">
          <thead className="border-b-2 border-ink">
            <tr><th className="py-2 pr-3 font-semibold">Steps</th><th className="py-2 pr-3 font-semibold">Example</th><th className="py-2 font-semibold">Time for {n}</th></tr>
          </thead>
          <tbody>
            {curves.map((c) => (
              <tr key={c.name} className="border-b border-rule align-top">
                <td className="whitespace-nowrap py-2.5 pr-3 font-medium">
                  <span className="mr-2.5 inline-block h-3 w-3 rounded-full" style={{ background: c.color }} />{c.name}
                </td>
                <td className="py-2.5 pr-3 text-muted">{c.example}</td>
                <td className="py-2.5">{duration(c.f(n))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

const CodeDialog = ({ algorithm, onClose }: { algorithm: AlgorithmData; onClose: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    ref.current?.showModal?.();
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(algorithm.code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby="code-title"
      className="m-auto w-[min(52rem,calc(100vw-2rem))] max-w-none overflow-visible rounded-md bg-paper p-0 text-ink backdrop:bg-ink/70"
    >
      <div className="p-5 sm:p-8">
        <h3 id="code-title" className="text-2xl font-semibold">{algorithm.name}</h3>
        <p className="mt-2 text-muted">{algorithm.description}. Running time {algorithm.complexity}.</p>
        <pre tabIndex={0} className="code mt-5 max-h-[55vh] overflow-auto bg-sage/60 p-4 text-sm leading-relaxed">
          <code dangerouslySetInnerHTML={{ __html: Prism.highlight(algorithm.code, Prism.languages.java, "java") }} />
        </pre>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={copy} className="btn-sign">{copied ? "Copied" : "Copy code"}</button>
          <button type="button" onClick={() => ref.current?.close()} className="btn-line">Close</button>
        </div>
      </div>
    </dialog>
  );
};

const AlgorithmsDemo = () => {
  const [open, setOpen] = useState<AlgorithmData | null>(null);
  return (
    <div className="space-y-20">
      <Growth />
      <section aria-labelledby="list-title">
        <h2 id="list-title" className="text-2xl font-semibold sm:text-3xl">What's in the collection</h2>
        <p className="mt-3 max-w-prose text-muted">Select a name to read its code.</p>
        <div className="mt-10 columns-1 gap-x-14 md:columns-2 lg:columns-3">
          {algorithmGroups.map((g) => (
            <div key={g.name} className="mb-12 break-inside-avoid">
              <h3 className="text-xl font-semibold">{g.name}</h3>
              <ul className="mt-3">
                {g.algorithms.map((a) => {
                  const code = algorithmDataMap[a.name];
                  return (
                    <li key={a.name} className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-rule py-2.5">
                      {code ? (
                        <button type="button" onClick={() => setOpen(code)} className="link text-left font-medium">{a.name}</button>
                      ) : (
                        <span className="font-medium">{a.name}</span>
                      )}
                      <span className="text-muted">{a.complexity}</span>
                      <span className="col-span-2 text-[0.9375rem] text-muted">{a.description}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
      {open && <CodeDialog algorithm={open} onClose={() => setOpen(null)} />}
    </div>
  );
};

export default AlgorithmsDemo;
