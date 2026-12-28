import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw } from "lucide-react";

// Process Scheduling Simulation Component (kept as secondary feature)
interface Process {
    id: string;
    name: string;
    arrivalTime: number;
    burstTime: number;
    color: string;
}

const SAMPLE_PROCESSES: Process[] = [
    { id: "P1", name: "Process 1", arrivalTime: 0, burstTime: 4, color: "hsl(142 76% 36%)" },
    { id: "P2", name: "Process 2", arrivalTime: 1, burstTime: 3, color: "hsl(217 91% 60%)" },
    { id: "P3", name: "Process 3", arrivalTime: 2, burstTime: 2, color: "hsl(188 94% 43%)" },
    { id: "P4", name: "Process 4", arrivalTime: 3, burstTime: 5, color: "hsl(0 84% 60%)" },
];

const ProcessSchedulingSimulation = () => {
    const [isPlaying, setIsPlaying] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);
    const [strategy, setStrategy] = useState<
        "FCFS" | "SJF" | "SRTN" | "RR" | "HRRN" | "PRIONP" | "MLF" | "LCFSPR"
    >("FCFS");
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Calculate schedule based on strategy
    const calculateSchedule = () => {
        const processes = [...SAMPLE_PROCESSES];
        const schedule: { processId: string; start: number; end: number; color: string }[] = [];
        let time = 0;

        // Sort based on scheduling strategy
        switch (strategy) {
            case "FCFS":
                // First Come First Serve - sort by arrival time
                processes.sort((a, b) => a.arrivalTime - b.arrivalTime);
                break;
            case "SJF":
            case "PRIONP":
                // Shortest Job First / Priority Non-Preemptive - sort by burst time
                processes.sort((a, b) => a.burstTime - b.burstTime);
                break;
            case "SRTN":
                // Shortest Remaining Time Next - same as SJF for non-preemptive demo
                processes.sort((a, b) => a.burstTime - b.burstTime);
                break;
            case "HRRN":
                // Highest Response Ratio Next - sort by response ratio
                processes.sort((a, b) => {
                    const ratioA = (currentTime - a.arrivalTime + a.burstTime) / a.burstTime;
                    const ratioB = (currentTime - b.arrivalTime + b.burstTime) / b.burstTime;
                    return ratioB - ratioA;
                });
                break;
            case "RR":
            case "MLF":
            case "LCFSPR":
                // Round Robin / Multi-Level Feedback / Last Come First Served Preemptive
                // For demo, use FCFS order
                processes.sort((a, b) => a.arrivalTime - b.arrivalTime);
                break;
        }

        for (const proc of processes) {
            const start = Math.max(time, proc.arrivalTime);
            const end = start + proc.burstTime;
            schedule.push({ processId: proc.id, start, end, color: proc.color });
            time = end;
        }

        return schedule;
    };

    const schedule = calculateSchedule();
    const totalTime = schedule.length > 0 ? schedule[schedule.length - 1].end : 14;

    // Animation
    useEffect(() => {
        if (!isPlaying) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        intervalRef.current = setInterval(() => {
            setCurrentTime((prev) => {
                if (prev >= totalTime) return 0;
                return prev + 0.1;
            });
        }, 100);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isPlaying, totalTime]);

    // Calculate metrics
    const calculateMetrics = () => {
        let totalWaiting = 0;
        let totalTurnaround = 0;

        for (const proc of SAMPLE_PROCESSES) {
            const scheduleEntry = schedule.find((s) => s.processId === proc.id);
            if (scheduleEntry) {
                const waitingTime = scheduleEntry.start - proc.arrivalTime;
                const turnaroundTime = scheduleEntry.end - proc.arrivalTime;
                totalWaiting += waitingTime;
                totalTurnaround += turnaroundTime;
            }
        }

        return {
            avgWaiting: (totalWaiting / SAMPLE_PROCESSES.length).toFixed(1),
            avgTurnaround: (totalTurnaround / SAMPLE_PROCESSES.length).toFixed(1),
        };
    };

    const metrics = calculateMetrics();

    // Find current running process
    const currentProcess = schedule.find(
        (s) => currentTime >= s.start && currentTime < s.end
    );

    return (
        <motion.section
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="glass rounded-2xl p-8 md:p-10"
        >
            <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">
                        <span className="text-gradient">Process Scheduling Simulation</span>
                    </h2>
                    <p className="text-muted-foreground/70 text-sm md:text-base">
                        Visualizing CPU scheduling algorithms in action
                    </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex flex-wrap gap-2 rounded-full border border-white/10 bg-background/40 p-1">
                        {(["FCFS", "SJF", "SRTN", "RR", "HRRN", "PRIONP", "MLF", "LCFSPR"] as const).map(
                            (alg) => (
                                <motion.button
                                    key={alg}
                                    onClick={() => {
                                        setStrategy(alg);
                                        setCurrentTime(0);
                                    }}
                                    className={`px-3 py-1 text-xs rounded-full transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2 ${strategy === alg
                                        ? "bg-foreground/10 text-foreground border border-foreground/20"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    title={
                                        alg === "FCFS"
                                            ? "First Come First Served"
                                            : alg === "SJF"
                                                ? "Shortest Job First"
                                                : alg === "SRTN"
                                                    ? "Shortest Remaining Time Next"
                                                    : alg === "RR"
                                                        ? "Round Robin"
                                                        : alg === "HRRN"
                                                            ? "Highest Response Ratio Next"
                                                            : alg === "PRIONP"
                                                                ? "Priority Non-Preemptive"
                                                                : alg === "MLF"
                                                                    ? "Multi-Level Feedback"
                                                                    : "Last Come First Served Preemptive"
                                    }
                                >
                                    {alg}
                                </motion.button>
                            )
                        )}
                    </div>
                    <motion.button
                        onClick={() => setCurrentTime(0)}
                        className="flex items-center gap-2 rounded-full border border-white/10 bg-background/40 px-4 py-2 hover:bg-background/60 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <RotateCcw className="w-4 h-4" />
                        <span className="text-sm">Reset</span>
                    </motion.button>
                    <motion.button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="flex items-center gap-2 rounded-full border border-white/10 bg-background/40 px-4 py-2 hover:bg-background/60 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isPlaying ? (
                            <>
                                <Pause className="w-4 h-4" />
                                <span className="text-sm">Pause</span>
                            </>
                        ) : (
                            <>
                                <Play className="w-4 h-4" />
                                <span className="text-sm">Play</span>
                            </>
                        )}
                    </motion.button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Process Table */}
                <div className="lg:col-span-1 space-y-4">
                    <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                        Process Queue
                    </p>
                    <div className="glass rounded-xl border border-white/10 p-4 space-y-2">
                        {SAMPLE_PROCESSES.map((proc) => {
                            const isRunning = currentProcess?.processId === proc.id;
                            const scheduleEntry = schedule.find((s) => s.processId === proc.id);
                            const isCompleted = scheduleEntry && currentTime >= scheduleEntry.end;

                            return (
                                <div
                                    key={proc.id}
                                    className={`flex items-center justify-between rounded-lg px-3 py-2 transition-all duration-300 ${isRunning
                                        ? "border-2 scale-[1.02]"
                                        : isCompleted
                                            ? "opacity-50 border border-white/5"
                                            : "border border-white/10"
                                        }`}
                                    style={{
                                        borderColor: isRunning ? proc.color : undefined,
                                        backgroundColor: isRunning ? `${proc.color}15` : "transparent",
                                    }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: proc.color }}
                                        />
                                        <span className="font-mono text-sm font-medium">{proc.id}</span>
                                    </div>
                                    <div className="text-right text-xs text-muted-foreground">
                                        <div>Arrival: {proc.arrivalTime}</div>
                                        <div>Burst: {proc.burstTime}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Metrics */}
                    <div className="glass rounded-xl border border-white/10 p-4 space-y-3">
                        <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-2">
                            Metrics
                        </p>
                        <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Avg Waiting Time</span>
                            <span className="font-mono font-bold">{metrics.avgWaiting}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Avg Turnaround</span>
                            <span className="font-mono font-bold">{metrics.avgTurnaround}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Current Time</span>
                            <span className="font-mono font-bold">{Math.floor(currentTime)}</span>
                        </div>
                    </div>
                </div>

                {/* Gantt Chart */}
                <div className="lg:col-span-2 space-y-4">
                    <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                        Gantt Chart
                    </p>
                    <div className="glass rounded-xl border border-white/10 p-4">
                        {/* Gantt bars */}
                        <div className="relative h-16 mb-4">
                            {schedule.map((entry, idx) => {
                                const left = (entry.start / totalTime) * 100;
                                const width = ((entry.end - entry.start) / totalTime) * 100;
                                const isActive = currentTime >= entry.start && currentTime < entry.end;
                                const isCompleted = currentTime >= entry.end;

                                return (
                                    <div
                                        key={idx}
                                        className={`absolute top-0 h-full rounded-lg flex items-center justify-center font-mono font-bold text-sm transition-all duration-300 ${isActive ? "ring-2 ring-white ring-offset-2 ring-offset-black" : ""
                                            }`}
                                        style={{
                                            left: `${left}%`,
                                            width: `${width}%`,
                                            backgroundColor: entry.color,
                                            opacity: isCompleted ? 1 : isActive ? 1 : 0.4,
                                        }}
                                    >
                                        {entry.processId}
                                    </div>
                                );
                            })}
                            {/* Current time indicator */}
                            <div
                                className="absolute top-0 w-0.5 h-full bg-white transition-all duration-100"
                                style={{ left: `${(currentTime / totalTime) * 100}%` }}
                            />
                        </div>

                        {/* Time axis */}
                        <div className="relative h-6 border-t border-white/10">
                            {Array.from({ length: Math.ceil(totalTime) + 1 }, (_, i) => (
                                <div
                                    key={i}
                                    className="absolute text-xs text-muted-foreground font-mono"
                                    style={{ left: `${(i / totalTime) * 100}%`, transform: "translateX(-50%)" }}
                                >
                                    {i}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Current Status */}
                    <div className="glass rounded-xl border border-white/10 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Currently Running</p>
                                <p className="text-xl font-bold font-mono">
                                    {currentProcess ? (
                                        <span style={{ color: currentProcess.color }}>
                                            {currentProcess.processId}
                                        </span>
                                    ) : (
                                        <span className="text-muted-foreground">Idle</span>
                                    )}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-muted-foreground mb-1">Strategy</p>
                                <p className="text-lg font-bold font-mono text-emerald-400">
                                    {strategy === "FCFS"
                                        ? "First Come First Served"
                                        : strategy === "SJF"
                                            ? "Shortest Job First"
                                            : strategy === "SRTN"
                                                ? "Shortest Remaining Time Next"
                                                : strategy === "RR"
                                                    ? "Round Robin"
                                                    : strategy === "HRRN"
                                                        ? "Highest Response Ratio Next"
                                                        : strategy === "PRIONP"
                                                            ? "Priority Non-Preemptive"
                                                            : strategy === "MLF"
                                                                ? "Multi-Level Feedback"
                                                                : "Last Come First Served Preemptive"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.section>
    );
};

export default ProcessSchedulingSimulation;
