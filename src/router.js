// A tiny page switcher (no extra package needed).
// Page addresses look like  #/favourites  or  #/destination/3
// Section links look like   #about  or  #destinations  (they scroll the homepage)

import { useState, useEffect } from "react";

// Returns the current "#..." part of the web address and updates when it changes
export function useHash() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return hash;
}
