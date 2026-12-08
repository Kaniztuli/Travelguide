// wikiImages: finds a REAL photo for a place from Wikipedia (free images).
// It asks Wikipedia for the main picture of an article, for example "Sajek Valley".
// The answer is remembered (cache), so each place is asked only once.

const API = "https://en.wikipedia.org/w/api.php";
const cache = new Map();

export function getWikiImage(title) {
  if (!title) return Promise.resolve(null);
  if (cache.has(title)) return cache.get(title);

  const url =
    `${API}?action=query&format=json&origin=*&redirects=1` +
    `&prop=pageimages&piprop=thumbnail&pithumbsize=1000` +
    `&titles=${encodeURIComponent(title)}`;

  const request = fetch(url)
    .then((response) => response.json())
    .then((data) => {
      const pages = data && data.query && data.query.pages;
      const page = pages ? Object.values(pages)[0] : null;
      return page && page.thumbnail ? page.thumbnail.source : null;
    })
    .catch(() => null);

  cache.set(title, request);
  return request;
}

// getWideWikiImage: for the big hero banner.
// It tries the titles one by one and picks the first photo that is big enough
// (at least minWidth pixels wide). If none is big enough, it uses the first photo found.
export async function getWideWikiImage(titles, minWidth = 1200) {
  let firstFound = null;

  for (const title of titles) {
    const url =
      `${API}?action=query&format=json&origin=*&redirects=1` +
      `&prop=pageimages&piprop=thumbnail&pithumbsize=1920` +
      `&titles=${encodeURIComponent(title)}`;

    try {
      const response = await fetch(url);
      const data = await response.json();
      const pages = data && data.query && data.query.pages;
      const page = pages ? Object.values(pages)[0] : null;
      const thumb = page && page.thumbnail;

      if (thumb) {
        if (thumb.width >= minWidth && thumb.width >= thumb.height) {
          return thumb.source;
        }
        if (!firstFound) firstFound = thumb.source;
      }
    } catch {
      // ignore this title and try the next one
    }
  }

  return firstFound;
}
