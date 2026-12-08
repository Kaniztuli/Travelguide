// Checks the data sent to the server before it is saved.
// Never trust data from the browser: always check it on the server.

// Turns "12.5" or 12.5 into a number. Anything else becomes NaN.
function toNumber(value) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return NaN;
}

export function validateDestination(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  // Reads one text field, checks length, and remembers any error
  const text = (field, label, max, required = true) => {
    const value = typeof data[field] === "string" ? data[field].trim() : "";
    if (required && !value) errors.push(`${label} is required.`);
    if (value.length > max) errors.push(`${label} must be at most ${max} characters.`);
    return value;
  };

  const name = text("name", "Name", 120);
  const location = text("location", "Location", 160);
  const description = text("description", "Description", 600);
  const bestTime = text("bestTime", "Best time", 120);
  const howToGo = text("howToGo", "How to go", 400);
  const image = text("image", "Image", 300, false);
  const wikiTitle = text("wikiTitle", "Wikipedia title", 120, false);

  if (image && !/^(\/[\w\-./]+|https?:\/\/\S+)$/.test(image)) {
    errors.push("Image must look like /images/name.jpg or start with http:// or https://");
  }

  const lat = toNumber(data.lat);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    errors.push("Latitude must be a number between -90 and 90.");
  }

  const lng = toNumber(data.lng);
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    errors.push("Longitude must be a number between -180 and 180.");
  }

  const costPerDay = toNumber(data.costPerDay);
  if (!Number.isInteger(costPerDay) || costPerDay < 0 || costPerDay > 1000000) {
    errors.push("Cost per day must be a whole number between 0 and 1000000.");
  }

  // Highlights can be a list or one text separated by commas
  let highlights = [];
  if (Array.isArray(data.highlights)) highlights = data.highlights;
  else if (typeof data.highlights === "string") highlights = data.highlights.split(",");

  highlights = highlights
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);

  if (highlights.length === 0 || highlights.length > 8) {
    errors.push("Add between 1 and 8 highlights (separate them with commas).");
  }
  if (highlights.some((item) => item.length > 80)) {
    errors.push("Each highlight must be at most 80 characters.");
  }

  return {
    errors,
    value: {
      name,
      location,
      description,
      image,
      wikiTitle,
      lat,
      lng,
      bestTime,
      howToGo,
      highlights,
      costPerDay,
    },
  };
}

export function validateMessage(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (!name) errors.push("Please enter your name.");
  if (name.length > 100) errors.push("Name must be at most 100 characters.");

  if (!email) errors.push("Please enter your email.");
  else if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Please enter a valid email address.");
  }

  if (!message) errors.push("Please write a message.");
  if (message.length > 1000) errors.push("Message must be at most 1000 characters.");

  return { errors, value: { name, email, message } };
}
