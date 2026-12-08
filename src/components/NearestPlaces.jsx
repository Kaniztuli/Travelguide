// NearestPlaces: shows the destinations closest to the STARTING POINT.
// The starting point can be your real GPS location OR a place you choose on
// the website (so you can check "what is near Sylhet?" without being there).
// It uses the Haversine formula (see utils/distance.js).

import { useState } from "react";
import { useDestinations } from "../context/DestinationsContext.jsx";
import { useStartLocation } from "../context/LocationContext.jsx";
import LocationPicker from "./LocationPicker.jsx";
import DestinationCard from "./DestinationCard.jsx";
import { getDistanceKm } from "../utils/distance.js";
import { ROAD_FACTOR, AVERAGE_SPEED_KMH } from "../utils/budget.js";

const SHOW_FIRST = 3;

function NearestPlaces() {
  const { destinations } = useDestinations();
  const { location } = useStartLocation();
  const [showAll, setShowAll] = useState(false);

  // Sort every destination by distance from the starting point
  const sorted = location
    ? destinations
        .map((destination) => ({
          ...destination,
          distanceKm: getDistanceKm(
            location.lat,
            location.lng,
            Number(destination.lat),
            Number(destination.lng)
          ),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
    : [];

  const visible = showAll ? sorted : sorted.slice(0, SHOW_FIRST);

  const travelText = (distanceKm) => {
    const roadKm = Math.round(distanceKm * ROAD_FACTOR);
    if (roadKm < 3) return "You are almost there";
    const hours = roadKm / AVERAGE_SPEED_KMH;
    const time = hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)} hours`;
    return `About ${roadKm} km by road (roughly ${time}), estimate`;
  };

  return (
    <section id="nearest" className="about-section section-padding">
      <div className="container">
        <h2 className="section-title">Nearest Travel Places</h2>
        <p className="section-subtitle">
          Find the tourist destinations closest to your location, or to any
          starting point you choose
        </p>

        <div className="info-card mb-4">
          <LocationPicker />
        </div>

        {!location && (
          <div className="no-results">
            <h4>📍 Choose a starting point</h4>
            <p>Pick a city above or use your real location to see the nearest places.</p>
          </div>
        )}

        {location && (
          <>
            {location.source === "gps" && (
              <p className="text-center small text-muted">
                Your location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)} (accuracy
                about {Math.round(location.accuracy)} meters)
              </p>
            )}

            {location.source === "gps" && location.accuracy > 5000 && (
              <div className="alert alert-info text-center">
                Your device gave an approximate location. For a more exact
                result, try on a phone with GPS turned on, or choose your city
                from the list.
              </div>
            )}

            <h5 className="text-center mb-3">
              Closest to <strong>{location.label}</strong>
            </h5>

            <div className="row g-4">
              {visible.map((destination) => (
                <div className="col-12 col-md-6 col-lg-4" key={destination.id}>
                  <DestinationCard
                    destination={destination}
                    distanceKm={destination.distanceKm}
                    travelInfo={travelText(destination.distanceKm)}
                  />
                </div>
              ))}
            </div>

            {sorted.length > SHOW_FIRST && (
              <div className="text-center mt-4">
                <button
                  type="button"
                  className="btn btn-outline-main"
                  onClick={() => setShowAll(!showAll)}
                >
                  {showAll ? "Show only the nearest 3" : `Show all ${sorted.length} places by distance`}
                </button>
              </div>
            )}

            <div className="text-center mt-4">
              <a href="#/planner" className="btn btn-main">
                🧳 Plan a trip from {location.label}
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default NearestPlaces;
