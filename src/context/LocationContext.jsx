// LocationContext: remembers the visitor's STARTING POINT.
// The visitor can change it from the website (choose a city, type coordinates)
// or use the GPS. The Nearest Places section and the Trip Planner both use it.
//
// A location looks like: { label, lat, lng, source, accuracy }
//   source = "gps" | "place" | "custom"
// Privacy: a GPS location is kept only until the page is closed.
// A chosen city or typed coordinates are saved in the browser (localStorage).

import { createContext, useContext, useState } from "react";

const STORAGE_KEY = "startLocation";

const LocationContext = createContext({
  location: null,
  setLocation: () => {},
  clearLocation: () => {},
});

function readSavedLocation() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      saved &&
      typeof saved.label === "string" &&
      Number.isFinite(saved.lat) &&
      Number.isFinite(saved.lng)
    ) {
      return saved;
    }
  } catch {
    // No saved location
  }
  return null;
}

export function LocationProvider({ children }) {
  const [location, setLocationState] = useState(readSavedLocation);

  const setLocation = (next) => {
    setLocationState(next);
    try {
      if (next.source === "gps") {
        localStorage.removeItem(STORAGE_KEY); // never keep GPS on the device
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      // The location still works for this visit
    }
  };

  const clearLocation = () => {
    setLocationState(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing to do
    }
  };

  return (
    <LocationContext.Provider value={{ location, setLocation, clearLocation }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useStartLocation() {
  return useContext(LocationContext);
}
