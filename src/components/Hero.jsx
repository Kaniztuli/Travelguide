// Hero component: the big banner at the top of the homepage.
//
// Background picture (only a real nature photo, no illustration):
//   1. public/images/hero.jpg  (made by  npm run get-images,  or your own photo)
//   2. if that file is missing: a real travel photo loaded from Wikipedia
// While the photo loads, the banner shows a plain green-blue colour.
// To change the Wikipedia photo, edit the list "heroTitles" below.

import { useState, useEffect } from "react";
import { getWideWikiImage } from "../utils/wikiImages.js";

// Wikipedia articles whose main photo can be used (the first good one wins)
const heroTitles = [
  "Sajek Valley",
  "Cox's Bazar Beach",
  "Kuakata",
  "Sreemangal",
];

// Loads a picture in the background. Calls onReady(url) only when it works.
function preload(url, onReady, onFail) {
  const image = new Image();
  image.onload = () => onReady(url);
  image.onerror = onFail;
  image.src = url;
}

function Hero() {
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    let cancelled = false;

    const show = (url) => {
      if (!cancelled) setPhoto(url);
    };

    // 1) Your own / downloaded photo
    preload("/images/hero.jpg", show, async () => {
      // 2) A real photo from Wikipedia
      const url = await getWideWikiImage(heroTitles);
      if (url && !cancelled) preload(url, show, () => {});
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="home" className="hero">
      <div
        className={`hero-bg ${photo ? "ready" : ""}`}
        style={photo ? { backgroundImage: `url("${photo}")` } : undefined}
        aria-hidden="true"
      ></div>
      <div className="container">
        <h1>Explore Bangladesh, Discover Its Beauty.</h1>

        <p>
          Bangladesh Travel Guide helps you discover beautiful tourist
          destinations across Bangladesh, from golden sea beaches and green
          hills to ancient forts and tea gardens.
        </p>

        {/* This button scrolls to the destinations section */}
        <a href="#destinations" className="btn btn-main btn-lg">
          Explore Destinations
        </a>
      </div>
    </section>
  );
}

export default Hero;
