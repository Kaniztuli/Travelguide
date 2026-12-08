import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Bootstrap styles (layout, buttons, cards, navbar)
import "bootstrap/dist/css/bootstrap.min.css";

// Bootstrap JavaScript (makes the mobile menu button work)
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// Our own custom styles
import "./index.css";

import App from "./App.jsx";
import { FavouritesProvider } from "./context/FavouritesContext.jsx";
import { DestinationsProvider } from "./context/DestinationsContext.jsx";
import { LocationProvider } from "./context/LocationContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DestinationsProvider>
      <FavouritesProvider>
        <LocationProvider>
          <App />
        </LocationProvider>
      </FavouritesProvider>
    </DestinationsProvider>
  </StrictMode>
);
