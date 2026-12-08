
// Gives every page the list of destinations.
// 1. It starts with the local backup list (so the page shows instantly).
// 2. It then asks the Express server (MySQL). If the server answers, that data is used.
// 3. If the server is not running, the local list stays (a safe backup).
// "reload" asks the server again (the admin dashboard calls it after any change).

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import localDestinations from "../data/destinations.js";
import { fetchDestinations } from "../api.js";

const DestinationsContext = createContext({
  destinations: localDestinations,
  source: "local",
  reload: async () => {},
});

export function DestinationsProvider({ children }) {
  const [destinations, setDestinations] = useState(localDestinations);
  const [source, setSource] = useState("local"); // "local" or "server"

  const reload = useCallback(async () => {
    const data = await fetchDestinations();
    if (Array.isArray(data)) {
      setDestinations(data);
      setSource("server");
    }
  }, []);

  useEffect(() => {
    reload().catch(() => {
      // Server is not running: keep using the local backup data
    });
  }, [reload]);

  return (
    <DestinationsContext.Provider value={{ destinations, source, reload }}>
      {children}
    </DestinationsContext.Provider>
  );
}

export function useDestinations() {
  return useContext(DestinationsContext);
}
