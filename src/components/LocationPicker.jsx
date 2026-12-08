// LocationPicker: lets the visitor set the STARTING POINT without moving.
//   1. Choose a city or town from the list
//   2. Type latitude and longitude
//   3. Use the real GPS location of the device

import { useState } from "react";
import locations from "../data/locations.js";
import { useStartLocation } from "../context/LocationContext.jsx";

// Bangladesh is inside this box (a little extra space around it)
const LAT_RANGE = [20.5, 26.8];
const LNG_RANGE = [87.9, 92.9];

const divisions = [...new Set(locations.map((item) => item.division))];

function LocationPicker() {
  const { location, setLocation, clearLocation } = useStartLocation();
  const [gpsStatus, setGpsStatus] = useState("idle"); // idle, loading
  const [message, setMessage] = useState("");
  const [showCoords, setShowCoords] = useState(false);
  const [latText, setLatText] = useState("");
  const [lngText, setLngText] = useState("");

  const choosePlace = (event) => {
    const place = locations.find((item) => item.name === event.target.value);
    if (!place) return;
    setMessage("");
    setLocation({ label: place.name, lat: place.lat, lng: place.lng, source: "place" });
  };

  const useCoordinates = () => {
    const lat = Number(latText);
    const lng = Number(lngText);
    const valid =
      latText.trim() !== "" &&
      lngText.trim() !== "" &&
      Number.isFinite(lat) &&
      Number.isFinite(lng);

    if (!valid) {
      setMessage("Please type the latitude and longitude as numbers, for example 23.8103 and 90.4125.");
      return;
    }
    if (lat < LAT_RANGE[0] || lat > LAT_RANGE[1] || lng < LNG_RANGE[0] || lng > LNG_RANGE[1]) {
      setMessage("These coordinates are outside Bangladesh. Latitude should be about 20.5 to 26.8 and longitude about 88 to 92.8.");
      return;
    }

    setMessage("");
    setLocation({
      label: `Custom point (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
      lat,
      lng,
      source: "custom",
    });
  };

  const useGps = () => {
    if (!navigator.geolocation) {
      setMessage("Your browser does not support location.");
      return;
    }

    setMessage("");
    setGpsStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        const { latitude, longitude, accuracy } = result.coords;
        setLocation({
          label: "My current location",
          lat: latitude,
          lng: longitude,
          source: "gps",
          accuracy,
        });
        setGpsStatus("idle");
      },
      (error) => {
        setGpsStatus("idle");
        if (error.code === 1) {
          setMessage("Location permission was blocked. Allow location in your browser, or choose a place from the list.");
        } else if (error.code === 2) {
          setMessage("Your location is not available right now. Choose a place from the list instead.");
        } else {
          setMessage("Finding your location took too long. Try again, or choose a place from the list.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div className="location-box">
      <p className="mb-2">
        📍 Starting point:{" "}
        <strong>{location ? location.label : "not chosen yet"}</strong>
        {location && (
          <button
            type="button"
            className="btn btn-link btn-sm p-0 ms-2"
            onClick={clearLocation}
          >
            Clear
          </button>
        )}
      </p>

      <div className="row g-2 align-items-end">
        <div className="col-12 col-md-6">
          <label className="form-label small fw-semibold mb-1">
            Choose where you are starting from
          </label>
          <select
            className="form-select"
            value={location && location.source === "place" ? location.label : ""}
            onChange={choosePlace}
          >
            <option value="">Choose a city or town...</option>
            {divisions.map((division) => (
              <optgroup key={division} label={`${division} Division`}>
                {locations
                  .filter((item) => item.division === division)
                  .map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-6 d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-main"
            onClick={useGps}
            disabled={gpsStatus === "loading"}
          >
            {gpsStatus === "loading" ? "Finding..." : "📡 Use my real location"}
          </button>
          <button
            type="button"
            className="btn btn-outline-main"
            onClick={() => setShowCoords(!showCoords)}
          >
            ✏️ Type coordinates
          </button>
        </div>
      </div>

      {showCoords && (
        <div className="row g-2 mt-1 align-items-end">
          <div className="col-6 col-md-3">
            <label className="form-label small mb-1">Latitude</label>
            <input
              type="text"
              inputMode="decimal"
              className="form-control"
              placeholder="23.8103"
              value={latText}
              onChange={(event) => setLatText(event.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small mb-1">Longitude</label>
            <input
              type="text"
              inputMode="decimal"
              className="form-control"
              placeholder="90.4125"
              value={lngText}
              onChange={(event) => setLngText(event.target.value)}
            />
          </div>
          <div className="col-12 col-md-3">
            <button type="button" className="btn btn-main w-100" onClick={useCoordinates}>
              Use these
            </button>
          </div>
        </div>
      )}

      {message && <div className="alert alert-warning py-2 mt-3 mb-0">{message}</div>}

      <p className="small text-muted mt-2 mb-0">
        Changing the starting point here does not move you. It only changes
        the distances, the travel cost and the nearest places. It stays in your
        browser and is never sent to our server.
      </p>
    </div>
  );
}

export default LocationPicker;
