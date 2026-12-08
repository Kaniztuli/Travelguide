// DestinationSlideCard: ONE big picture card inside the Overlapping Slider.
// Same design as the demo: name on top with a badge, a colourful gradient at the
// bottom, a round photo with the place info, and a white "View Details" button.

import { useFavourites } from "../context/FavouritesContext.jsx";
import SmartImage from "./SmartImage.jsx";

// Bottom colour of each card (same colours as the demo, repeated)
const GRADIENT_COLORS = [
  "rgb(212, 123, 91)",
  "rgb(184, 212, 91)",
  "rgb(153, 209, 255)",
  "rgb(156, 122, 214)",
  "rgb(214, 176, 72)",
  "rgb(214, 132, 148)",
];

function DestinationSlideCard({ destination, index }) {
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(destination.id);
  const color = GRADIENT_COLORS[index % GRADIENT_COLORS.length];

  return (
    <div className="os-card">
      <SmartImage
        key={destination.id}
        src={destination.image}
        wikiTitle={destination.wikiTitle}
        alt={destination.name}
      />
      <div
        className="os-card-shade"
        style={{ background: `linear-gradient(rgba(255, 252, 252, 0) 0%, ${color} 96.8%)` }}
      />

      <button
        type="button"
        className="os-fav"
        onClick={(event) => {
          event.stopPropagation();
          toggleFavourite(destination.id);
        }}
        aria-label={saved ? "Remove from favourites" : "Add to favourites"}
      >
        {saved ? "❤️" : "🤍"}
      </button>

      <div className="os-card-head">
        <h3 className="os-card-title">{destination.name}</h3>
        <svg className="os-badge" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 0 12.3 2.1c.4.4.9.6 1.4.6h3c.7 0 1.3.6 1.3 1.3v3c0 .5.2 1 .6 1.4L20 10l-2.1 2.3c-.4.4-.6.9-.6 1.4v3c0 .7-.6 1.3-1.3 1.3h-3c-.5 0-1 .2-1.4.6L10 20l-2.3-2.1c-.4-.4-.9-.6-1.4-.6h-3C2.6 17.3 2 16.7 2 16v-3c0-.5-.2-1-.6-1.4L0 10l2.1-2.3c.4-.4.6-.9.6-1.4v-3C2.7 2.6 3.3 2 4 2h3c.5 0 1-.2 1.4-.6L10 0Z" />
          <path fill="#111" d="M8.7 13.2 5.9 10.4l1.1-1.1 1.7 1.7 4.3-4.3 1.1 1.1z" />
        </svg>
      </div>

      <div className="os-card-bottom">
        <div className="os-card-info">
          <div className="os-avatar">
            <SmartImage
              key={`avatar-${destination.id}`}
              src={destination.image}
              wikiTitle={destination.wikiTitle}
              alt=""
            />
          </div>
          <div className="os-card-text">
            <div className="os-card-place">{destination.location}</div>
            <div className="os-card-time">Best time: {destination.bestTime}</div>
          </div>
        </div>

        <a
          href={`#/destination/${destination.id}`}
          className="os-view"
          onClick={(event) => event.stopPropagation()}
        >
          <svg className="os-plus" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M7 0H5v5H0v2h5v5h2V7h5V5H7z" />
          </svg>
          View Details
        </a>
      </div>
    </div>
  );
}

export default DestinationSlideCard;
