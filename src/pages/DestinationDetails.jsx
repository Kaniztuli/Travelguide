// DestinationDetails: a full page for ONE destination.
// The "id" comes from the web address, like #/destination/4

import { useDestinations } from "../context/DestinationsContext.jsx";
import { useFavourites } from "../context/FavouritesContext.jsx";
import SmartImage from "../components/SmartImage.jsx";
import HotelSuggestions from "../components/HotelSuggestions.jsx";
import { useStartLocation } from "../context/LocationContext.jsx";
import { getDistanceKm } from "../utils/distance.js";
import { ROAD_FACTOR } from "../utils/budget.js";

function DestinationDetails({ id }) {
  const { destinations } = useDestinations();
  const destination = destinations.find((item) => item.id === Number(id));
  const { isFavourite, toggleFavourite } = useFavourites();
  const { location } = useStartLocation();

  // If the address has a wrong id, show a friendly message
  if (!destination) {
    return (
      <div className="page-wrapper">
        <div className="container text-center">
          <h2>Destination not found</h2>
          <a href="#home" className="btn btn-main mt-3">Back to Home</a>
        </div>
      </div>
    );
  }

  const saved = isFavourite(destination.id);

  // Opens Google Maps directions from the visitor's position to the place
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;

  return (
    <div className="page-wrapper">
      <div className="container pb-5">
        <a href="#destinations" className="back-link">
          ← Back to Destinations
        </a>

        <div className="details-image mt-3">
          <SmartImage
            key={destination.id}
            src={destination.image}
            wikiTitle={destination.wikiTitle}
            alt={destination.name}
          />
        </div>

        <h1 className="section-title text-start mt-4">{destination.name}</h1>
        <p className="card-location fs-5">📍 {destination.location}</p>
        <p className="fs-5">{destination.description}</p>

        <div className="row g-4 mt-1">
          <div className="col-md-6">
            <div className="info-card h-100">
              <h5>🗓️ Best Time to Visit</h5>
              <p>{destination.bestTime}</p>

              <h5>🚌 How to Go</h5>
              <p>{destination.howToGo}</p>

              <h5>💰 Sample Cost</h5>
              <p className={location ? "" : "mb-0"}>
                About ৳{destination.costPerDay} per person per day
                (rough estimate)
              </p>

              {location && (
                <>
                  <h5>📏 From {location.label}</h5>
                  <p className="mb-0">
                    About{" "}
                    {Math.round(
                      getDistanceKm(
                        location.lat,
                        location.lng,
                        Number(destination.lat),
                        Number(destination.lng)
                      ) * ROAD_FACTOR
                    )}{" "}
                    km by road (estimate)
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="col-md-6">
            <div className="info-card h-100">
              <h5>⭐ Highlights</h5>
              <ul className="mb-0">
                {destination.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="info-card mt-4">
          <h5 className="mb-3">🏨 Where to stay near {destination.name}</h5>
          <HotelSuggestions key={destination.id} destination={destination} />
        </div>

        <div className="d-flex flex-wrap gap-3 mt-4">
          <button
            type="button"
            className="btn btn-main"
            onClick={() => toggleFavourite(destination.id)}
          >
            {saved ? "❤️ Remove from Favourites" : "🤍 Add to Favourites"}
          </button>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline-main"
          >
            🗺️ Get Directions
          </a>

          <a href="#/planner" className="btn btn-outline-main">
            🧳 Plan a Trip
          </a>
        </div>
      </div>
    </div>
  );
}

export default DestinationDetails;
