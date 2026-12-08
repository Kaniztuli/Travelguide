// Favourites: shows the places the visitor saved with the heart button.

import { useDestinations } from "../context/DestinationsContext.jsx";
import DestinationCard from "../components/DestinationCard.jsx";
import { useFavourites } from "../context/FavouritesContext.jsx";

function Favourites() {
  const { destinations } = useDestinations();
  const { favourites } = useFavourites();
  const saved = destinations.filter((item) => favourites.includes(item.id));

  return (
    <div className="page-wrapper">
      <div className="container pb-5">
        <h2 className="section-title">My Favourite Places</h2>
        <p className="section-subtitle">Places you saved are shown here</p>

        {saved.length > 0 ? (
          <div className="row g-4">
            {saved.map((destination) => (
              <div className="col-12 col-md-6 col-lg-4" key={destination.id}>
                <DestinationCard destination={destination} />
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <h4>💔 No favourites yet</h4>
            <p>Click the heart on any destination card to save it here.</p>
            <a href="#destinations" className="btn btn-main">
              Browse Destinations
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default Favourites;
