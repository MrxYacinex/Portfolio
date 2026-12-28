import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, Copy, Check } from "lucide-react";
import { createPortal } from "react-dom";
import Prism from "prismjs";
import "prismjs/components/prism-java";
import type { AlgorithmData } from "@/data/algorithms";

// Algorithm Modal Component - Complete Rework
interface AlgorithmModalProps {
    algorithm: AlgorithmData | null;
    isOpen: boolean;
    onClose: () => void;
}

const AlgorithmModal = ({ algorithm, isOpen, onClose }: AlgorithmModalProps) => {
    const [copied, setCopied] = useState(false);
    const [array, setArray] = useState<number[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const codeRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (algorithm?.visualizationType === "sorting" || algorithm?.visualizationType === "search") {
            setArray([64, 34, 25, 12, 22, 11, 90, 5]);
            setCurrentStep(0);
        }
    }, [algorithm]);

    // State to store highlighted code HTML
    const [highlightedCode, setHighlightedCode] = useState<string>("");

    // Apply syntax highlighting when algorithm changes
    useEffect(() => {
        if (algorithm?.code && isOpen) {
            try {
                // Use Prism.highlight to highlight the code string directly
                const highlighted = Prism.highlight(algorithm.code, Prism.languages.java, 'java');
                setHighlightedCode(highlighted);
            } catch (error) {
                console.error('Prism highlighting error:', error);
                setHighlightedCode(algorithm.code);
            }
        } else {
            setHighlightedCode("");
        }
    }, [algorithm, isOpen]);

    // Handle ESC key and prevent body scroll when modal opens
    useEffect(() => {
        if (isOpen) {
            const handleEscape = (e: KeyboardEvent) => {
                if (e.key === "Escape") {
                    onClose();
                }
            };
            
            document.addEventListener("keydown", handleEscape);
            // Prevent body scroll when modal is open
            const originalOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            
            return () => {
                document.removeEventListener("keydown", handleEscape);
                document.body.style.overflow = originalOverflow;
            };
        }
    }, [isOpen, onClose]);

    const handleCopy = () => {
        if (algorithm?.code) {
            navigator.clipboard.writeText(algorithm.code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const renderVisualization = () => {
        if (!algorithm?.visualizationType) return null;

        switch (algorithm.visualizationType) {
            case "sorting":
            case "search":
                return (
                    <div className="space-y-4">
                        <div className="flex items-end gap-2 h-32 justify-center">
                            {array.map((value, idx) => (
                                <motion.div
                                    key={idx}
                                    className="bg-emerald-500/80 rounded-t text-xs text-background font-mono px-2 flex items-end justify-center min-w-[40px]"
                                    style={{ height: `${(value / 100) * 120}px` }}
                                    animate={{
                                        backgroundColor: currentStep === idx ? "rgba(16, 185, 129, 1)" : "rgba(16, 185, 129, 0.5)",
                                        scale: currentStep === idx ? 1.1 : 1,
                                    }}
                                    transition={{ duration: 0.3 }}
                                >
                                    {value}
                                </motion.div>
                            ))}
                        </div>
                        <div className="text-center">
                            <motion.button
                                onClick={() => {
                                    setIsAnimating(true);
                                    let step = 0;
                                    const interval = setInterval(() => {
                                        setCurrentStep(step);
                                        step++;
                                        if (step >= array.length) {
                                            clearInterval(interval);
                                            setIsAnimating(false);
                                            setCurrentStep(0);
                                        }
                                    }, 500);
                                }}
                                disabled={isAnimating}
                                className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-colors cursor-hover disabled:opacity-50"
                            >
                                {isAnimating ? "Animating..." : "Animate"}
                            </motion.button>
                        </div>
                    </div>
                );
            case "graph":
                return (
                    <div className="flex items-center justify-center h-32">
                        <div className="text-muted-foreground/60 text-sm">
                            Graph visualization coming soon
                        </div>
                    </div>
                );
            case "tree":
                return (
                    <div className="flex items-center justify-center h-32">
                        <div className="text-muted-foreground/60 text-sm">
                            Tree visualization coming soon
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    if (!isOpen || !algorithm) return null;

    const modalContent = (
        <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
            style={{ 
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 9999,
                pointerEvents: 'auto'
            }}
        >
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                style={{ position: 'absolute', pointerEvents: 'auto' }}
            />
            
            {/* Modal Container - Centered */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-6xl max-h-[90vh] glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col"
                style={{
                    position: 'relative',
                    zIndex: 10000
                }}
            >
                {/* Header */}
                <div className="flex items-start justify-between p-6 border-b border-white/10 bg-background/90 backdrop-blur-sm shrink-0">
                    <div className="flex-1">
                        <h2 className="font-display text-2xl md:text-3xl font-bold mb-2">
                            <span className="text-gradient">{algorithm.name}</span>
                        </h2>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <span className="font-mono text-emerald-400">{algorithm.complexity}</span>
                            <span>•</span>
                            <span>{algorithm.description}</span>
                        </div>
                    </div>
                    <motion.button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground shrink-0 ml-4"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        aria-label="Close modal"
                    >
                        <X className="w-5 h-5" />
                    </motion.button>
                </div>

                {/* Content - Scrollable */}
                <div className="overflow-y-auto flex-1 p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Code Section */}
                        <div className="glass rounded-xl border border-white/10 p-4 flex flex-col h-full">
                            <div className="flex items-center justify-between mb-4 shrink-0">
                                <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
                                    Code
                                </h3>
                                <motion.button
                                    onClick={handleCopy}
                                    className="flex items-center gap-2 px-3 py-1.5 text-xs bg-background/60 hover:bg-background/80 rounded-lg transition-colors cursor-hover"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-3 h-3" />
                                            Copied
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3 h-3" />
                                            Copy
                                        </>
                                    )}
                                </motion.button>
                            </div>
                            <div className="relative overflow-hidden rounded-lg border border-white/5 bg-[#1e1e1e] flex-1 min-h-0">
                                <pre 
                                    className="language-java text-xs md:text-sm p-4 m-0 h-full overflow-x-auto overflow-y-auto"
                                    style={{
                                        wordBreak: "normal",
                                        whiteSpace: "pre",
                                        tabSize: 4,
                                        overflowWrap: "normal",
                                        backgroundColor: "#1e1e1e",
                                        fontFamily: "'Courier New', Consolas, Monaco, monospace"
                                    }}
                                >
                                    <code 
                                        ref={codeRef} 
                                        className="language-java"
                                        dangerouslySetInnerHTML={{ __html: highlightedCode || algorithm?.code || "" }}
                                    />
                                </pre>
                            </div>
                        </div>

                        {/* Visualization Section */}
                        <div className="glass rounded-xl border border-white/10 p-4">
                            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">
                                Visualization
                            </h3>
                            {renderVisualization()}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );

    // Use portal only if document.body exists
    if (typeof document !== 'undefined' && document.body) {
        return createPortal(modalContent, document.body);
    }
    
    // Fallback: render normally if portal not available
    return modalContent;
};

export default AlgorithmModal;
