// SmartImage: shows a destination photo.
// 1st try: the photo saved in public/images (for example sylhet.jpg)
// 2nd try: if that file is missing, a real photo loaded from Wikipedia
// If both fail, nothing is shown, so the coloured box behind it stays visible.

import { useState, useRef } from "react";
import { getWikiImage } from "../utils/wikiImages.js";

function SmartImage({ src, alt, wikiTitle }) {
  const [current, setCurrent] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const triedWiki = useRef(false);

  const handleError = async () => {
    // The saved photo is missing -> ask Wikipedia once
    if (current === src && wikiTitle && !triedWiki.current) {
      triedWiki.current = true;
      const url = await getWikiImage(wikiTitle);
      if (url) {
        setCurrent(url);
        return;
      }
    }
    setFailed(true);
  };

  if (failed) return null;

  return (
    <img
      src={current}
      alt={alt}
      draggable={false}
      onLoad={() => setLoaded(true)}
      onError={handleError}
      style={{ opacity: loaded ? 1 : 0, transition: "opacity 0.4s, transform 0.4s" }}
    />
  );
}

export default SmartImage;
