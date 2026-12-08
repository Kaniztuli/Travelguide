// Planner: build a trip and check it against YOUR real budget.
//
// Total = Transport (from your starting point) + Hotel (by star) + Food +
// Local travel + special fees (see utils/budget.js and data/costs.js).
// If the trip is too expensive, the page shows which hotel star and which way
// of travelling (bus, train, car) still fit your money.
// All prices are estimates, not official prices.

import { useState, useEffect } from "react";
import { useDestinations } from "../context/DestinationsContext.jsx";
import { useStartLocation } from "../context/LocationContext.jsx";
import LocationPicker from "../components/LocationPicker.jsx";
import HotelSuggestions from "../components/HotelSuggestions.jsx";
import {
  estimateTrip,
  orderByNearest,
  buildOptions,
  pickBestFits,
  minDaysFor,
  getMode,
  getStyle,
  TRANSPORT_MODES,
  TRAVEL_STYLES,
  PEOPLE_PER_ROOM,
} from "../utils/budget.js";

const STAR_CHOICES = [0, 1, 2, 3, 4, 5];

const starLabel = (stars) => {
  if (stars === 0) return "No hotel";
  if (stars === 1) return "1-star (basic guest house)";
  return `${stars}-star hotel`;
};
const shortStar = (stars) => (stars === 0 ? "No hotel" : `${stars}★`);

const SHORT_MODE = {
  bus_nonac: "Bus non-AC",
  bus_ac: "Bus AC",
  train_shovan: "Train Shovan",
  train_ac: "Train AC",
  car: "Car",
  microbus: "Microbus",
};

const money = (value) => `৳${Math.round(value).toLocaleString()}`;
const thousands = (value) => `${(value / 1000).toFixed(1)}k`;

function readSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function Planner() {
  const { destinations } = useDestinations();
  const { location } = useStartLocation();

  // trip = list of { id, days }. Saved in the browser.
  const [trip, setTrip] = useState(() => readSaved("trip", []));
  const [settings, setSettings] = useState(() => {
    const saved = readSaved("tripSettings", {});
    return {
      budget: Number.isFinite(saved.budget) ? saved.budget : 25000,
      people: Number.isFinite(saved.people) && saved.people >= 1 ? saved.people : 2,
      stars: STAR_CHOICES.includes(saved.stars) ? saved.stars : 3,
      mode: getMode(saved.mode),
      style: getStyle(saved.style),
    };
  });
  const [selectedId, setSelectedId] = useState("");

  const { budget, people, stars, mode, style } = settings;

  useEffect(() => {
    try {
      localStorage.setItem("trip", JSON.stringify(trip));
      localStorage.setItem("tripSettings", JSON.stringify(settings));
    } catch {
      // The planner still works without saving
    }
  }, [trip, settings]);

  const changeSetting = (name, value) => {
    setSettings((previous) => ({ ...previous, [name]: value }));
  };

  const findDestination = (id) => destinations.find((d) => d.id === id);

  const addPlace = (idToAdd) => {
    const id = Number(idToAdd);
    const destination = findDestination(id);
    if (!destination || trip.some((item) => item.id === id)) return;
    setTrip([...trip, { id, days: Math.max(2, minDaysFor(destination)) }]);
    setSelectedId("");
  };

  const removePlace = (id) => setTrip(trip.filter((item) => item.id !== id));

  const changeDays = (id, value) => {
    const destination = findDestination(id);
    const smallest = destination ? minDaysFor(destination) : 1;
    const days = Math.min(30, Math.max(smallest, Number(value) || 1));
    setTrip(trip.map((item) => (item.id === id ? { ...item, days } : item)));
  };

  // Put the places in the shortest route order
  const sortByRoute = () => {
    const ordered = orderByNearest(
      location,
      trip.map((item) => findDestination(item.id)).filter(Boolean)
    );
    setTrip(ordered.map((d) => trip.find((item) => item.id === d.id)));
  };

  const applyChoice = (newStars, newMode) => {
    setSettings((previous) => ({ ...previous, stars: newStars, mode: newMode }));
  };

  // ----- Calculations -----
  const items = trip
    .map((item) => ({ destination: findDestination(item.id), days: item.days }))
    .filter((item) => item.destination);

  const calc = (list, starChoice = stars, modeChoice = mode) =>
    estimateTrip({ items: list, people, stars: starChoice, mode: modeChoice, style, start: location });

  const result = calc(items);
  const totalDays = result.rows.reduce((sum, row) => sum + row.days, 0);
  const hasBudget = budget > 0;
  const difference = budget - result.total;
  const withinBudget = hasBudget && difference >= 0;
  const usedPercent = hasBudget ? Math.min(100, Math.round((result.total / budget) * 100)) : 0;

  // Every hotel choice with every way of travelling (for the budget grid)
  const options =
    items.length > 0 && hasBudget
      ? buildOptions({ items, people, style, start: location, budget, starChoices: STAR_CHOICES })
      : [];
  const bestFits = pickBestFits(options, 3);
  const cheapest = options.length > 0 ? options.reduce((a, b) => (b.total < a.total ? b : a)) : null;
  const optionFor = (s, m) => options.find((o) => o.stars === s && o.mode === m);

  // Money saved by removing one day (hotel + food + local) at the current choices
  const dayRows = result.rows.filter((row) => !row.isPackage);
  const dayCount = dayRows.reduce((sum, row) => sum + row.days, 0);
  const oneDaySaving =
    dayCount > 0
      ? dayRows.reduce((sum, row) => sum + row.stayCost + row.foodCost + row.localCost, 0) / dayCount
      : 0;
  const canRemoveDay = result.rows.some((row) => row.days > minDaysFor(row.destination));

  // Money saved by eating in local restaurants (the "Budget" food style)
  const foodSaving =
    style === "budget"
      ? 0
      : result.total -
        estimateTrip({ items, people, stars, mode, style: "budget", start: location }).total;

  // Places that still fit in the remaining budget (2 days each)
  const remaining = hasBudget ? budget - result.total : 0;
  const affordable = hasBudget
    ? destinations
        .filter((d) => !trip.some((item) => item.id === d.id))
        .map((d) => {
          const days = Math.max(2, minDaysFor(d));
          const withPlace = calc([...items, { destination: d, days }]);
          return { destination: d, days, extra: withPlace.total - result.total };
        })
        .filter((entry) => entry.extra <= remaining)
        .sort((a, b) => a.extra - b.extra)
        .slice(0, 4)
    : [];

  const available = destinations.filter((d) => !trip.some((item) => item.id === d.id));
  const usesTrain = mode === "train_shovan" || mode === "train_ac";

  return (
    <div className="page-wrapper">
      <div className="container pb-5">
        <h2 className="section-title">Trip Planner and Budget Estimator</h2>
        <p className="section-subtitle">
          Tell us your real budget and starting point. We check if your trip fits and
          show how to make it fit.
        </p>

        {/* ---------- 1. Settings ---------- */}
        <div className="info-card mb-4">
          <h5 className="mb-3">1. Your budget and travel choices</h5>
          <div className="row g-3">
            <div className="col-6 col-md-3">
              <label className="form-label fw-semibold">Total budget (৳)</label>
              <input
                type="number"
                min="0"
                step="500"
                className="form-control"
                value={budget}
                onChange={(event) =>
                  changeSetting("budget", Math.max(0, Number(event.target.value) || 0))
                }
              />
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-semibold">People</label>
              <input
                type="number"
                min="1"
                max="50"
                className="form-control"
                value={people}
                onChange={(event) =>
                  changeSetting("people", Math.min(50, Math.max(1, Number(event.target.value) || 1)))
                }
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Food style</label>
              <select
                className="form-select"
                value={style}
                onChange={(event) => changeSetting("style", event.target.value)}
              >
                {Object.entries(TRAVEL_STYLES).map(([key, option]) => (
                  <option key={key} value={key}>
                    {option.label} - about ৳{option.food} a day
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Hotel</label>
              <select
                className="form-select"
                value={stars}
                onChange={(event) => changeSetting("stars", Number(event.target.value))}
              >
                {STAR_CHOICES.map((choice) => (
                  <option key={choice} value={choice}>
                    {starLabel(choice)}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Travel by</label>
              <select
                className="form-select"
                value={mode}
                onChange={(event) => changeSetting("mode", event.target.value)}
              >
                {Object.entries(TRANSPORT_MODES).map(([key, option]) => (
                  <option key={key} value={key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {usesTrain && (
            <p className="small text-muted mt-2 mb-0">
              🚆 Trains run only on some routes (for example Dhaka to Chattogram, Cox's
              Bazar, Sylhet, Khulna). Check Bangladesh Railway before you choose a train.
            </p>
          )}

          <hr />
          <LocationPicker />
        </div>

        {/* ---------- 2. Places ---------- */}
        <div className="info-card mb-4">
          <h5 className="mb-3">2. Choose your places</h5>
          <div className="row g-3 align-items-end">
            <div className="col-md-8">
              <label className="form-label fw-semibold">Add a place</label>
              <select
                className="form-select"
                value={selectedId}
                onChange={(event) => setSelectedId(event.target.value)}
              >
                <option value="">Choose a destination...</option>
                {available.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <button className="btn btn-main w-100" onClick={() => addPlace(selectedId)}>
                + Add to Trip
              </button>
            </div>
          </div>
        </div>

        {items.length === 0 && (
          <div className="no-results mb-4">
            <h4>🧳 Your trip is empty</h4>
            <p>Choose a destination above and click "Add to Trip".</p>
          </div>
        )}

        {items.length > 0 && (
          <>
            <div className="info-card mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <h5 className="mb-0">Your trip</h5>
                {items.length > 1 && (
                  <button className="btn btn-sm btn-outline-main no-print" onClick={sortByRoute}>
                    ↕ Best order (shortest route)
                  </button>
                )}
              </div>

              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Place</th>
                      <th>Days</th>
                      <th>Hotel (৳)</th>
                      <th>Food and local (৳)</th>
                      <th className="no-print"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row) => (
                      <tr key={row.destination.id}>
                        <td>
                          {row.destination.name}
                          {row.fee && (
                            <div className="small text-muted">
                              + {row.fee.label}: {money(row.feeCost)}
                            </div>
                          )}
                        </td>
                        <td style={{ width: "110px" }}>
                          <input
                            type="number"
                            min={minDaysFor(row.destination)}
                            max="30"
                            className="form-control form-control-sm"
                            value={row.days}
                            onChange={(event) => changeDays(row.destination.id, event.target.value)}
                          />
                          {row.isPackage && <div className="small text-muted">package</div>}
                        </td>
                        <td>
                          {stars === 0 ? "-" : money(row.stayCost)}
                          {row.isPackage && stars > 0 && (
                            <div className="small text-muted">1 night in the city</div>
                          )}
                          {row.stay && !row.stay.exact && (
                            <div className="small text-muted">
                              no {stars}★ nearby, using {row.stay.stars}★
                            </div>
                          )}
                        </td>
                        <td>{row.isPackage ? "included" : money(row.foodCost + row.localCost)}</td>
                        <td className="no-print">
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removePlace(row.destination.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="small text-muted mb-0">
                🚌 Route:{" "}
                {[location ? location.label : null, ...items.map((i) => i.destination.name), location ? location.label : null]
                  .filter(Boolean)
                  .join(" → ")}
                {result.roadKm > 0 && (
                  <>
                    {" "}
                    (about {Math.round(result.roadKm)} km by road, roughly{" "}
                    {result.hours.toFixed(1)} hours of driving)
                  </>
                )}
              </p>
              {!location && (
                <p className="small text-danger mb-0 mt-1">
                  Choose a starting point above to include the cost of travelling to the
                  first place and back home.
                </p>
              )}
            </div>

            {/* ---------- 3. Budget result ---------- */}
            <div className="info-card mb-4">
              <h5 className="mb-3">3. Does it fit your budget?</h5>

              <div className="row g-2 mb-3">
                <div className="col-6 col-md-4">🚌 Transport: <strong>{money(result.transportCost)}</strong></div>
                <div className="col-6 col-md-4">🏨 Hotel: <strong>{stars === 0 ? "none" : money(result.stayTotal)}</strong></div>
                <div className="col-6 col-md-4">🍽️ Food: <strong>{money(result.foodTotal)}</strong></div>
                <div className="col-6 col-md-4">🛺 Local travel: <strong>{money(result.localTotal)}</strong></div>
                <div className="col-6 col-md-4">🎫 Ship, jeep, packages: <strong>{money(result.feeTotal)}</strong></div>
              </div>

              <p className="fs-5 mb-1">
                💰 Estimated total: <strong>{money(result.total)}</strong>
                {hasBudget && <> of your <strong>{money(budget)}</strong> budget</>}
              </p>
              <p className="small text-muted mb-1">
                Real prices vary, so expect between {money(result.low)} and {money(result.high)}.
              </p>
              <p className="mb-2">
                🗓️ {totalDays} days · 👥 {people} {people === 1 ? "person" : "people"} · 🛏️ {result.rooms}{" "}
                {result.rooms === 1 ? "room" : "rooms"} · Per person:{" "}
                <strong>{money(result.total / people)}</strong>
              </p>

              {hasBudget ? (
                <>
                  <div className="progress mb-2" style={{ height: "18px" }}>
                    <div
                      className={`progress-bar ${
                        withinBudget ? (usedPercent > 85 ? "bg-warning" : "bg-success") : "bg-danger"
                      }`}
                      role="progressbar"
                      style={{ width: `${usedPercent}%` }}
                      aria-valuenow={usedPercent}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    >
                      {usedPercent}%
                    </div>
                  </div>

                  {withinBudget ? (
                    <div className="alert alert-success mb-0">
                      ✅ Your trip fits. You will have about <strong>{money(difference)}</strong> left.
                      {budget < result.high && (
                        <> Prices can be higher, so keep a small reserve of about {money(result.high - result.total)}.</>
                      )}
                    </div>
                  ) : (
                    <div className="alert alert-danger mb-0">
                      ⚠️ Over budget by <strong>{money(-difference)}</strong>. See the next
                      section to make this trip fit your money.
                    </div>
                  )}
                </>
              ) : (
                <div className="alert alert-info mb-0">Type your budget above to see if the trip fits.</div>
              )}
            </div>

            {/* ---------- 4. Make it fit ---------- */}
            {hasBudget && (
              <div className="info-card mb-4 no-print-break">
                <h5 className="mb-3">4. Make it fit your budget</h5>

                {bestFits.length > 0 ? (
                  <>
                    <p className="mb-2">
                      You can still visit these places with {money(budget)}. Best choices that fit:
                    </p>
                    <ul className="list-unstyled mb-3">
                      {bestFits.map((option) => (
                        <li
                          key={`${option.stars}-${option.mode}`}
                          className="d-flex flex-wrap align-items-center gap-2 mb-2"
                        >
                          <span>
                            <strong>{starLabel(option.stars)}</strong> +{" "}
                            <strong>{TRANSPORT_MODES[option.mode].label}</strong> ={" "}
                            {money(option.total)}
                          </span>
                          {option.stars === stars && option.mode === mode ? (
                            <span className="badge text-bg-success">your choice</span>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-main no-print"
                              onClick={() => applyChoice(option.stars, option.mode)}
                            >
                              Use this
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <div className="alert alert-warning">
                    With {money(budget)} this trip does not fit, even with the cheapest choices.
                    The lowest possible cost is about{" "}
                    <strong>{cheapest ? money(cheapest.total) : "-"}</strong>{" "}
                    ({cheapest ? `${starLabel(cheapest.stars)} + ${TRANSPORT_MODES[cheapest.mode].label}` : ""}).
                    Try fewer days, fewer places, a nearer place, or a bigger budget.
                  </div>
                )}

                {!withinBudget && foodSaving > 0 && (
                  <p className="small mb-2">
                    💡 Choosing the <strong>Budget</strong> food style (local restaurants) saves
                    about <strong>{money(foodSaving)}</strong>.{" "}
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 align-baseline no-print"
                      onClick={() => changeSetting("style", "budget")}
                    >
                      Use it
                    </button>
                  </p>
                )}

                {!withinBudget && canRemoveDay && oneDaySaving > 0 && (
                  <p className="small mb-3">
                    💡 Each day you remove saves about <strong>{money(oneDaySaving)}</strong>.
                    Change the number of days in the table above.
                  </p>
                )}

                <h6>All hotel and travel choices for your trip</h6>
                <p className="small text-muted mb-2">
                  Green = fits your budget, red = too much. Click a box to use it.
                </p>
                <div className="table-responsive">
                  <table className="table table-sm text-center align-middle budget-grid mb-2">
                    <thead>
                      <tr>
                        <th className="text-start">Hotel</th>
                        {Object.keys(TRANSPORT_MODES).map((key) => (
                          <th key={key}>{SHORT_MODE[key]}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {STAR_CHOICES.map((starChoice) => (
                        <tr key={starChoice}>
                          <th className="text-start">{shortStar(starChoice)}</th>
                          {Object.keys(TRANSPORT_MODES).map((key) => {
                            const option = optionFor(starChoice, key);
                            const current = starChoice === stars && key === mode;
                            return (
                              <td key={key}>
                                <button
                                  type="button"
                                  className={`grid-cell ${option.fits ? "fits" : "over"} ${current ? "current" : ""}`}
                                  onClick={() => applyChoice(starChoice, key)}
                                  title={`${starLabel(starChoice)} + ${TRANSPORT_MODES[key].label}: ${money(option.total)}`}
                                >
                                  {thousands(option.total)}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="small text-muted mb-3">Totals are in thousands of taka (20.9k = ৳20,900).</p>

                <h6>Places you can still add (about 2 days each)</h6>
                {affordable.length > 0 ? (
                  <ul className="list-unstyled mb-0">
                    {affordable.map((entry) => (
                      <li key={entry.destination.id} className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <span>
                          {entry.destination.name}{" "}
                          <span className="text-muted">(about +{money(entry.extra)})</span>
                        </span>
                        <button
                          className="btn btn-sm btn-outline-main no-print"
                          onClick={() => addPlace(entry.destination.id)}
                        >
                          + Add
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted mb-0">No other place fits in the remaining budget.</p>
                )}
              </div>
            )}

            {/* ---------- 5. Hotels ---------- */}
            <div className="info-card mb-4">
              <h5 className="mb-3">5. Where to stay (closest to each place)</h5>
              {stars === 0 ? (
                <p className="text-muted mb-0">
                  You chose "No hotel". Pick a hotel star above to see hotels near each place.
                </p>
              ) : (
                items.map((item) => (
                  <div key={item.destination.id} className="mb-4">
                    <h6 className="text-primary">
                      {item.destination.name} · {stars}-star
                    </h6>
                    <HotelSuggestions destination={item.destination} stars={stars} />
                  </div>
                ))
              )}
            </div>

            <div className="mb-4 d-flex flex-wrap gap-2 no-print">
              <button className="btn btn-main" onClick={() => window.print()}>
                🖨️ Print / Save as PDF
              </button>
              <button className="btn btn-outline-main" onClick={() => setTrip([])}>
                Clear Trip
              </button>
            </div>
          </>
        )}

        {/* ---------- How it is calculated ---------- */}
        <details className="info-card">
          <summary className="fw-semibold">How is the cost calculated?</summary>
          <ul className="mt-3 mb-2">
            <li>
              <strong>Transport:</strong> straight-line distance × 1.35 (roads bend) × price per km.
              Bus non-AC ৳3/km, bus AC ৳4.8/km, train Shovan ৳1.45/km, train AC seat ৳2.95/km per
              person. Private car ৳22/km and microbus ৳32/km per vehicle. The route is
              start → places → back to start. For Saint Martin the road ends at Teknaf, for
              Sajek at Khagrachhari, for the Sundarbans at Khulna.
            </li>
            <li>
              <strong>Hotel:</strong> average room price of the hotels we list near the place ×
              rooms ({PEOPLE_PER_ROOM} people share 1 room) × nights (one night for every day).
            </li>
            <li>
              <strong>Food:</strong> ৳500 / ৳900 / ৳1,600 a day (budget / standard / comfortable) ×
              people × days. Islands and hills cost a little more.
            </li>
            <li>
              <strong>Local travel:</strong> CNG, rickshaw, boat and small tickets, about ৳250 to
              ৳700 a day depending on the place.
            </li>
            <li>
              <strong>Ship, jeep and packages:</strong> Saint Martin ship about ৳3,500, Sajek shared
              Chander Gari about ৳1,000, Sundarbans 3-day cruise package ৳9,000 / ৳14,000 / ৳22,000.
            </li>
          </ul>
          <small className="text-muted">
            * Estimates based on typical 2025-2026 prices (bus, train, ship and tour package
            prices published by operators). Real prices change with the season, weekends and
            holidays. The price table is in src/data/costs.js.
          </small>
        </details>
      </div>
    </div>
  );
}

export default Planner;
