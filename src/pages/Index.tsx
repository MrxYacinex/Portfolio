import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Pendulum from "@/components/Pendulum";
import YardMap from "@/components/YardMap";
import { profile } from "@/data/profile";
import { projectHref, projectsData, type Project } from "@/data/projects";
import { useScrollToHash } from "@/hooks/use-scroll-to-hash";

const bySlug = (slug: string) => projectsData.find((p) => p.slug === slug)!;

const Title = ({ p }: { p: Project }) => (
  <h3 className="text-2xl font-semibold leading-tight sm:text-[1.75rem]">
    <Link to={`/projects/${p.slug}`} className="decoration-route decoration-2 underline-offset-4 hover:underline">
      {p.title}
    </Link>
  </h3>
);

const ProjectName = ({ p }: { p: Project }) => {
  const href = projectHref(p);
  if (!href) return <>{p.title}</>;
  return href.startsWith("/") ? (
    <Link to={href} className="link">{p.title}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link">{p.title}</a>
  );
};

const Index = () => {
  useScrollToHash();
  const rover = bySlug("crater-rover");
  const game = bySlug("numcs-quest");
  const bubbe = bySlug("bubbe-ai");
  const pendulum = bySlug("triple-pendulum");

  return (
    <>
      <Header />
      <main id="main">
        <section className="page grid items-center gap-x-10 gap-y-10 pb-20 pt-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:pb-28">
          <div>
            <h1 className="text-[2.35rem] font-semibold leading-[1.08] sm:text-5xl lg:text-[3.25rem]">
              I write the software that lets a rover find its own way.
            </h1>
            <p className="mt-6 max-w-prose text-lg text-muted">
              I'm Yacine, a computer science student at ETH Zürich. I lead AI and software for CRATER, the student team with the best autonomous navigation at the European Rover Challenge 2026. I also like to turn hard subjects into things people can try.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${profile.email}`} className="btn-sign">Email me</a>
              {profile.links.slice(0, 2).map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-line">{l.label}</a>
              ))}
            </div>
          </div>
          <div className="lg:-mr-6 2xl:-mr-16">
            <YardMap eager />
          </div>
        </section>

        <section id="work" className="bg-sage" aria-labelledby="work-title">
          <h2 id="work-title" className="page h-section pt-14 lg:pt-20">Selected work</h2>
          <div className="page grid items-center gap-8 pb-14 pt-8 lg:grid-cols-[5fr_7fr] lg:gap-14 lg:pb-20">
            <div>
              <Title p={game} />
              <p className="mt-4 max-w-prose text-muted">{game.summary}</p>
              <p className="mt-4 max-w-prose text-muted">
                Eleven worlds with 366 questions, 73 coding tasks and a mock exam, in German and English.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="/numcs-quest/en.html" className="btn-sign">Play in your browser</a>
                <Link to={`/projects/${game.slug}`} className="link font-medium">How it was built</Link>
              </div>
            </div>
            <a href="/numcs-quest/en.html" tabIndex={-1} aria-hidden="true" className="lg:order-last">
              <img
                src="/numcs-quest/preview-960.webp"
                srcSet="/numcs-quest/preview-960.webp 960w, /numcs-quest/preview.webp 1920w"
                sizes="(min-width: 1024px) 55vw, 100vw"
                width={1920}
                height={1200}
                loading="lazy"
                alt=""
                className="h-auto w-full rounded-md"
              />
            </a>
          </div>
        </section>

        <article className="page mt-20 grid items-center gap-8 lg:grid-cols-[7fr_5fr] lg:gap-14">
          <Link to={`/projects/${rover.slug}`} tabIndex={-1} aria-hidden="true">
            <img src="/yard/slope.webp" width={1440} height={987} loading="lazy" alt="" className="h-auto w-full" />
          </Link>
          <div>
            <Title p={rover} />
            <p className="mt-3 w-fit rounded-sm bg-sign px-2 py-0.5 font-semibold">{rover.award}</p>
            <p className="mt-4 max-w-prose text-muted">{rover.summary}</p>
            <p className="mt-4 max-w-prose text-muted">
              The map shows the slope of the test terrain. Anything red is steeper than 20° and off limits for the route.
            </p>
            <p className="mt-6">
              <Link to={`/projects/${rover.slug}`} className="link font-medium">How the navigation works</Link>
            </p>
          </div>
        </article>

        <div className="page mt-24 grid gap-x-14 gap-y-16 lg:grid-cols-[5fr_7fr]">
          <article className="flex flex-col">
            <Title p={bubbe} />
            <p className="mt-3 self-start rounded-sm bg-sign px-2 py-0.5 font-semibold">{bubbe.award}</p>
            <p className="mt-4 max-w-prose text-muted">{bubbe.summary}</p>
            <p className="mt-6">
              <Link to={`/projects/${bubbe.slug}`} className="link font-medium">What we built</Link>
            </p>
          </article>
          <article className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <div className="sm:order-last"><Pendulum /></div>
            <div>
              <Title p={pendulum} />
              <p className="mt-4 text-muted">{pendulum.summary}</p>
              <p className="mt-6">
                <Link to={`/projects/${pendulum.slug}`} className="link font-medium">How it learns to balance</Link>
              </p>
            </div>
          </article>
        </div>

        <section className="page mt-28" aria-labelledby="more-title">
          <h2 id="more-title" className="h-section">More projects</h2>
          <ul className="mt-8 border-t-2 border-ink">
            {projectsData.filter((p) => !p.featured).map((p) => (
              <li key={p.slug} className="grid gap-x-10 gap-y-1 border-b border-rule py-5 md:grid-cols-[4fr_7fr_3fr_auto]">
                <h3 className="text-lg font-semibold leading-snug"><ProjectName p={p} /></h3>
                <p className="max-w-prose text-muted">{p.summary}</p>
                <p className="text-muted">{p.stack.join(", ")}</p>
                <p className="tabular-nums text-muted">{p.year}</p>
              </li>
            ))}
          </ul>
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
