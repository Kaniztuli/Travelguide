// Destinations component: the search bar and all destination pictures.
// The places are shown in the Overlapping Slider (drag, swipe, click or arrows).
// Every picture has a "View Details" button.

import { useState, useEffect } from "react";
import { useDestinations } from "../context/DestinationsContext.jsx";
import SearchBar from "./SearchBar.jsx";
import OverlappingSlider from "./OverlappingSlider.jsx";
import DestinationSlideCard from "./DestinationSlideCard.jsx";

// Big cards on a computer, smaller cards on a phone
function useCardSize() {
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const cardWidth = Math.max(240, Math.min(340, width - 110));
  return { cardWidth, cardHeight: Math.round(cardWidth * 1.353) };
}

function Destinations() {
  const { destinations } = useDestinations();
  // "searchTerm" stores the text typed in the search box.
  const [searchTerm, setSearchTerm] = useState("");
  const { cardWidth, cardHeight } = useCardSize();

  // Keep only the destinations whose name contains the typed text.
  const filteredDestinations = destinations.filter((destination) =>
    destination.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  // A new key starts the slider again from the first card after a search
  const sliderKey = filteredDestinations.map((item) => item.id).join("-");

  return (
    <section id="destinations" className="section-padding">
      <div className="container">
        <h2 className="section-title">Popular Destinations</h2>
        <p className="section-subtitle">
          Discover the most beautiful places to visit in Bangladesh
        </p>

        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

        {filteredDestinations.length === 0 && (
          <div className="no-results">
            <h4>😕 No destinations found</h4>
            <p>
              We could not find "{searchTerm}". Please try another name, like
              Sylhet or Bandarban.
            </p>
          </div>
        )}
      </div>

      {/* The slider uses the full width of the screen (like the demo) */}
      {filteredDestinations.length > 0 && (
        <OverlappingSlider
          key={sliderKey}
          items={filteredDestinations}
          renderItem={(destination, index) => (
            <DestinationSlideCard destination={destination} index={index} />
          )}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
          showDots={false}
        />
      )}
    </section>
  );
}

export default Destinations;
