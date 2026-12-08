// HotelSuggestions: hotels near a destination, grouped by star rating.
//   - Without the "stars" prop: shows buttons 2★ 3★ 4★ 5★ so the visitor can switch.
//   - With the "stars" prop (used by the Trip Planner): shows only that star group.

import { useState } from "react";
import { getStayOptions, STAR_OPTIONS } from "../data/hotels.js";

const starText = (count) => "★".repeat(count);

function HotelSuggestions({ destination, stars: fixedStars }) {
  const [pickedStars, setPickedStars] = useState(3);
  const stars = fixedStars || pickedStars;
  const stay = getStayOptions(destination.id, stars);

  return (
    <div>
      {!fixedStars && (
        <div className="star-tabs mb-3" role="tablist" aria-label="Hotel star rating">
          {STAR_OPTIONS.map((count) => (
            <button
              key={count}
              type="button"
              className={`btn btn-sm ${count === stars ? "btn-main" : "btn-outline-main"}`}
              onClick={() => setPickedStars(count)}
            >
              {count} ★
            </button>
          ))}
        </div>
      )}

      {!stay.hasData && (
        <div className="alert alert-info py-2">
          We have not added a hotel list for this place yet. A typical{" "}
          {stars}-star room costs about ৳{stay.price.toLocaleString()} per night.
        </div>
      )}

      {stay.hasData && !stay.exact && (
        <div className="alert alert-info py-2">
          There is no {stars}-star hotel near {destination.name}. These are the
          closest choices ({stay.stars}-star):
        </div>
      )}

      <div className="row g-3">
        {stay.hotels.map((hotel) => (
          <div className="col-12 col-md-6" key={`${hotel.name}-${hotel.area}`}>
            <div className="hotel-card h-100">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <h6 className="mb-1">{hotel.name}</h6>
                <span className="hotel-stars">{starText(hotel.stars)}</span>
              </div>
              <p className="small text-muted mb-1">📍 {hotel.area}</p>
              <p className="small mb-1">
                🚶 About {hotel.km} km from {destination.name}
              </p>
              <p className="mb-1">
                <strong>≈ ৳{hotel.price.toLocaleString()}</strong>{" "}
                <span className="small text-muted">per room, per night</span>
              </p>
              {hotel.note && <p className="small text-muted mb-1">ℹ️ {hotel.note}</p>}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${hotel.name} ${hotel.area}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="small"
              >
                🗺️ View on map
              </a>
            </div>
          </div>
        ))}
      </div>

      <p className="small text-muted mt-3 mb-0">
        * Sample hotel list. Star ratings differ between booking sites and prices
        change with the season and weekends. Please check the hotel or a booking
        site before you book.
      </p>
    </div>
  );
}

export default HotelSuggestions;
