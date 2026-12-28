import { lazy, Suspense, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Github, Play } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { projectsData } from "@/data/projects";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

// Only two projects have interactive demos, so load them on demand.
const RuntimeSimulation = lazy(() => import("@/components/project/RuntimeSimulation"));
const AlgorithmsOverview = lazy(() => import("@/components/project/AlgorithmsOverview"));
const FileSystemSimulation = lazy(() => import("@/components/project/FileSystemSimulation"));
const ProcessSchedulingSimulation = lazy(() => import("@/components/project/ProcessSchedulingSimulation"));

const ProjectDetail = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }, [slug]);

    const project = projectsData.find((p) => p.slug === slug);

    if (!project) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <main className="mx-auto flex min-h-[70vh] max-w-5xl flex-col items-start justify-center px-5">
                    <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">This project doesn't exist</h1>
                    <p className="mt-4 text-muted-foreground">The link may be outdated. All projects are listed on the home page.</p>
                    <button
                        onClick={() => navigate("/#work")}
                        className="mt-8 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
                    >
                        Show all projects
                    </button>
                </main>
                <Footer />
            </div>
        );
    }

    const c = project.content;
    const isGame = project.slug === "numcs-quest";

    return (
        <div className="min-h-screen bg-background overflow-x-hidden">
            <Navbar />
            <main className="mx-auto max-w-5xl px-5 pb-24 pt-28 md:pt-36">
                <button
                    onClick={() => navigate("/#work")}
                    className="group mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                    All projects
                </button>

                <motion.header
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                    <p className="text-sm text-muted-foreground">{project.category}</p>
                    <h1 className="mt-3 max-w-[18ch] font-display text-4xl font-bold leading-[1.05] tracking-[-0.02em] md:text-6xl">
                        {project.title}
                    </h1>
                    {project.award && <p className="mt-5 text-base font-medium text-foreground/90">{project.award}</p>}
                    <p className="mt-6 max-w-[40rem] text-lg leading-relaxed text-muted-foreground">{project.description}</p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        {project.liveLink && (
                            <a
                                href={project.liveLink}
                                className="inline-flex items-center gap-2.5 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
                            >
                                {isGame ? <Play className="h-4 w-4 fill-current" /> : <ExternalLink className="h-4 w-4" />}
                                {isGame ? "Play in your browser" : "Open live demo"}
                            </a>
                        )}
                        {project.link && project.link !== "#" && (
                            <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-semibold transition-colors ${project.liveLink ? "border border-white/15 hover:border-white/40" : "bg-foreground text-background hover:opacity-90"}`}
                            >
                                <Github className="h-4 w-4" />
                                View on GitHub
                            </a>
                        )}
                    </div>
                    <p className="mt-6 text-sm text-muted-foreground/80">{project.tech.join(", ")}</p>
                </motion.header>

                {isGame && (
                    <a href={project.liveLink} className="mt-12 block overflow-hidden rounded-lg border border-white/10" aria-label="Play NumCS Quest">
                        <img src="/numcs-quest/preview.webp" width={1920} height={1200} alt="NumCS Quest home screen" className="block h-auto w-full" />
                    </a>
                )}

                {c?.overview && (
                    <section className="mt-16 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-[12rem_1fr]">
                        <h2 className="font-display text-lg font-semibold">Overview</h2>
                        <p className="max-w-[42rem] leading-relaxed text-muted-foreground">{c.overview}</p>
                    </section>
                )}
                {c?.challenges && c?.solutions && (
                    <section className="mt-12 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-[12rem_1fr]">
                        <h2 className="font-display text-lg font-semibold">Problems and how I solved them</h2>
                        <ul className="max-w-[42rem] space-y-6">
                            {c.challenges.map((ch, i) => (
                                <li key={ch}>
                                    <p className="font-medium text-foreground/90">{ch}</p>
                                    {c.solutions![i] && <p className="mt-1.5 leading-relaxed text-muted-foreground">{c.solutions![i]}</p>}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {c?.results && (
                    <section className="mt-12 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-[12rem_1fr]">
                        <h2 className="font-display text-lg font-semibold">Result</h2>
                        <p className="max-w-[42rem] leading-relaxed text-muted-foreground">{c.results}</p>
                    </section>
                )}

                {project.slug === "eth-algorithms" && (
                    <div className="mt-16 space-y-16">
                        <Suspense fallback={null}>
                            <RuntimeSimulation />
                            <AlgorithmsOverview />
                        </Suspense>
                    </div>
                )}
                {project.slug === "system-programming" && (
                    <div className="mt-16 space-y-8">
                        <Suspense fallback={null}>
                            <FileSystemSimulation />
                            <ProcessSchedulingSimulation />
                        </Suspense>
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
};

export default ProjectDetail;
