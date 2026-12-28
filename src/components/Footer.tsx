import { profile } from "@/data/profile";

const Footer = () => (
  <footer id="contact" className="bg-ink text-paper">
    <div className="page grid gap-10 py-16 md:grid-cols-2 md:py-24">
      <div>
        <h2 className="h-section">Get in touch</h2>
        <p className="mt-4 max-w-md text-paper/80">
          About an internship, a project or the rover. I'm based in Zürich.
        </p>
      </div>
      <div className="md:justify-self-end">
        <a href={`mailto:${profile.email}`} className="btn-main max-w-full break-all text-lg">
          {profile.email}
        </a>
        <ul className="mt-6 flex gap-7">
          {profile.links.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-medium underline decoration-rust-light decoration-2 underline-offset-4 hover:text-rust-light">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </footer>
);

export default Footer;
