import { lazy, Suspense, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { profile } from "@/data/profile";
import { projectsData } from "@/data/projects";
import { useScrollToHash } from "@/hooks/use-scroll-to-hash";
import NotFound from "@/pages/NotFound";

const demos: Record<string, ReturnType<typeof lazy>> = {
  "crater-rover": lazy(() => import("@/components/YardMap")),
  "triple-pendulum": lazy(() => import("@/components/Pendulum")),
  "eth-algorithms": lazy(() => import("@/components/project/AlgorithmsDemo")),
  "system-programming": lazy(() => import("@/components/project/SchedulerDemo")),
};

const ProjectDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  useScrollToHash();

  const pages = projectsData.filter((p) => p.content);
  const index = pages.findIndex((p) => p.slug === slug);
  const project = pages[index];

  useEffect(() => {
    if (!project) return;
    document.title = `${project.title}, ${profile.name}`;
    return () => { document.title = profile.name; };
  }, [project]);

  if (!project) {
    return <NotFound title="This project doesn't exist" text="The link may be outdated. All projects are listed on the home page." />;
  }

  const { content } = project;
  const Demo = demos[project.slug];
  const next = pages[(index + 1) % pages.length];
  const facts = [
    ["Role", project.role],
    ["Award", project.award],
    ["Year", project.year],
    ["Built with", project.stack.join(", ")],
  ].filter(([, v]) => v);

  return (
    <>
      <Header />
      <main id="main" className="page pb-24 pt-6 md:pt-12">
        <Link to="/#work" className="link font-medium">All projects</Link>
        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[8fr_4fr]">
          <div>
            <h1 className="max-w-[20ch] text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">{project.title}</h1>
            <p className="mt-6 max-w-prose text-lg text-muted sm:text-xl sm:leading-relaxed">{project.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveLink && (
                <>
                  <a href="/numcs-quest/en.html" className="btn-sign">Play in English</a>
                  <a href={project.liveLink} className="btn-line">Auf Deutsch spielen</a>
                </>
              )}
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" className="btn-line">Code on GitHub</a>
              )}
            </div>
          </div>
          <dl className="space-y-4 border-t-2 border-ink pt-5 lg:self-end">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {project.slug === "numcs-quest" && (
          <img src="/numcs-quest/preview.webp" width={1920} height={1200} alt="NumCS Quest home screen with the map of eleven worlds" className="mt-14 h-auto w-full rounded-md" />
        )}
        {project.slug === "crater-rover" && Demo && (
          <div className="mx-auto mt-14 max-w-5xl"><Suspense fallback={null}><Demo /></Suspense></div>
        )}

        <p className="mt-16 max-w-[44rem] text-lg leading-relaxed">{content!.overview}</p>
        {content!.parts.length > 0 && (
          <div className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {content!.parts.map((part) => (
              <section key={part.title}>
                <h2 className="text-xl font-semibold leading-snug sm:text-2xl">{part.title}</h2>
                <p className="mt-3 max-w-prose text-muted">{part.text}</p>
              </section>
            ))}
          </div>
        )}
        {project.slug === "crater-rover" && (
          <figure className="mx-auto mt-16 max-w-5xl">
            <img src="/yard/slope.webp" width={1440} height={987} loading="lazy" alt="Slope map of the same terrain" className="h-auto w-full" />
            <figcaption className="mt-3 text-[0.9375rem] text-muted">Slope of the same terrain. Red is steeper than the 20° limit.</figcaption>
          </figure>
        )}
        {content!.result && (
          <section className="mt-16 bg-sage p-6 sm:p-10">
            <h2 className="text-xl font-semibold sm:text-2xl">Result</h2>
            <p className="mt-3 max-w-[44rem] text-lg">{content!.result}</p>
            {content!.source && (
              <p className="mt-4">
                <a href={content!.source.href} target="_blank" rel="noopener noreferrer" className="link font-medium">{content!.source.label}</a>
              </p>
            )}
          </section>
        )}
        {project.slug !== "crater-rover" && Demo && (
          <div className={project.slug === "triple-pendulum" ? "mt-16 max-w-xl" : "mt-16"}>
            <Suspense fallback={null}><Demo /></Suspense>
            {project.slug === "triple-pendulum" && (
              <p className="mt-3 text-[0.9375rem] text-muted">The easy version: three rods hanging down, using the simplified model from the repository.</p>
            )}
          </div>
        )}

        <p className="mt-20 border-t border-rule pt-6 text-lg">
          Next project: <Link to={`/projects/${next.slug}`} className="link font-semibold">{next.title}</Link>
        </p>
      </main>
      <Footer />
    </>
  );
};

export default ProjectDetail;
