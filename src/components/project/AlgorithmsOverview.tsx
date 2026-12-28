import { useState } from "react";
import { motion } from "framer-motion";
import { Code2, Zap, Network, Layers } from "lucide-react";
import AlgorithmModal from "@/components/project/AlgorithmModal";
import { algorithmDataMap, type AlgorithmData } from "@/data/algorithms";

// Algorithms Overview Component for ETH Algorithms project
const AlgorithmsOverview = () => {
    const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const algorithmCategories = [
        {
            name: "Basics & Arithmetic",
            icon: Code2,
            color: "emerald",
            algorithms: [
                { name: "Karatsuba", complexity: "O(n^1.585)", description: "Fast multiplication for large numbers" },
                { name: "Celebrity Problem", complexity: "O(n)", description: "Finding a person known by everyone" },
                { name: "Pasture Break", complexity: "O(d)", description: "Nearsighted Cow search" },
            ]
        },
        {
            name: "Search & Selection",
            icon: Zap,
            color: "blue",
            algorithms: [
                { name: "Linear Search", complexity: "O(n)", description: "Simple iteration through elements" },
                { name: "Binary Search", complexity: "O(log n)", description: "Divide & Conquer on sorted arrays" },
                { name: "QuickSelect", complexity: "O(n)", description: "Find k-th smallest element" },
                { name: "Median of Medians", complexity: "O(n)", description: "Deterministic pivot selection" },
            ]
        },
        {
            name: "Sorting",
            icon: Layers,
            color: "cyan",
            algorithms: [
                { name: "Bubble Sort", complexity: "O(n²)", description: "Simple swapping of adjacent elements" },
                { name: "Insertion Sort", complexity: "O(n²)", description: "Efficient for small/nearly sorted data" },
                { name: "Selection Sort", complexity: "O(n²)", description: "Selects minimum element repeatedly" },
                { name: "Merge Sort", complexity: "O(n log n)", description: "Stable Divide & Conquer" },
                { name: "Quick Sort", complexity: "O(n log n)", description: "Divide & Conquer with random pivot" },
                { name: "Heap Sort", complexity: "O(n log n)", description: "Uses Binary Heap structure" },
                { name: "Bucket Sort", complexity: "O(n+k)", description: "Distributes elements into buckets" },
            ]
        },
        {
            name: "Graph Algorithms",
            icon: Network,
            color: "amber",
            algorithms: [
                { name: "BFS", complexity: "O(V + E)", description: "Breadth-First Search traversal" },
                { name: "DFS", complexity: "O(V + E)", description: "Depth-First Search traversal" },
                { name: "Dijkstra", complexity: "O(E log V)", description: "Shortest path with non-negative weights" },
                { name: "Bellman-Ford", complexity: "O(V·E)", description: "Handles negative weights" },
                { name: "Floyd-Warshall", complexity: "O(V³)", description: "All-pairs shortest paths" },
                { name: "Euler Tour", complexity: "O(E)", description: "Visits every edge exactly once" },
            ]
        },
        {
            name: "Dynamic Programming",
            icon: Code2,
            color: "purple",
            algorithms: [
                { name: "Fibonacci", complexity: "O(n)", description: "Memoization / Tabulation" },
                { name: "Max Subarray", complexity: "O(n)", description: "Maximum sum contiguous subarray" },
                { name: "LCS", complexity: "O(m·n)", description: "Longest Common Subsequence" },
                { name: "Edit Distance", complexity: "O(m·n)", description: "Levenshtein Distance" },
                { name: "Knapsack (0/1)", complexity: "O(n·W)", description: "Maximize value with weight limit" },
                { name: "LIS", complexity: "O(n²)", description: "Longest Increasing Subsequence" },
                { name: "Subset Sum", complexity: "O(n·S)", description: "Subset summing to target S" },
                { name: "Matrix Chain", complexity: "O(n³)", description: "Optimal matrix multiplication order" },
                { name: "Jump Game", complexity: "O(n)", description: "Minimum jumps to reach end" },
            ]
        },
        {
            name: "Data Structures",
            icon: Layers,
            color: "emerald",
            algorithms: [
                { name: "Stack", complexity: "O(1)", description: "LIFO (Last In First Out)" },
                { name: "Queue", complexity: "O(1)", description: "FIFO (First In First Out)" },
                { name: "Binary Search Tree", complexity: "O(log n)", description: "Search, Insert, Delete operations" },
                { name: "Min-Heap (PQ)", complexity: "O(log n)", description: "Priority Queue implementation" },
                { name: "Union Find", complexity: "O(α(n))", description: "Path Compression & Union by Rank" },
                { name: "2-3 Tree", complexity: "O(log n)", description: "Balanced Tree Structure" },
            ]
        },
    ];

    const colorMap: Record<string, string> = {
        emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
        blue: "text-blue-400 border-blue-500/20 bg-blue-500/5",
        cyan: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
        amber: "text-amber-400 border-amber-500/20 bg-amber-500/5",
        purple: "text-purple-400 border-purple-500/20 bg-purple-500/5",
    };

    return (
        <motion.section
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="glass rounded-2xl p-8 md:p-10"
        >
            <div className="mb-8">
                <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">
                    <span className="text-gradient">Algorithm Categories</span>
                </h2>
                <p className="text-muted-foreground/70 text-sm md:text-base">
                    Comprehensive collection of algorithms and data structures organized by category
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {algorithmCategories.map((category, idx) => {
                    const Icon = category.icon;
                    return (
                        <motion.div
                            key={category.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className="glass rounded-xl border border-white/10 p-6 hover:border-white/20 transition-all cursor-hover"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className={`p-2 rounded-lg border ${colorMap[category.color]}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <h3 className="font-display text-xl font-bold">{category.name}</h3>
                            </div>
                            
                            <div className="space-y-3">
                                {category.algorithms.map((alg, algIdx) => {
                                    const algorithmData = algorithmDataMap[alg.name];
                                    const hasDetails = !!algorithmData;
                                    return (
                                        <motion.div
                                            key={algIdx}
                                            onClick={() => {
                                                if (hasDetails) {
                                                    setSelectedAlgorithm(algorithmData);
                                                    setIsModalOpen(true);
                                                }
                                            }}
                                            className={`p-3 rounded-lg border border-white/5 bg-background/40 transition-all ${
                                                hasDetails 
                                                    ? "hover:bg-background/60 hover:border-white/10 cursor-hover" 
                                                    : "opacity-60"
                                            }`}
                                            whileHover={hasDetails ? { scale: 1.02 } : {}}
                                            whileTap={hasDetails ? { scale: 0.98 } : {}}
                                        >
                                            <div className="flex items-start justify-between gap-2 mb-1">
                                                <span className="font-mono font-semibold text-sm text-foreground/90">
                                                    {alg.name}
                                                </span>
                                                <span className="font-mono text-xs text-emerald-400/80 whitespace-nowrap">
                                                    {alg.complexity}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground/70 leading-relaxed">
                                                {alg.description}
                                            </p>
                                            {hasDetails && (
                                                <p className="text-xs text-emerald-400/60 mt-2">
                                                    Click to view code & visualization →
                                                </p>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Repository Stats */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="mt-12 glass rounded-xl border border-white/10 p-6"
            >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                        <div className="font-display text-3xl font-bold text-foreground mb-1">50+</div>
                        <div className="text-xs text-muted-foreground/70 uppercase tracking-wider">Algorithms</div>
                    </div>
                    <div className="text-center">
                        <div className="font-display text-3xl font-bold text-foreground mb-1">6</div>
                        <div className="text-xs text-muted-foreground/70 uppercase tracking-wider">Categories</div>
                    </div>
                    <div className="text-center">
                        <div className="font-display text-3xl font-bold text-foreground mb-1">Java</div>
                        <div className="text-xs text-muted-foreground/70 uppercase tracking-wider">Language</div>
                    </div>
                    <div className="text-center">
                        <div className="font-display text-3xl font-bold text-foreground mb-1">ETH</div>
                        <div className="text-xs text-muted-foreground/70 uppercase tracking-wider">Curriculum</div>
                    </div>
                </div>
            </motion.div>

            {/* Algorithm Modal */}
            <AlgorithmModal
                algorithm={selectedAlgorithm}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setTimeout(() => setSelectedAlgorithm(null), 300);
                }}
            />
        </motion.section>
    );
};

export default AlgorithmsOverview;
