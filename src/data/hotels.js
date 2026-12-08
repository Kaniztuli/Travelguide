// Hotel suggestions for every destination (by star rating).
//
// IMPORTANT: this is SAMPLE data for planning.
//  - Star ratings are different on different booking sites.
//  - "price" = a typical price for one double room for one night in BDT.
//    Real prices change with the season, weekends and holidays (Nov-Feb is higher).
//  - "km" = approximate distance from the hotel to the destination.
// Always check the hotel's own page or a booking site before you book.
//
// The keys (1, 2, 3 ...) are the destination ids.
// Where a place has no hotel of some star, the website shows the closest
// star group instead and tells the visitor about it.

const hotelsByDestination = {
  // 1 - Cox's Bazar Sea Beach
  1: [
    { name: "Hotel Sea Queen", stars: 2, area: "Kolatoli, Cox's Bazar", km: 2, price: 1800 },
    { name: "Hotel Cox Rotana", stars: 2, area: "Marine Drive, Kolatoli", km: 2.5, price: 1600 },
    { name: "Hotel Sea Crown", stars: 3, area: "Kolatoli, Cox's Bazar", km: 2, price: 3500 },
    { name: "Prime Park Hotel", stars: 3, area: "Kolatoli, Cox's Bazar", km: 2, price: 4500 },
    { name: "Laguna Beach Hotel & Resort", stars: 3, area: "Kolatoli Road", km: 2.5, price: 4500 },
    { name: "Best Western Heritage", stars: 4, area: "Kolatoli Circle", km: 2, price: 6500 },
    { name: "Royal Pearl Suites", stars: 4, area: "Kolatoli Road", km: 2.5, price: 7000 },
    { name: "Grace Cox Smart Hotel", stars: 4, area: "Kolatoli, Cox's Bazar", km: 2.5, price: 6500 },
    { name: "Sayeman Beach Resort", stars: 5, area: "Hotel Motel Zone, Kolatoli", km: 3, price: 12000 },
    { name: "Ocean Paradise Hotel & Resort", stars: 5, area: "Kolatoli, Cox's Bazar", km: 3, price: 10000 },
    {
      name: "Sea Pearl Beach Resort & Spa",
      stars: 5,
      area: "Inani, Ukhia",
      km: 30,
      price: 15000,
      note: "Quiet resort near Inani beach, far from the main town.",
    },
  ],

  // 2 - Sajek Valley (hill cottages, not officially star rated)
  2: [
    {
      name: "Sheari Eco Cottage Sajek",
      stars: 2,
      area: "Sajek Valley",
      km: 1,
      price: 3000,
      note: "Hill cottage. Sajek has no official star hotels.",
    },
    {
      name: "Megh Kabbo Hilltop Cottage",
      stars: 2,
      area: "Sajek Valley",
      km: 1,
      price: 4500,
      note: "Hill cottage. Sajek has no official star hotels.",
    },
  ],

  // 3 - Sundarbans (stay in Khulna, boat tours start from Mongla)
  3: [
    { name: "Western Inn International", stars: 2, area: "Lower Jessore Road, Khulna", km: 50, price: 2200 },
    { name: "Hotel Citizen", stars: 2, area: "Khulna city", km: 50, price: 1800 },
    { name: "Hotel Pushpo Bilash", stars: 3, area: "Khulna city", km: 50, price: 2200 },
    { name: "Hotel City Inn Ltd.", stars: 3, area: "Khulna city", km: 50, price: 3500 },
    { name: "Hotel Castle Salam", stars: 3, area: "KDA Avenue, Khulna", km: 50, price: 3500 },
    { name: "Tiger Garden International Hotel", stars: 3, area: "Khulna city", km: 50, price: 3800 },
  ],

  // 4 - Sylhet (hotels are in Sylhet city)
  4: [
    { name: "Hotel Grand Brothers", stars: 2, area: "Sylhet city", km: 2, price: 2000 },
    { name: "Almas Hotel Sylhet", stars: 2, area: "Sylhet city", km: 2, price: 1800 },
    { name: "La Vista Hotel", stars: 3, area: "Sylhet city", km: 3, price: 2800 },
    { name: "Hotel Grand Surma", stars: 3, area: "Sylhet city", km: 2, price: 3000 },
    { name: "Hotel Garden Inn", stars: 3, area: "Sylhet city", km: 2, price: 2700 },
    { name: "Hotel Noorjahan Grand", stars: 4, area: "Sylhet city", km: 2, price: 4500 },
    { name: "Grand Palace Hotel & Resorts", stars: 4, area: "Sylhet city", km: 3, price: 6500 },
    { name: "Rose View Hotel", stars: 5, area: "Shahjalal Upashahar", km: 3, price: 8500 },
    { name: "Grand Sylhet Hotel & Resort", stars: 5, area: "Sylhet city", km: 4, price: 9500 },
  ],

  // 5 - Sreemangal
  5: [
    { name: "Green Park Tea Resort", stars: 2, area: "Sreemangal", km: 3, price: 1800 },
    { name: "Sreemangal Cottage", stars: 2, area: "Sreemangal", km: 2, price: 2000 },
    { name: "Tea Heaven Resort", stars: 3, area: "Sreemangal", km: 2, price: 2800 },
    { name: "Grand Selim Resort & Tour", stars: 3, area: "Sreemangal town", km: 1, price: 3000 },
    { name: "Balishira Resort", stars: 3, area: "Kamalganj", km: 12, price: 4500 },
    { name: "SKD Amar Bari Luxury Resort", stars: 3, area: "Sreemangal", km: 3, price: 4500 },
    { name: "Grand Sultan Tea Resort & Golf", stars: 5, area: "Bhanugach Road, Kamalganj", km: 4, price: 11000 },
  ],

  // 6 - Saint Martin's Island (island resorts, then Cox's Bazar for 4-5 star)
  6: [
    { name: "Blue Rain Resort", stars: 2, area: "Golachipa, Saint Martin", km: 1, price: 4500 },
    { name: "Kingshuk Beach Resort", stars: 2, area: "West Beach, Saint Martin", km: 1.5, price: 5500 },
    { name: "Blue Marine Resort", stars: 2, area: "Near Saint Martin Bazaar", km: 0.5, price: 6500 },
    { name: "Sand Castle Beach Resort", stars: 2, area: "Golachipa, Saint Martin", km: 1.5, price: 8000 },
    { name: "Hyperion Sea View", stars: 3, area: "Post Office Road, Saint Martin", km: 0.5, price: 7000 },
    {
      name: "Best Western Heritage",
      stars: 4,
      area: "Kolatoli, Cox's Bazar",
      km: 120,
      price: 6500,
      note: "No 4-star on the island. Stay in Cox's Bazar and take the ship from Teknaf.",
    },
    {
      name: "Grace Cox Smart Hotel",
      stars: 4,
      area: "Kolatoli, Cox's Bazar",
      km: 120,
      price: 6500,
      note: "No 4-star on the island. Stay in Cox's Bazar and take the ship from Teknaf.",
    },
    {
      name: "Ocean Paradise Hotel & Resort",
      stars: 5,
      area: "Kolatoli, Cox's Bazar",
      km: 120,
      price: 10000,
      note: "No 5-star on the island. Stay in Cox's Bazar and take the ship from Teknaf.",
    },
    {
      name: "Sayeman Beach Resort",
      stars: 5,
      area: "Kolatoli, Cox's Bazar",
      km: 120,
      price: 12000,
      note: "No 5-star on the island. Stay in Cox's Bazar and take the ship from Teknaf.",
    },
  ],

  // 7 - Bandarban
  7: [
    { name: "Hotel Green Land", stars: 2, area: "Bandarban town", km: 1, price: 2000 },
    { name: "Hotel Hill View", stars: 2, area: "Bandarban town", km: 1, price: 2200 },
    { name: "Hill Crown Hotel & Resort", stars: 3, area: "Bandarban", km: 2, price: 2500 },
    { name: "Nilambori Resort", stars: 3, area: "Nilachal Road", km: 3.5, price: 4000 },
    { name: "Six View Hill Resort", stars: 3, area: "Milonchori", km: 3.5, price: 4500 },
    { name: "Fanush Resort", stars: 3, area: "Bandarban", km: 2.5, price: 5000 },
    {
      name: "The Peninsula Chittagong",
      stars: 5,
      area: "Chattogram city",
      km: 85,
      price: 11000,
      note: "No 5-star in Bandarban. This is in Chattogram city (about 2.5 hours away).",
    },
    {
      name: "Radisson Blu Chattogram Bay View",
      stars: 5,
      area: "Chattogram city",
      km: 85,
      price: 14000,
      note: "No 5-star in Bandarban. This is in Chattogram city (about 2.5 hours away).",
    },
  ],

  // 8 - Kaptai Lake (stay in Rangamati)
  8: [
    { name: "Hotel Square Park", stars: 2, area: "Rangamati", km: 3, price: 2500 },
    { name: "Hotel Hill Ambassador", stars: 2, area: "Rangamati", km: 3, price: 2700 },
    { name: "Hotel Green Castle", stars: 2, area: "Rangamati", km: 3, price: 3500 },
    {
      name: "The Peninsula Chittagong",
      stars: 5,
      area: "Chattogram city",
      km: 75,
      price: 11000,
      note: "No 5-star near the lake. This is in Chattogram city (about 2 hours away).",
    },
    {
      name: "Radisson Blu Chattogram Bay View",
      stars: 5,
      area: "Chattogram city",
      km: 75,
      price: 14000,
      note: "No 5-star near the lake. This is in Chattogram city (about 2 hours away).",
    },
  ],

  // 9 - Kuakata
  9: [
    { name: "Hotel Banorupa", stars: 2, area: "Kuakata sea beach", km: 0.8, price: 1800 },
    { name: "Hotel Nice Look", stars: 2, area: "Kuakata sea beach", km: 0.6, price: 2500 },
    { name: "Kuakata Grand Hotel & Sea Resort", stars: 2, area: "Sabirul Way, Kuakata", km: 0.5, price: 4000 },
    { name: "Hotel Aman International", stars: 3, area: "Sea Beach, Kalapara", km: 0.5, price: 2800 },
    { name: "The Marwah Kuakata", stars: 3, area: "Kuakata sea beach", km: 0.4, price: 4500 },
    { name: "Best Southern Hotel", stars: 3, area: "Sabirul Way, Kalapara", km: 0.5, price: 5000 },
    { name: "D'more Kuakata Hotel & Resort", stars: 4, area: "Kuakata sea beach", km: 0.3, price: 6000 },
  ],

  // 10 - Lalbagh Fort (Dhaka)
  10: [
    { name: "Laurel Hotel", stars: 2, area: "Gulshan, Dhaka", km: 12, price: 3000 },
    { name: "Richmond Hotel & Suites", stars: 3, area: "Gulshan-1, Dhaka", km: 12, price: 3500 },
    { name: "Hotel Lake View Plaza", stars: 3, area: "Gulshan, Dhaka", km: 12, price: 3500 },
    { name: "Hotel Gulshan Lake View", stars: 3, area: "Gulshan, Dhaka", km: 12, price: 3500 },
    { name: "Hotel Purbani International", stars: 4, area: "Dilkusha, Motijheel", km: 5, price: 6000 },
    { name: "Hotel Omni Residency", stars: 4, area: "Gulshan, Dhaka", km: 13, price: 7500 },
    { name: "Best Western Plus Maple Leaf", stars: 4, area: "Airport Road, Dhaka", km: 15, price: 9000 },
    { name: "Pan Pacific Sonargaon Dhaka", stars: 5, area: "Kawran Bazar", km: 6, price: 14000 },
    { name: "Radisson Blu Dhaka Water Garden", stars: 5, area: "Dhaka Cantonment", km: 11, price: 14000 },
    { name: "Hotel Sarina", stars: 5, area: "Banani, Dhaka", km: 11, price: 13000 },
  ],
};

// 1-star = basic guest houses and budget hotels. We do not list names for them
// because they change often. Ask for the room and the price before you pay.
const BASIC_NOTE = "Basic guest house or budget hotel. Ask to see the room and the price first.";
const basicGuestHouses = {
  1: { name: "Budget guest houses near Kolatoli", area: "Kolatoli, Cox's Bazar", km: 2.5, price: 1000 },
  2: { name: "Local guest houses and homestays", area: "Sajek Valley", km: 1, price: 1200 },
  3: { name: "Budget guest houses in Khulna", area: "Khulna city", km: 50, price: 900 },
  4: { name: "Budget guest houses near the bus stand", area: "Sylhet city", km: 2, price: 1100 },
  5: { name: "Budget guest houses in Sreemangal town", area: "Sreemangal", km: 1, price: 1000 },
  6: { name: "Economy rooms on the island", area: "Saint Martin's Island", km: 1, price: 2000 },
  7: { name: "Hotel Plaza", area: "Bandarban town", km: 1, price: 1500 },
  8: { name: "Budget guest houses in Rangamati", area: "Rangamati town", km: 3, price: 1200 },
  9: { name: "Budget guest houses near the beach", area: "Kuakata sea beach", km: 0.8, price: 1000 },
  10: { name: "Budget hotels in Old Dhaka", area: "Gulistan, Sadarghat", km: 3, price: 1200 },
};

for (const [id, house] of Object.entries(basicGuestHouses)) {
  hotelsByDestination[id].push({ stars: 1, note: BASIC_NOTE, ...house });
}

// Typical price for one room per night, used for a NEW destination that has
// no hotel list yet (for example a place added from the Admin page).
export const DEFAULT_PRICE_BY_STARS = { 1: 1200, 2: 2500, 3: 4000, 4: 7000, 5: 12000 };

export const STAR_OPTIONS = [1, 2, 3, 4, 5];

function averagePrice(hotels) {
  const total = hotels.reduce((sum, hotel) => sum + hotel.price, 0);
  return Math.round(total / hotels.length / 100) * 100;
}

// Finds the hotels for a star group near a destination.
// If there is no hotel with exactly that star, it uses the closest star group
// (if two are equally close, the cheaper one).
// Returns { hotels, stars, exact, hasData, price }
export function getStayOptions(destinationId, stars) {
  const all = hotelsByDestination[destinationId];

  // No list for this destination -> use a typical price
  if (!all || all.length === 0) {
    return {
      hotels: [],
      stars,
      exact: true,
      hasData: false,
      price: DEFAULT_PRICE_BY_STARS[stars] || 0,
    };
  }

  let usedStars = stars;
  let group = all.filter((hotel) => hotel.stars === stars);

  if (group.length === 0) {
    const available = [...new Set(all.map((hotel) => hotel.stars))];
    usedStars = available.sort(
      (a, b) => Math.abs(a - stars) - Math.abs(b - stars) || a - b
    )[0];
    group = all.filter((hotel) => hotel.stars === usedStars);
  }

  const hotels = [...group].sort((a, b) => a.km - b.km || a.price - b.price);

  return {
    hotels,
    stars: usedStars,
    exact: usedStars === stars,
    hasData: true,
    price: averagePrice(hotels),
  };
}

export default hotelsByDestination;
