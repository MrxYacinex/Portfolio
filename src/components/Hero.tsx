import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";

/** The film only loads on larger screens, and never for visitors who asked for less motion or less data. */
const wantsFilm = () => {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !saveData && !!window.matchMedia?.("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches;
};

const Hero = () => {
  const [film, setFilm] = useState(wantsFilm);
  const video = useRef<HTMLVideoElement>(null);

  // If the browser refuses to play it, show the finished picture instead of an empty landscape.
  useEffect(() => {
    video.current?.play?.()?.catch(() => setFilm(false));
  }, []);

  return (
    <section className="relative isolate flex min-h-[40rem] flex-col overflow-hidden bg-ink text-white [height:min(100svh,60rem)]">
      {film ? (
        <video
          ref={video}
          poster="/hero/plate.webp"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[75%_100%]"
        >
          <source src="/hero/drive.webm" type="video/webm" />
          <source src="/hero/drive.mp4" type="video/mp4" onError={() => setFilm(false)} />
        </video>
      ) : (
        <picture>
          <source media="(max-width: 767px)" srcSet="/hero/rover-m.webp" width={1000} height={1720} />
          <img src="/hero/rover.webp" width={2400} height={1350} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[75%_100%]" />
        </picture>
      )}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-3/4 bg-[linear-gradient(to_bottom,rgb(22_24_28/.72),rgb(22_24_28/.55)_65%,transparent)]" />
      <div className="page pt-28 sm:pt-32 [@media(min-height:50rem)]:lg:pt-36">
        <h1 className="max-w-[17ch] text-[2.4rem] font-semibold leading-[1.04] sm:text-6xl lg:text-7xl">
          I write the software that lets a rover find its own way.
        </h1>
        <p className="mt-6 max-w-[36rem] text-lg leading-relaxed">
          I'm Yacine, a computer science student at ETH Zürich and navigation lead at CRATER, the team with the best autonomous navigation at the European Rover Challenge 2026.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn bg-white text-ink hover:bg-stone">Email me</a>
          {profile.links.slice(0, 2).map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-line hover:border-white hover:bg-white hover:text-ink">{l.label}</a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
