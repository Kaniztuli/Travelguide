// App: connects all pages and sections.
//   #/favourites        -> Favourites page
//   #/planner           -> Trip Planner page
//   #/destination/3     -> Details page of destination 3
//   #/admin             -> Admin login and dashboard
//   anything else       -> Homepage (and #about, #contact... scroll to a section)

import { useEffect } from "react";
import { useHash } from "./router.js";

import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Destinations from "./components/Destinations.jsx";
import NearestPlaces from "./components/NearestPlaces.jsx";
import About from "./components/About.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import Chatbot from "./components/Chatbot.jsx";

import DestinationDetails from "./pages/DestinationDetails.jsx";
import Favourites from "./pages/Favourites.jsx";
import Planner from "./pages/Planner.jsx";
import Admin from "./pages/Admin.jsx";

// The homepage = all the sections from Update 1 plus Nearest Places
function HomePage() {
  return (
    <>
      <Hero />
      <Destinations />
      <NearestPlaces />
      <About />
      <Contact />
    </>
  );
}

function App() {
  const hash = useHash();

  // A hash starting with "#/" is a page. Anything else is a homepage section.
  const isPage = hash.startsWith("#/");
  const path = isPage ? hash.slice(1) : "/";
  const sectionId = !isPage && hash.length > 1 ? hash.slice(1) : "";

  // Scroll to the section, or to the top when a new page opens
  useEffect(() => {
    if (sectionId) {
      const timer = setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) section.scrollIntoView({ behavior: "smooth" });
      }, 50);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [hash, sectionId]);

  // Choose which page to show
  let page = <HomePage />;
  const detailsMatch = path.match(/^\/destination\/(\d+)\/?$/);

  if (detailsMatch) {
    page = <DestinationDetails id={detailsMatch[1]} />;
  } else if (path === "/favourites") {
    page = <Favourites />;
  } else if (path === "/planner") {
    page = <Planner />;
  } else if (path === "/admin") {
    page = <Admin />;
  }

  return (
    <>
      <Navbar />
      {page}
      <Footer />
      <Chatbot />
    </>
  );
}

export default App;
