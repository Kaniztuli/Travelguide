// Navbar: top menu.
// Links starting with "#/" open a page. Other links scroll the homepage.

import { useFavourites } from "../context/FavouritesContext.jsx";
import { useDestinations } from "../context/DestinationsContext.jsx";

function Navbar() {
  const { favourites } = useFavourites();
  const { destinations } = useDestinations();

  // Count only favourites whose destination still exists
  const favouriteCount = favourites.filter((id) =>
    destinations.some((item) => item.id === id)
  ).length;

  // Closes the phone menu after a link is clicked
  const closeMenu = () => {
    const menu = document.getElementById("navbarMenu");
    if (menu) menu.classList.remove("show");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-custom fixed-top">
      <div className="container">
        <a className="navbar-brand" href="#home">
          🌿 Bangladesh Travel Guide
        </a>

        <button
          className="navbar-toggler bg-light"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
          aria-controls="navbarMenu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarMenu">
          <ul className="navbar-nav ms-auto" onClick={closeMenu}>
            <li className="nav-item">
              <a className="nav-link" href="#home">Home</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#destinations">Destinations</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#nearest">Nearest Places</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#/favourites">
                Favourites <span className="fav-count">{favouriteCount}</span>
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#/planner">Trip Planner</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#about">About Us</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#contact">Contact</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
