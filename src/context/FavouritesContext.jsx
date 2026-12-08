// Shares the "favourites" list between all pages.
// The list is saved in the browser (localStorage), so it stays after refresh.

import { createContext, useContext, useState, useEffect } from "react";

const FavouritesContext = createContext({
  favourites: [],
  toggleFavourite: () => {},
  isFavourite: () => false,
});

export function FavouritesProvider({ children }) {
  const [favourites, setFavourites] = useState(() => {
    try {
      const saved = localStorage.getItem("favourites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save the list every time it changes
  useEffect(() => {
    try {
      localStorage.setItem("favourites", JSON.stringify(favourites));
    } catch {
      // If saving is not possible, the app still works
    }
  }, [favourites]);

  // Add the place if it is not saved, remove it if it is saved
  const toggleFavourite = (id) => {
    setFavourites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const isFavourite = (id) => favourites.includes(id);

  return (
    <FavouritesContext.Provider
      value={{ favourites, toggleFavourite, isFavourite }}
    >
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites() {
  return useContext(FavouritesContext);
}
