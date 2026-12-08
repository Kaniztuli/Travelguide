// api.js: talks to our Express server.
// If the server is not running, these functions throw an error and the website
// automatically uses its local backup data instead (public pages only).

const BASE =
  (import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:5000/api";

const TOKEN_KEY = "adminToken";

// ---------- Admin login token (kept only until the browser tab is closed) ----------
export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function saveToken(token) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // The page still works for this visit
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Nothing to do
  }
}

// ---------- One helper that sends every request ----------
async function request(path, { method = "GET", body, auth = false, timeoutMs = 5000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) headers.Authorization = `Bearer ${getToken()}`;

  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    const error = new Error("Cannot reach the server. Please start it and try again.");
    error.status = 0;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error((data && data.error) || `Server error ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// ---------- Public ----------
export const fetchDestinations = () => request("/destinations");

// The AI needs more time than other requests, so we wait up to 30 seconds.
// "history" = the earlier messages: [{ role: "user" | "assistant", content: "..." }]
export const askChatbot = (message, history = []) =>
  request("/chat", { method: "POST", body: { message, history }, timeoutMs: 30000 });

export const sendContactMessage = (data) =>
  request("/messages", { method: "POST", body: data });

// ---------- Admin ----------
export const adminLogin = (username, password) =>
  request("/admin/login", { method: "POST", body: { username, password } });

export const createDestination = (data) =>
  request("/destinations", { method: "POST", body: data, auth: true });

export const updateDestination = (id, data) =>
  request(`/destinations/${id}`, { method: "PUT", body: data, auth: true });

export const deleteDestination = (id) =>
  request(`/destinations/${id}`, { method: "DELETE", auth: true });

export const fetchMessages = () => request("/admin/messages", { auth: true });

export const deleteMessage = (id) =>
  request(`/admin/messages/${id}`, { method: "DELETE", auth: true });

