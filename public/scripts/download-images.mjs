// download-images.mjs
// Downloads REAL photos (from Wikipedia / Wikimedia Commons) and saves them in
// public/images, so the website uses them directly (fast, works offline).
//
// Run it ONE time (internet needed):      npm run get-images
// Run again to replace existing photos:   npm run get-images -- --force
//
// Photos are saved with the names written in src/data/destinations.js
// (for example public/images/sylhet.jpg) and the hero banner as hero.jpg.
// Want a different photo? Just replace the file with your own .jpg.

import { mkdir, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import destinations from "../src/data/destinations.js";

const API = "https://en.wikipedia.org/w/api.php";
const OUT_DIR = fileURLToPath(new URL("../public/images/", import.meta.url));
const HEADERS = { "User-Agent": "BangladeshTravelGuide/1.0 (student project)" };
const force = process.argv.includes("--force");

// Hero banner: the first wide, big photo in this list is used
const HERO_TITLES = ["Sajek Valley", "Cox's Bazar Beach", "Kuakata", "Sreemangal"];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

// Asks Wikipedia for the main photo of an article
async function findPhoto(title, size) {
  const url =
    `${API}?action=query&format=json&redirects=1&prop=pageimages` +
    `&piprop=thumbnail&pithumbsize=${size}&titles=${encodeURIComponent(title)}`;
  const response = await fetch(url, { headers: HEADERS });
  const data = await response.json();
  const pages = data.query && data.query.pages;
  const page = pages ? Object.values(pages)[0] : null;
  return page && page.thumbnail ? page.thumbnail : null;
}

// Downloads one file (tries 3 times)
async function download(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const response = await fetch(url, { headers: HEADERS });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    await wait(1500 * attempt);
  }
  throw new Error("download failed");
}

async function save(fileName, titles, size, needWide) {
  const target = OUT_DIR + fileName;
  if (!force && (await exists(target))) {
    console.log(`skip   ${fileName} (already there)`);
    return true;
  }

  let best = null;
  for (const title of titles) {
    try {
      const photo = await findPhoto(title, size);
      if (!photo) continue;
      if (!best) best = photo;
      if (!needWide || (photo.width >= 1200 && photo.width >= photo.height)) {
        best = photo;
        break;
      }
    } catch {
      // try the next title
    }
  }

  if (!best) {
    console.log(`FAILED ${fileName} (no photo found)`);
    return false;
  }

  try {
    await writeFile(target, await download(best.source));
    console.log(`saved  ${fileName}  (${best.width}x${best.height})`);
    return true;
  } catch {
    console.log(`FAILED ${fileName} (could not download)`);
    return false;
  }
}

await mkdir(OUT_DIR, { recursive: true });

let failed = 0;

// 1) Hero banner
if (!(await save("hero.jpg", HERO_TITLES, 1920, true))) failed++;
await wait(400);

// 2) One photo for every destination
for (const item of destinations) {
  const fileName = item.image.split("/").pop();
  if (!(await save(fileName, [item.wikiTitle], 1000, false))) failed++;
  await wait(400);
}

console.log(
  failed === 0
    ? "\nDone! All photos are in public/images. Now run: npm run dev"
    : `\nFinished, but ${failed} photo(s) failed. Check your internet and run the command again.`
);
