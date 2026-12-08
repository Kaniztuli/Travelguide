// DestinationCard: shows ONE destination.
// Optional prop "distanceKm" is used by the Nearest Places section.
// Optional prop "travelInfo" is a short text such as "about 410 km by road".

import { useFavourites } from "../context/FavouritesContext.jsx";
import SmartImage from "./SmartImage.jsx";

function DestinationCard({ destination, distanceKm, travelInfo }) {
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(destination.id);

  return (
    <div className="card destination-card h-100">
      <div className="card-img-wrapper">
        <SmartImage
          key={destination.id}
          src={destination.image}
          wikiTitle={destination.wikiTitle}
          alt={destination.name}
        />

        {/* Heart button: save or remove from favourites */}
        <button
          type="button"
          className="fav-btn"
          onClick={() => toggleFavourite(destination.id)}
          aria-label={saved ? "Remove from favourites" : "Add to favourites"}
        >
          {saved ? "❤️" : "🤍"}
        </button>
      </div>

      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{destination.name}</h5>
        <p className="card-location mb-2">📍 {destination.location}</p>

        {distanceKm !== undefined && (
          <p className="mb-2">
            <span className="distance-badge">
              📏 {Math.round(distanceKm)} km away (straight line)
            </span>
          </p>
        )}

        {travelInfo && <p className="small text-muted mb-2">🚌 {travelInfo}</p>}

        <p className="card-text">{destination.description}</p>

        <a
          href={`#/destination/${destination.id}`}
          className="btn btn-outline-main mt-auto"
        >
          View Details
        </a>
      </div>
    </div>
  );
}

export default DestinationCard;

