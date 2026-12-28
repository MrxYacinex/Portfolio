import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

// File System Visualization Component
interface FileNode {
    name: string;
    type: "file" | "directory";
    size?: number;
    children?: FileNode[];
    inode?: number;
    blocks?: number[];
    permissions?: string;
    createdAt?: string;
}

const BLOCK_SIZE = 512; // Typical block size in bytes

const createInitialFS = (): FileNode => ({
    name: "/",
    type: "directory",
    inode: 1,
    permissions: "drwxr-xr-x",
    createdAt: "2024-01-01 10:00:00",
    children: [
        {
            name: "home",
            type: "directory",
            inode: 2,
            permissions: "drwxr-xr-x",
            createdAt: "2024-01-01 10:05:00",
            children: [
                {
                    name: "user.txt",
                    type: "file",
                    size: 1024,
                    inode: 5,
                    blocks: [10, 11],
                    permissions: "-rw-r--r--",
                    createdAt: "2024-01-01 10:10:00",
                },
                {
                    name: "config",
                    type: "directory",
                    inode: 6,
                    permissions: "drwxr-xr-x",
                    createdAt: "2024-01-01 10:15:00",
                    children: [],
                },
            ],
        },
        {
            name: "etc",
            type: "directory",
            inode: 3,
            permissions: "drwxr-xr-x",
            createdAt: "2024-01-01 10:20:00",
            children: [
                {
                    name: "config.txt",
                    type: "file",
                    size: 512,
                    inode: 7,
                    blocks: [12],
                    permissions: "-rw-r--r--",
                    createdAt: "2024-01-01 10:25:00",
                },
            ],
        },
        {
            name: "readme.txt",
            type: "file",
            size: 2048,
            inode: 4,
            blocks: [13, 14, 15, 16],
            permissions: "-rw-r--r--",
            createdAt: "2024-01-01 10:30:00",
        },
    ],
});

const FileSystemSimulation = () => {
    const [viewMode, setViewMode] = useState<"tree" | "inode" | "operations" | "blocks">("tree");
    const [selectedNode, setSelectedNode] = useState<FileNode | null>(null);
    const [operationLog, setOperationLog] = useState<string[]>([]);
    const [fsState, setFsState] = useState<FileNode>(createInitialFS());
    const [nextInode, setNextInode] = useState(8);
    const [usedBlocks, setUsedBlocks] = useState<Set<number>>(new Set([10, 11, 12, 13, 14, 15, 16]));

    const addLog = (message: string) => {
        setOperationLog((prev) => [message, ...prev].slice(0, 15));
    };

    // Helper to find and update node in tree
    const updateNodeInTree = (
        tree: FileNode,
        targetPath: string[],
        updater: (node: FileNode) => FileNode
    ): FileNode => {
        if (targetPath.length === 0) return updater(tree);
        if (!tree.children) return tree;

        return {
            ...tree,
            children: tree.children.map((child) =>
                child.name === targetPath[0]
                    ? updateNodeInTree(child, targetPath.slice(1), updater)
                    : child
            ),
        };
    };

    const findFreeBlocks = (numBlocks: number): number[] => {
        const free: number[] = [];
        for (let i = 0; i < 64 && free.length < numBlocks; i++) {
            if (!usedBlocks.has(i)) {
                free.push(i);
            }
        }
        return free;
    };

    const renderTree = (node: FileNode, depth = 0): JSX.Element => {
        const isSelected = selectedNode === node;
        const indent = depth * 20;

        return (
            <div key={node.name} className="select-none">
                <div
                    className={`flex items-center gap-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${isSelected
                        ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                        : "hover:bg-white/5 border border-transparent"
                        }`}
                    style={{ paddingLeft: `${indent + 8}px` }}
                    onClick={() => setSelectedNode(node)}
                >
                    {node.type === "directory" ? (
                        <span className="text-emerald-400">📁</span>
                    ) : (
                        <span className="text-blue-400">📄</span>
                    )}
                    <span className="font-mono text-sm">{node.name}</span>
                    {node.type === "file" && node.size && (
                        <span className="text-xs text-muted-foreground ml-auto">
                            {node.size} bytes
                        </span>
                    )}
                    {node.inode && (
                        <span className="text-xs text-muted-foreground">(inode: {node.inode})</span>
                    )}
                </div>
                {node.children &&
                    node.children.map((child) => (
                        <div key={child.name}>{renderTree(child, depth + 1)}</div>
                    ))}
            </div>
        );
    };

    // Real file system operations
    const createFile = (parentPath: string[], fileName: string, size: number) => {
        const numBlocks = Math.ceil(size / BLOCK_SIZE);
        const blocks = findFreeBlocks(numBlocks);

        if (blocks.length < numBlocks) {
            addLog(`[${new Date().toLocaleTimeString()}] ERROR: Not enough free blocks to create ${fileName}`);
            return;
        }

        const newFile: FileNode = {
            name: fileName,
            type: "file",
            size,
            inode: nextInode,
            blocks,
            permissions: "-rw-r--r--",
            createdAt: new Date().toLocaleString(),
        };

        setFsState((prev) => {
            const updated = updateNodeInTree(prev, parentPath, (node) => {
                if (node.type !== "directory") return node;
                const children = node.children || [];
                if (children.some((c) => c.name === fileName)) {
                    addLog(`[${new Date().toLocaleTimeString()}] ERROR: ${fileName} already exists`);
                    return node;
                }
                return {
                    ...node,
                    children: [...children, newFile],
                };
            });
            return updated;
        });

        setNextInode((prev) => prev + 1);
        setUsedBlocks((prev) => {
            const newSet = new Set(prev);
            blocks.forEach((b) => newSet.add(b));
            return newSet;
        });
        addLog(`[${new Date().toLocaleTimeString()}] CREATE: ${fileName} (${size} bytes, inode: ${newFile.inode}, blocks: ${blocks.join(", ")})`);
    };

    const deleteFile = (parentPath: string[], fileName: string) => {
        setFsState((prev) => {
            let deletedNode: FileNode | null = null;
            const updated = updateNodeInTree(prev, parentPath, (node) => {
                if (node.type !== "directory" || !node.children) return node;
                const fileToDelete = node.children.find((c) => c.name === fileName);
                if (fileToDelete) {
                    deletedNode = fileToDelete;
                    return {
                        ...node,
                        children: node.children.filter((c) => c.name !== fileName),
                    };
                }
                return node;
            });

            if (deletedNode && deletedNode.blocks) {
                setUsedBlocks((prev) => {
                    const newSet = new Set(prev);
                    deletedNode!.blocks!.forEach((b) => newSet.delete(b));
                    return newSet;
                });
                addLog(`[${new Date().toLocaleTimeString()}] DELETE: ${fileName} (freed blocks: ${deletedNode.blocks.join(", ")})`);
            } else {
                addLog(`[${new Date().toLocaleTimeString()}] ERROR: ${fileName} not found`);
            }

            if (selectedNode && deletedNode && selectedNode.name === fileName) {
                setSelectedNode(null);
            }

            return updated;
        });
    };

    const createDirectory = (parentPath: string[], dirName: string) => {
        const newDir: FileNode = {
            name: dirName,
            type: "directory",
            inode: nextInode,
            children: [],
            permissions: "drwxr-xr-x",
            createdAt: new Date().toLocaleString(),
        };

        setFsState((prev) => {
            const updated = updateNodeInTree(prev, parentPath, (node) => {
                if (node.type !== "directory") return node;
                const children = node.children || [];
                if (children.some((c) => c.name === dirName)) {
                    addLog(`[${new Date().toLocaleTimeString()}] ERROR: ${dirName} already exists`);
                    return node;
                }
                return {
                    ...node,
                    children: [...children, newDir],
                };
            });
            return updated;
        });

        setNextInode((prev) => prev + 1);
        addLog(`[${new Date().toLocaleTimeString()}] MKDIR: ${dirName}/ (inode: ${newDir.inode})`);
    };

    const writeFile = (parentPath: string[], fileName: string, bytesToWrite: number) => {
        setFsState((prev) => {
            let fileNode: FileNode | null = null;
            const updated = updateNodeInTree(prev, parentPath, (node) => {
                if (node.type !== "directory" || !node.children) return node;
                return {
                    ...node,
                    children: node.children.map((child) => {
                        if (child.name === fileName && child.type === "file") {
                            const newSize = (child.size || 0) + bytesToWrite;
                            const currentBlocks = child.blocks || [];
                            const neededBlocks = Math.ceil(newSize / BLOCK_SIZE);
                            const additionalBlocks = findFreeBlocks(neededBlocks - currentBlocks.length);

                            if (additionalBlocks.length < neededBlocks - currentBlocks.length) {
                                addLog(`[${new Date().toLocaleTimeString()}] ERROR: Not enough free blocks to write to ${fileName}`);
                                return child;
                            }

                            const allBlocks = [...currentBlocks, ...additionalBlocks];
                            fileNode = {
                                ...child,
                                size: newSize,
                                blocks: allBlocks,
                            };

                            setUsedBlocks((prev) => {
                                const newSet = new Set(prev);
                                additionalBlocks.forEach((b) => newSet.add(b));
                                return newSet;
                            });

                            // Update selectedNode if this file is selected
                            if (selectedNode && selectedNode.name === fileName && selectedNode.inode === child.inode) {
                                setSelectedNode(fileNode);
                            }

                            addLog(`[${new Date().toLocaleTimeString()}] WRITE: ${fileName} (+${bytesToWrite} bytes, new size: ${newSize}, blocks: ${allBlocks.join(", ")})`);
                            return fileNode;
                        }
                        return child;
                    }),
                };
            });

            if (!fileNode) {
                addLog(`[${new Date().toLocaleTimeString()}] ERROR: ${fileName} not found`);
            }

            return updated;
        });
    };

    const readFile = (parentPath: string[], fileName: string) => {
        let found = false;
        const findFile = (node: FileNode, path: string[]): FileNode | null => {
            if (path.length === 0) return null;
            if (!node.children) return null;
            const child = node.children.find((c) => c.name === path[0]);
            if (!child) return null;
            if (path.length === 1 && child.name === fileName && child.type === "file") {
                found = true;
                return child;
            }
            return findFile(child, path.slice(1));
        };

        const file = findFile(fsState, parentPath);
        if (found && file) {
            addLog(`[${new Date().toLocaleTimeString()}] READ: ${fileName} (${file.size} bytes, inode: ${file.inode})`);
        } else {
            addLog(`[${new Date().toLocaleTimeString()}] ERROR: ${fileName} not found`);
        }
    };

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
                        <span className="text-gradient">File System Visualization</span>
                    </h2>
                    <p className="text-muted-foreground/70 text-sm md:text-base">
                        Interactive file system structure and operations
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <motion.button
                        onClick={() => {
                            setFsState(createInitialFS());
                            setNextInode(8);
                            setUsedBlocks(new Set([10, 11, 12, 13, 14, 15, 16]));
                            setOperationLog([]);
                            setSelectedNode(null);
                            addLog(`[${new Date().toLocaleTimeString()}] RESET: File system restored to initial state`);
                        }}
                        className="flex items-center gap-2 rounded-full border border-white/10 bg-background/40 px-4 py-2 hover:bg-background/60 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <RotateCcw className="w-4 h-4" />
                        <span className="text-sm">Reset</span>
                    </motion.button>
                    <div className="flex rounded-full border border-white/10 bg-background/40 p-1">
                        <button
                            onClick={() => setViewMode("tree")}
                            className={`px-4 py-2 text-sm rounded-full transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2 ${viewMode === "tree"
                                ? "bg-foreground/10 text-foreground border border-foreground/20"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            Tree
                        </button>
                        <button
                            onClick={() => setViewMode("inode")}
                            className={`px-4 py-2 text-sm rounded-full transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2 ${viewMode === "inode"
                                ? "bg-foreground/10 text-foreground border border-foreground/20"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            Inode
                        </button>
                        <button
                            onClick={() => setViewMode("operations")}
                            className={`px-4 py-2 text-sm rounded-full transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2 ${viewMode === "operations"
                                ? "bg-foreground/10 text-foreground border border-foreground/20"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            Operations
                        </button>
                    </div>
                </div>
            </div>

            {viewMode === "tree" && (
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
                        <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                            Directory Tree
                        </p>
                        <div className="glass rounded-xl border border-white/10 p-6 max-h-[500px] overflow-y-auto">
                            {renderTree(fsState)}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                            Selected Node Info
                        </p>
                        <div className="glass rounded-xl border border-white/10 p-6">
                            {selectedNode ? (
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Name</p>
                                        <p className="font-mono font-bold text-lg">{selectedNode.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground mb-1">Type</p>
                                        <p className="font-mono">
                                            {selectedNode.type === "directory" ? "Directory" : "File"}
                                        </p>
                                    </div>
                                    {selectedNode.inode && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Inode Number</p>
                                            <p className="font-mono">{selectedNode.inode}</p>
                                        </div>
                                    )}
                                    {selectedNode.size && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Size</p>
                                            <p className="font-mono">{selectedNode.size} bytes</p>
                                        </div>
                                    )}
                                    {selectedNode.children && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">
                                                Children
                                            </p>
                                            <p className="font-mono">{selectedNode.children.length} items</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-muted-foreground">Select a node to view details</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {viewMode === "inode" && (
                <div className="space-y-4">
                    <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                        Inode Structure
                    </p>
                    <div className="glass rounded-xl border border-white/10 p-6">
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            {selectedNode && selectedNode.inode ? (
                                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
                                    <p className="text-xs text-muted-foreground mb-2">Inode #{selectedNode.inode}</p>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Type:</span>
                                            <span className="font-mono">
                                                {selectedNode.type === "directory" ? "DIR" : "FILE"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Size:</span>
                                            <span className="font-mono">{selectedNode.size || 0} bytes</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Blocks:</span>
                                            <span className="font-mono">
                                                {selectedNode.blocks
                                                    ? `${selectedNode.blocks.length} (${selectedNode.blocks.join(", ")})`
                                                    : "0"}
                                            </span>
                                        </div>
                                        {selectedNode.blocks && selectedNode.blocks.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-white/10">
                                                <p className="text-xs text-muted-foreground mb-2">Block Allocation:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {selectedNode.blocks.map((block) => (
                                                        <span
                                                            key={block}
                                                            className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-mono"
                                                        >
                                                            {block}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Links:</span>
                                            <span className="font-mono">1</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-muted-foreground col-span-full">
                                    Select a file or directory to view its inode structure
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {viewMode === "operations" && (
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
                        <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                            File Operations
                        </p>
                        <div className="glass rounded-xl border border-white/10 p-4 space-y-3">
                            <motion.button
                                onClick={() => {
                                    const fileName = `newfile_${Date.now()}.txt`;
                                    createFile([], fileName, 1024);
                                }}
                                className="w-full text-left px-4 py-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <span className="text-emerald-400">+</span> Create File (1024 bytes)
                            </motion.button>
                            <motion.button
                                onClick={() => {
                                    const fileName = "readme.txt";
                                    readFile([], fileName);
                                }}
                                className="w-full text-left px-4 py-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <span className="text-blue-400">→</span> Read File (readme.txt)
                            </motion.button>
                            <motion.button
                                onClick={() => {
                                    const fileName = "user.txt";
                                    writeFile(["home"], fileName, 512);
                                }}
                                className="w-full text-left px-4 py-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <span className="text-cyan-400">✎</span> Write File (+512 bytes to user.txt)
                            </motion.button>
                            <motion.button
                                onClick={() => {
                                    const fileName = "config.txt";
                                    deleteFile(["etc"], fileName);
                                }}
                                className="w-full text-left px-4 py-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <span className="text-red-400">×</span> Delete File (config.txt)
                            </motion.button>
                            <motion.button
                                onClick={() => {
                                    const dirName = `newdir_${Date.now()}`;
                                    createDirectory([], dirName);
                                }}
                                className="w-full text-left px-4 py-3 rounded-lg border border-white/10 hover:bg-white/5 transition-colors cursor-hover focus:outline-none focus:ring-2 focus:ring-foreground focus:ring-offset-2"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <span className="text-emerald-400">📁</span> Create Directory
                            </motion.button>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <p className="text-xs font-medium tracking-[0.3em] uppercase text-muted-foreground/60 mb-4">
                            Operation Log
                        </p>
                        <div className="glass rounded-xl border border-white/10 p-4 max-h-[400px] overflow-y-auto">
                            <div className="space-y-2 font-mono text-sm">
                                {operationLog.length > 0 ? (
                                    operationLog.map((log, idx) => (
                                        <div key={idx} className="text-muted-foreground py-1 border-b border-white/5">
                                            {log}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground">No operations yet. Try an operation!</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </motion.section>
    );
};

export default FileSystemSimulation;
