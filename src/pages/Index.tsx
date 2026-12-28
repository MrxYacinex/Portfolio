import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import { profile } from "@/data/profile";
import { projectHref, projectsData, type Project } from "@/data/projects";
import { useScrollToHash } from "@/hooks/use-scroll-to-hash";

const ProjectTile = ({ p, size }: { p: Project; size: "lead" | "large" | "small" }) => {
  const href = projectHref(p);
  const lead = size === "lead";
  const image = (
    <span className="block overflow-hidden bg-ink">
      <img
        src={`/work/${p.slug}.webp`}
        srcSet={`/work/${p.slug}-s.webp ${lead ? 1000 : 640}w, /work/${p.slug}.webp ${lead ? 2000 : 1280}w`}
        sizes={lead ? "(min-width: 84rem) 78rem, 100vw" : size === "large" ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
        width={lead ? 2000 : 1280}
        height={lead ? 1125 : 960}
        loading="lazy"
        alt={p.alt}
        className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.025] ${lead ? "aspect-[4/3] sm:aspect-[2/1]" : "aspect-[4/3]"}`}
      />
    </span>
  );
  const title = <span className="decoration-rust decoration-2 underline-offset-4 group-hover:underline">{p.title}</span>;
  const wrap = (children: React.ReactNode, props: { className?: string; tabIndex?: number; "aria-hidden"?: boolean } = {}) =>
    !href ? children
      : href.startsWith("/") ? <Link to={href} {...props}>{children}</Link>
      : <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>;

  return (
    <article className={href && "group"}>
      {wrap(image, { className: "block", tabIndex: -1, "aria-hidden": true })}
      <div className={`mt-5 ${lead ? "grid gap-x-14 gap-y-3 md:grid-cols-2" : ""}`}>
        <h3 className={`font-semibold leading-tight ${size === "small" ? "text-xl" : "text-2xl sm:text-[1.75rem]"}`}>{wrap(title)}</h3>
        <div className={lead ? "" : "mt-2"}>
          <p className="max-w-prose text-muted">{p.summary}</p>
          {p.award && <p className="mt-3 font-semibold text-rust">{p.award}</p>}
          <p className="mt-3 text-[0.9375rem] text-muted"><span className="font-medium text-ink">{p.year}</span> {p.stack.slice(0, 4).join(", ")}</p>
        </div>
      </div>
    </article>
  );
};

const Index = () => {
  useScrollToHash();
  const [lead, ...large] = projectsData.filter((p) => p.featured);

  return (
    <>
      <Header overlay />
      <main id="main">
        <Hero />
        <section id="work" className="page pt-20 lg:pt-28" aria-labelledby="work-title">
          <h2 id="work-title" className="h-section">Work</h2>
          <div className="mt-10"><ProjectTile p={lead} size="lead" /></div>
          <div className="mt-20 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {large.map((p) => <ProjectTile key={p.slug} p={p} size="large" />)}
          </div>
          <div className="mt-20 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {projectsData.filter((p) => !p.featured).map((p) => <ProjectTile key={p.slug} p={p} size="small" />)}
          </div>
          <p className="mt-14 max-w-prose text-[0.9375rem] text-muted">
            All pictures were rendered in Blender for this site. The Mars Yard is the scan our planner uses, the desert around it is invented, and the rover follows our simulation model.
          </p>
        </section>

        <section id="background" className="page mt-28 pb-28" aria-labelledby="bg-title">
          <h2 id="bg-title" className="h-section">Background</h2>
          <div className="mt-10 grid gap-x-14 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <h3 className="text-xl font-semibold">Education</h3>
              <ul className="mt-4 space-y-5">
                {profile.education.map((e) => (
                  <li key={e.title}>
                    <p className="font-semibold">{e.title}</p>
                    <p className="text-muted">{e.place}{e.text && `, ${e.text.charAt(0).toLowerCase()}${e.text.slice(1)}`}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold">Experience and awards</h3>
              <ul className="mt-4 space-y-5">
                {profile.roles.map((r) => (
                  <li key={r.title}>
                    <p className="font-semibold">{r.title}, {r.place}</p>
                    <p className="text-muted">{r.text}</p>
                  </li>
                ))}
                {profile.awards.map((a) => (
                  <li key={a.title}>
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-muted">{a.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-2 lg:col-span-1">
              <h3 className="text-xl font-semibold">Skills</h3>
              <dl className="mt-4 space-y-5">
                {profile.skills.map((s) => (
                  <div key={s.area}>
                    <dt className="font-semibold">{s.area}</dt>
                    <dd className="text-muted">{s.items}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Index;
