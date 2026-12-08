// Footer: bottom part of the website.

import { useDestinations } from "../context/DestinationsContext.jsx";

function Footer() {
  const { source } = useDestinations();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <h5 className="fw-bold">🌿 Bangladesh Travel Guide</h5>
        <p className="mb-3">Discover the beauty of Bangladesh, one trip at a time.</p>

        <div className="mb-3">
          <a href="#home">Home</a>
          <a href="#destinations">Destinations</a>
          <a href="#/favourites">Favourites</a>
          <a href="#/planner">Trip Planner</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
          <a href="#/admin">Admin</a>
        </div>

        <hr />

        <small>
          © {currentYear} Bangladesh Travel Guide. All rights reserved.
        </small>

        <small className="d-block mt-2 opacity-75">
          Data source:{" "}
          {source === "server"
            ? "🟢 Express server + MySQL database"
            : "🟡 Local backup (server is not running)"}
        </small>
      </div>
    </footer>
  );
}

export default Footer;
