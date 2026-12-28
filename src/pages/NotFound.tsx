import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

const NotFound = ({ title = "There's no page here", text = "The address may be mistyped, or the page has moved." }) => (
  <>
    <Header />
    <main id="main" className="page grid items-center gap-10 pb-24 pt-8 lg:grid-cols-[5fr_7fr]">
      <div>
        <h1 className="text-4xl font-semibold leading-[1.08] sm:text-5xl">{title}</h1>
        <p className="mt-5 max-w-prose text-lg text-muted">{text}</p>
        <Link to="/#work" className="btn-main mt-8">Show all projects</Link>
      </div>
      <img src="/work/crater-rover-s.webp" width={1000} height={562} alt="" className="h-auto w-full" />
    </main>
    <Footer />
  </>
);

export default NotFound;
