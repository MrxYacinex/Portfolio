import { useState } from "react";
import { averageWait, jobs, schedule, strategies, type Strategy } from "@/lib/scheduler";

const fill: Record<string, string> = { A: "bg-ink text-paper", B: "bg-rust text-paper", C: "bg-stone-deep text-ink", D: "bg-muted text-paper" };

const SchedulerDemo = () => {
  const [strategy, setStrategy] = useState<Strategy>("RR");
  const line = schedule(strategy);
  const cols = { gridTemplateColumns: `2rem repeat(${line.length}, minmax(0, 1fr))` };

  return (
    <section aria-labelledby="sched-title">
      <h2 id="sched-title" className="text-2xl font-semibold sm:text-3xl">Who runs when?</h2>
      <p className="mt-3 max-w-prose text-muted">
        Four processes want the processor. Pick a strategy and see how the order changes.
      </p>
      <fieldset className="mt-6 flex flex-wrap gap-2">
        <legend className="sr-only">Scheduling strategy</legend>
        {(Object.keys(strategies) as Strategy[]).map((s) => (
          <label key={s} className="cursor-pointer">
            <input type="radio" name="strategy" className="peer sr-only" checked={s === strategy} onChange={() => setStrategy(s)} />
            <span className="inline-flex min-h-11 items-center rounded border-2 border-rule px-4 font-medium hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rust">
              {strategies[s].name}
            </span>
          </label>
        ))}
      </fieldset>
      <p className="mt-6 max-w-prose" aria-live="polite">
        {strategies[strategy].text} <strong className="font-semibold">Average wait: {averageWait(line).toFixed(1)} ticks.</strong>
      </p>
      <div className="mt-6 space-y-1.5" role="img" aria-label={`Order of execution: ${line.join(" ")}`}>
        {jobs.map((j) => (
          <div key={j.name} className="grid gap-0.5" style={cols}>
            <span className="self-center font-semibold">{j.name}</span>
            {line.map((n, t) => {
              const end = line.lastIndexOf(j.name);
              const waiting = t >= j.arrival && t < end && n !== j.name;
              return <span key={t} className={`h-10 sm:h-12 ${n === j.name ? fill[j.name] : waiting ? "border-y-2 border-dashed border-rule" : "bg-stone/50"}`} />;
            })}
          </div>
        ))}
        <div className="grid gap-0.5 text-xs tabular-nums text-muted sm:text-sm" style={cols}>
          <span />
          {line.map((_, t) => <span key={t}>{t}</span>)}
        </div>
      </div>
      <p className="mt-3 text-[0.9375rem] text-muted">Filled: the process is running. Dashed: it has arrived and is waiting. Numbers are clock ticks.</p>
    </section>
  );
};

export default SchedulerDemo;
