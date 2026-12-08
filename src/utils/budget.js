// Budget calculator for the Trip Planner (all prices are estimates in BDT).
// The price table is in src/data/costs.js. Hotels are in src/data/hotels.js.
//
// Total trip cost =
//     Transport   distance x price per km (start -> place 1 -> ... -> back home)
//   + Hotel       hotel price (chosen star) x rooms x nights
//   + Food        food of the travel style x place factor x days x people
//   + Local       local transport and small tickets x days x people
//   + Fees        ship / jeep / tour package of special places

import { getDistanceKm } from "./distance.js";
import { getStayOptions } from "../data/hotels.js";
import {
  TRANSPORT_MODES,
  TRAVEL_STYLES,
  getPlaceCost,
} from "../data/costs.js";

export { TRANSPORT_MODES, TRAVEL_STYLES };

// Straight-line distance is shorter than the real road. Roads bend, so we add 35%.
export const ROAD_FACTOR = 1.35;

// Two people share one room
export const PEOPLE_PER_ROOM = 2;

// Average speed on Bangladesh roads (used only to show an approximate time)
export const AVERAGE_SPEED_KMH = 40;

// Prices are never exact, so we show a range around the estimate
export const RANGE_LOW = 0.9;
export const RANGE_HIGH = 1.15;

export const DEFAULT_MODE = "bus_ac";
export const DEFAULT_STYLE = "standard";

export function getMode(mode) {
  return TRANSPORT_MODES[mode] ? mode : DEFAULT_MODE;
}

export function getStyle(style) {
  return TRAVEL_STYLES[style] ? style : DEFAULT_STYLE;
}

// The smallest number of days for a place (a tour package has a fixed length)
export function minDaysFor(destination) {
  const cost = getPlaceCost(destination);
  return cost.package ? cost.package.days : 1;
}

// The point used for the ROAD journey (for example Teknaf for Saint Martin)
function routePoint(destination) {
  const cost = getPlaceCost(destination);
  const point = cost.roadPoint || destination;
  return { name: destination.name, lat: Number(point.lat), lng: Number(point.lng) };
}

function startPoint(start) {
  return { name: start.label, lat: Number(start.lat), lng: Number(start.lng) };
}

function straightKm(a, b) {
  return getDistanceKm(a.lat, a.lng, b.lat, b.lng);
}

// Puts the places in a short route order (always go to the nearest next place).
// "start" can be null.
export function orderByNearest(start, destinations) {
  const remaining = [...destinations];
  const ordered = [];
  let current = start ? startPoint(start) : null;

  if (!current && remaining.length > 0) {
    const first = remaining.shift();
    ordered.push(first);
    current = routePoint(first);
  }

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestDistance = Infinity;
    remaining.forEach((item, index) => {
      const distance = straightKm(current, routePoint(item));
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });
    const next = remaining.splice(bestIndex, 1)[0];
    ordered.push(next);
    current = routePoint(next);
  }

  return ordered;
}

// Builds the legs of the journey: start -> place 1 -> ... -> back to start
function buildLegs(start, destinations) {
  const points = destinations.map(routePoint);
  let route = points;

  if (start) {
    const home = startPoint(start);
    route = [home, ...points, home];
  }

  const legs = [];
  for (let i = 0; i < route.length - 1; i++) {
    legs.push({
      from: route[i].name,
      to: route[i + 1].name,
      roadKm: straightKm(route[i], route[i + 1]) * ROAD_FACTOR,
    });
  }
  return legs;
}

export function getTransportCost(roadKm, mode, people) {
  const option = TRANSPORT_MODES[getMode(mode)];
  if (option.perVehicleKm) {
    const vehicles = Math.ceil(people / option.seats);
    return roadKm * option.perVehicleKm * vehicles;
  }
  return roadKm * option.perPersonKm * people;
}

// Picks the tour package level that matches the hotel choice
function pickPackageTier(pack, stars) {
  return pack.tiers.find((tier) => stars <= tier.maxStars) || pack.tiers[pack.tiers.length - 1];
}

// Calculates everything for one trip.
//   items  : [{ destination, days }]
//   stars  : 0 = no hotel, or 1, 2, 3, 4, 5
//   style  : "budget" | "standard" | "comfort"   (food)
//   mode   : a key of TRANSPORT_MODES
//   start  : { label, lat, lng } or null
export function estimateTrip({ items, people, stars, mode, style, start }) {
  const rooms = Math.ceil(people / PEOPLE_PER_ROOM);
  const foodPerDay = TRAVEL_STYLES[getStyle(style)].food;

  const rows = items.map(({ destination, days: wantedDays }) => {
    const cost = getPlaceCost(destination);
    const days = Math.max(wantedDays, minDaysFor(destination));
    const stay = stars > 0 ? getStayOptions(destination.id, stars) : null;
    const pack = cost.package || null;

    // Hotel nights: every night at the place. A tour package already includes
    // its nights, so only the night before leaving (in the city) is counted.
    const nights = pack ? 1 : days;
    const stayCost = stay ? stay.price * rooms * nights : 0;

    // Food and local transport (a package already includes the meals)
    const foodCost = pack ? 0 : Math.round(foodPerDay * cost.foodFactor) * days * people;
    const localCost = pack ? 0 : cost.local * days * people;

    // Fixed extra costs: tour package or ship / jeep
    let fee = null;
    if (pack) {
      const tier = pickPackageTier(pack, stars);
      fee = { label: `${tier.label}: ${pack.note}`, perPerson: tier.price };
    } else if (cost.fixed) {
      fee = cost.fixed;
    }
    const feeCost = fee ? fee.perPerson * people : 0;

    return {
      destination,
      days,
      nights,
      stay,
      stayCost,
      foodCost,
      localCost,
      fee,
      feeCost,
      isPackage: Boolean(pack),
      total: stayCost + foodCost + localCost + feeCost,
    };
  });

  const legs = buildLegs(start, items.map((item) => item.destination));
  const roadKm = legs.reduce((sum, leg) => sum + leg.roadKm, 0);
  const transportCost = Math.round(getTransportCost(roadKm, mode, people));

  const stayTotal = rows.reduce((sum, row) => sum + row.stayCost, 0);
  const foodTotal = rows.reduce((sum, row) => sum + row.foodCost, 0);
  const localTotal = rows.reduce((sum, row) => sum + row.localCost, 0);
  const feeTotal = rows.reduce((sum, row) => sum + row.feeCost, 0);
  const total = transportCost + stayTotal + foodTotal + localTotal + feeTotal;

  return {
    rows,
    legs,
    rooms,
    roadKm,
    hours: roadKm / AVERAGE_SPEED_KMH,
    transportCost,
    stayTotal,
    foodTotal,
    localTotal,
    feeTotal,
    total,
    low: Math.round(total * RANGE_LOW),
    high: Math.round(total * RANGE_HIGH),
  };
}

// Tries every hotel choice with every way of travelling.
// Returns a list of { stars, mode, total, fits } so the planner can show
// "how can I still make this trip with my money?".
export function buildOptions({ items, people, style, start, budget, starChoices }) {
  const options = [];
  for (const mode of Object.keys(TRANSPORT_MODES)) {
    for (const stars of starChoices) {
      const total = estimateTrip({ items, people, stars, mode, style, start }).total;
      options.push({ stars, mode, total, fits: budget > 0 && total <= budget });
    }
  }
  return options;
}

// The best choices that fit the budget: the most stars first, then the most
// comfortable way of travelling. Returns at most "limit" choices.
export function pickBestFits(options, limit = 3) {
  return options
    .filter((option) => option.fits)
    .sort(
      (a, b) =>
        b.stars - a.stars ||
        TRANSPORT_MODES[b.mode].comfort - TRANSPORT_MODES[a.mode].comfort ||
        a.total - b.total
    )
    .slice(0, limit);
}

