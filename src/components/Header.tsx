import { Link } from "react-router-dom";
import { profile } from "@/data/profile";

const nav = [
  { label: "Work", to: "/#work" },
  { label: "Background", to: "/#background" },
  { label: "Contact", to: "#contact" },
];

const Header = () => (
  <header className="page relative z-10 flex flex-wrap items-center justify-between gap-x-4 py-5">
    <a href="#main" className="absolute left-4 top-2 z-20 -translate-y-24 rounded bg-sign px-4 py-2 font-semibold focus:translate-y-0">
      Skip to content
    </a>
    <Link to="/" className="whitespace-nowrap py-2 sm:text-lg font-bold tracking-tight">
      {profile.name}
    </Link>
    <nav aria-label="Main" className="flex gap-3.5 text-[0.9375rem] sm:gap-8 sm:text-base">
      {nav.map((n) => (
        <Link
          key={n.label}
          to={n.to}
          className="py-2 font-medium decoration-route decoration-2 underline-offset-8 hover:underline"
        >
          {n.label}
        </Link>
      ))}
    </nav>
  </header>
);

export default Header;
