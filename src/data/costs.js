// REAL-WORLD PRICE TABLE for the Trip Planner (all prices in BDT, per person
// unless written otherwise). These are ESTIMATES made from typical 2025-2026
// prices. Real prices change with the season, weekends, holidays and operator,
// so always check before you pay. Edit the numbers here when prices change.
//
// Where the numbers come from (checked November 2026):
//  - Dhaka to Cox's Bazar (about 390 km): non-AC bus Tk 900-1,300 (government
//    fare about Tk 1,100 incl. tolls), AC economy bus Tk 1,600-2,000.
//    -> non-AC about Tk 3/km, AC about Tk 4.8/km (bus fares were raised in 2026).
//  - Train Dhaka to Cox's Bazar: Shovan chair about Tk 565, AC seat about Tk 1,156.
//    -> Shovan about Tk 1.45/km, AC seat about Tk 2.95/km.
//  - Saint Martin ship (round trip): Tk 800-1,600 from Teknaf, Tk 1,800-3,000
//    from Cox's Bazar; some 2026 season tickets start near Tk 4,200.
//  - Sundarbans: 3-day / 2-night cruise packages cost about Tk 7,500 (regular
//    ship) to Tk 25,000 (premium AC ship). Meals, cabin and forest fees included.
//  - Sajek: shared "Chander Gari" jeep about Tk 800-1,200 per person (round trip,
//    8-12 people share a jeep); local lodge food about Tk 400-700 a day.
//  - Car / microbus hire per km is a rough guess (no fixed government rate).

// ---------- How you travel between cities ----------
export const TRANSPORT_MODES = {
  bus_nonac: { label: "Bus (non-AC)", perPersonKm: 3.0, comfort: 1 },
  bus_ac: { label: "Bus (AC)", perPersonKm: 4.8, comfort: 3 },
  train_shovan: { label: "Train (Shovan chair)", perPersonKm: 1.45, comfort: 2, trainNote: true },
  train_ac: { label: "Train (AC seat)", perPersonKm: 2.95, comfort: 4, trainNote: true },
  car: { label: "Private car (4 seats)", perVehicleKm: 22, seats: 4, comfort: 5 },
  microbus: { label: "Microbus (10 seats)", perVehicleKm: 32, seats: 10, comfort: 6 },
};

// ---------- Food per person per day (3 meals + tea / snacks) ----------
export const TRAVEL_STYLES = {
  budget: { label: "Budget (local restaurants)", food: 500 },
  standard: { label: "Standard (good restaurants)", food: 900 },
  comfort: { label: "Comfortable (hotel / resort food)", food: 1600 },
};

// ---------- Costs of each place (matched by the place name) ----------
//  local      = local transport (CNG, rickshaw, boat) and small entry tickets,
//               per person per day
//  foodFactor = food is more expensive on islands and in the hills
//  fixed      = one extra cost per person for the whole visit (ship, jeep ...)
//  roadPoint  = the town where the road trip really ends (the last part is by
//               ship or jeep, which is already inside "fixed" or "package")
//  package    = a fixed tour package that includes stay and meals
export const PLACE_COSTS = [
  {
    match: /cox/i,
    local: 450,
    foodFactor: 1.1,
  },
  {
    match: /sajek/i,
    local: 300,
    foodFactor: 1.2,
    fixed: { label: "Shared Chander Gari jeep (round trip)", perPerson: 1000 },
    roadPoint: { name: "Khagrachhari", lat: 23.1193, lng: 91.9847 },
  },
  {
    match: /sundarban/i,
    local: 0,
    foodFactor: 0,
    roadPoint: { name: "Khulna", lat: 22.8456, lng: 89.5403 },
    package: {
      days: 3,
      nights: 2,
      tiers: [
        { maxStars: 2, label: "Regular tourist ship", price: 9000 },
        { maxStars: 3, label: "AC tourist ship", price: 14000 },
        { maxStars: 5, label: "Premium AC cruise", price: 22000 },
      ],
      note: "3 days / 2 nights on a boat. Cabin, all meals, guide and forest fees are included.",
    },
  },
  {
    match: /sylhet|ratargul|jaflong/i,
    local: 500,
    foodFactor: 1,
  },
  {
    match: /sreemangal|srimangal/i,
    local: 400,
    foodFactor: 1,
  },
  {
    match: /saint martin|st\.? martin/i,
    local: 250,
    foodFactor: 1.4,
    fixed: { label: "Ship round trip + marine park fee", perPerson: 3500 },
    roadPoint: { name: "Teknaf", lat: 20.8631, lng: 92.3009 },
  },
  {
    match: /bandarban/i,
    local: 700,
    foodFactor: 1.1,
  },
  {
    match: /kaptai|rangamati/i,
    local: 500,
    foodFactor: 1,
  },
  {
    match: /kuakata/i,
    local: 350,
    foodFactor: 1,
  },
  {
    match: /lalbagh|dhaka/i,
    local: 300,
    foodFactor: 1,
  },
];

// A place that is not in the list (for example added from the Admin page)
export const DEFAULT_PLACE_COST = { local: 500, foodFactor: 1 };

export function getPlaceCost(destination) {
  const name = String((destination && destination.name) || "");
  return PLACE_COSTS.find((item) => item.match.test(name)) || DEFAULT_PLACE_COST;
}

