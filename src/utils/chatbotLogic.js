// The "brain" of the basic chatbot. It needs no AI and no key.
// It looks for keywords in the question and answers from the destination data.
// "list" is the list of destinations to use (the local backup list by default).
// It is used when the server is off, or when the AI is switched off or busy.

import destinations from "../data/destinations.js";

// Words ignored when we search for a destination name in the message
const IGNORE_WORDS = ["sea", "beach", "island", "valley", "fort", "lake", "saint"];

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

// Interest words -> words that appear in the destination text
const INTERESTS = [
  { ask: ["beach", "sea", "ocean", "island", "sunset"], find: ["beach", "sea", "island", "coral"], label: "beaches and islands" },
  { ask: ["hill", "hills", "mountain", "pahar", "trekking", "cloud"], find: ["hill", "valley", "mountain", "cloud"], label: "hills" },
  { ask: ["forest", "jungle", "tiger", "mangrove", "wildlife"], find: ["forest", "mangrove", "wildlife", "tiger"], label: "forests" },
  { ask: ["tea", "garden"], find: ["tea"], label: "tea gardens" },
  { ask: ["history", "historic", "fort", "mughal", "old"], find: ["fort", "mughal", "history", "historic"], label: "history" },
  { ask: ["lake", "boat", "boating", "river"], find: ["lake", "boat", "river"], label: "lakes and boating" },
];

// Makes text lowercase and removes symbols, so "Cox's" becomes "coxs"
const cleanText = (text) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "");

// Finds a destination mentioned in the message
export function findDestination(message, list = destinations) {
  const text = cleanText(message);

  return list.find((destination) => {
    const words = cleanText(destination.name)
      .split(" ")
      .filter((word) => !IGNORE_WORDS.includes(word));

    return words.some((word) => {
      // Remove a final "s" so "martins" also matches "martin"
      const key = word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word;
      return key.length > 2 && text.includes(key);
    });
  });
}

// Reads a money amount from the message: "15000", "15,000 tk", "15k", "15 hazar"
export function findAmount(message) {
  const text = message.toLowerCase().replace(/,/g, "");
  const match = text.match(/(\d+(?:\.\d+)?)\s*(k|hazar|hajar|thousand)?/);
  if (!match) return 0;

  let value = Number(match[1]);
  if (match[2]) value *= 1000;
  return value >= 500 ? value : 0; // small numbers are days or people, not money
}

// The months in which a place is good to visit ("November to March" -> 11, 12, 1, 2, 3)
export function bestMonths(bestTime) {
  const text = String(bestTime).toLowerCase();
  const found = MONTHS.map((name, index) => ({ index, at: text.indexOf(name) }))
    .filter((item) => item.at >= 0)
    .sort((a, b) => a.at - b.at);

  if (found.length === 0) return [];
  if (found.length === 1 || !/\bto\b|-/.test(text)) return found.map((item) => item.index);

  const result = [];
  let month = found[0].index;
  for (let i = 0; i < 12; i++) {
    result.push(month);
    if (month === found[1].index) break;
    month = (month + 1) % 12;
  }
  return result;
}

const names = (items) => items.map((item) => item.name).join(", ");

// Decides the answer for a question
export function getReply(message, list = destinations) {
  const text = cleanText(message);
  const words = text.split(" ");

  // Short words must match exactly, longer words can match inside the text
  const has = (...keywords) =>
    keywords.some((item) =>
      item.length >= 4 ? text.includes(item) : words.includes(item)
    );

  const destination = findDestination(message, list);
  const cheapest = [...list].sort((a, b) => a.costPerDay - b.costPerDay);

  // 1. The question is about a specific destination
  if (destination) {
    const name = destination.name;

    if (has("plan", "itinerary", "days", "day")) {
      const [first, second, third] = destination.highlights;
      return `A simple plan for ${name}: Day 1 - travel there (${destination.howToGo}) and relax. Day 2 - ${first || "explore the area"}${second ? `, then ${second}` : ""}. Day 3 - ${third || "free time and local food"}, then travel back. Use the Trip Planner to see the cost.`;
    }
    if (has("hotel", "stay", "resort", "room", "thakbo", "thakar", "lodge")) {
      return `Open the ${name} page and scroll to "Where to stay". It shows hotels near the place from 1-star (basic) to 5-star, with a typical price per night.`;
    }
    if (has("best time", "when", "season", "weather", "kokhon", "kobe")) {
      return `The best time to visit ${name} is ${destination.bestTime}.`;
    }
    if (has("cost", "budget", "price", "money", "expense", "much", "khoroch", "khorc", "taka")) {
      return `A rough estimate for ${name} is about ৳${destination.costPerDay} per person per day. Use the Trip Planner for your full budget with hotel, travel and food.`;
    }
    if (has("where", "location", "located", "address", "kothay")) {
      return `${name} is located in ${destination.location}.`;
    }
    if (has("how", "reach", "route", "transport", "way", "kivabe", "kibhabe", "jabo", "jete")) {
      return `How to go to ${name}: ${destination.howToGo}`;
    }
    if (has("highlight", "see", "attraction", "do", "famous", "things", "dekhar")) {
      return `Highlights of ${name}: ${destination.highlights.join(", ")}.`;
    }

    return `${destination.description} It is in ${destination.location}. Best time to visit: ${destination.bestTime}. You can also ask me about how to go, cost, hotels or a 3-day plan.`;
  }

  // 2. A month or a season ("Where can I go in December?")
  const monthIndex = MONTHS.findIndex((month) => text.includes(month));
  const seasonMonths = has("winter", "sheet") ? [10, 11, 0, 1] : has("summer", "grishmo") ? [2, 3, 4] : has("rain", "monsoon", "borsha") ? [5, 6, 7, 8] : [];
  const wanted = monthIndex >= 0 ? [monthIndex] : seasonMonths;
  if (wanted.length > 0) {
    const good = list.filter((item) => bestMonths(item.bestTime).some((m) => wanted.includes(m)));
    if (good.length > 0) {
      return `Good places for that time: ${names(good)}. Ask me for details of any place, for example "How to go to ${good[0].name}".`;
    }
    return "I do not have a place marked as best for that time. Most places here are best in the cooler months, November to March.";
  }

  // 3. Interests ("I like hills", "beach")
  const interest = INTERESTS.find((item) => has(...item.ask));
  if (interest && has("like", "love", "want", "where", "suggest", "recommend", "best", "ache", "chai", "bhalobashi", "places", "go")) {
    const matches = list.filter((item) => {
      const info = `${item.name} ${item.description} ${item.highlights.join(" ")}`.toLowerCase();
      return interest.find.some((word) => info.includes(word));
    });
    if (matches.length > 0) {
      return `For ${interest.label} I suggest: ${names(matches)}. Ask me about any of them.`;
    }
  }

  // 4. Money ("I have 15000 taka", "cheap places")
  const amount = findAmount(message);
  if (amount > 0 || has("cheap", "cheapest", "low cost", "student", "shasroy", "kom khoroch", "affordable")) {
    const picks = cheapest.slice(0, 3);
    const list3 = picks.map((item) => `${item.name} (about ৳${item.costPerDay}/day)`).join(", ");
    const extra = amount > 0 ? ` With ৳${amount.toLocaleString()} a short trip to one of them is possible.` : "";
    return `The cheapest places per day are: ${list3}.${extra} Open the Trip Planner and type your budget: it shows which hotel star and travel type fit your money.`;
  }

  // 5. General questions
  if (has("hello", "hey", "salam", "assalamu", "hi", "kemon acho", "namaskar")) {
    return "Hello! 👋 Ask me about any destination, for example 'Best time for Sylhet', 'Cheap places', or 'I like hills'.";
  }
  if (has("thank", "thanks", "dhonnobad", "shukriya")) {
    return "You are welcome! Happy travelling! 🌿";
  }
  if (has("bye", "goodbye", "khuda hafez")) {
    return "Goodbye! Have a safe trip. 🌿";
  }
  if (has("nearest", "nearby", "near", "closest", "kache")) {
    return "Open the 'Nearest Places' section and choose your starting city (or use your real location). It shows the closest destinations with the road distance.";
  }
  if (has("hotel", "stay", "resort", "room")) {
    return "Every destination page has a 'Where to stay' section with hotels from 1-star to 5-star near the place. The Trip Planner also shows hotels for the star you choose.";
  }
  if (has("favourite", "favorite", "save")) {
    return "Click the heart on any destination card to save it. You can see your saved places on the Favourites page.";
  }
  if (has("budget", "plan", "planner", "trip", "bhromon", "ghurte")) {
    return "Open the Trip Planner page. Add places, type your budget, choose the hotel star and how you travel. It shows if the trip fits and how to make it fit.";
  }
  if (has("list", "all", "places", "destinations", "show")) {
    return `Destinations: ${names(list)}.`;
  }
  if (has("contact")) {
    return "You can find our contact details in the Contact section at the bottom of the home page.";
  }
  if (has("help", "what can you do")) {
    return "I can help with best time, how to go, cost, hotels, highlights and a 3-day plan for a place. I can also suggest places by month, by interest (hills, beach, forest) or by budget.";
  }

  return "Sorry, I did not understand that. Try: 'Best time for Cox's Bazar', 'I like hills', 'Cheap places' or 'List places'.";
}
