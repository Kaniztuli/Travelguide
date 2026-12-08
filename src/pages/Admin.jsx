// Admin page (#/admin): login + dashboard.
// The admin can add, edit and delete destinations and read contact messages.
// Every change is sent to the Express server and saved in MySQL.

import { useState, useEffect } from "react";
import { useDestinations } from "../context/DestinationsContext.jsx";
import {
  adminLogin,
  createDestination,
  updateDestination,
  deleteDestination,
  fetchMessages,
  deleteMessage,
  getToken,
  saveToken,
  clearToken,
} from "../api.js";

// An empty form (used when adding a new destination)
const emptyForm = {
  name: "",
  location: "",
  description: "",
  image: "",
  wikiTitle: "",
  lat: "",
  lng: "",
  bestTime: "",
  howToGo: "",
  highlights: "",
  costPerDay: "",
};

// ---------------------------------------------------------------
// Login form
// ---------------------------------------------------------------
function AdminLogin({ onLoggedIn, expired }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await adminLogin(username, password);
      onLoggedIn(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container pb-5">
        <div className="info-card mx-auto" style={{ maxWidth: "420px" }}>
          <h2 className="section-title fs-3 mb-3">Admin Login</h2>
          <p className="text-center text-muted">
            Only the website admin can manage destinations.
          </p>

          {expired && (
            <div className="alert alert-info">
              Your login ended. Please log in again.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="admin-username">Username</label>
              <input
                id="admin-username"
                type="text"
                className="form-control"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="btn btn-main w-100" disabled={loading}>
              {loading ? "Logging in..." : "Log In"}
            </button>

            {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
          </form>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// One labelled input box (used many times in the destination form)
// ---------------------------------------------------------------
function Field({ label, name, value, onChange, type = "text", textarea = false, help, col = "col-md-6" }) {
  const id = "field-" + name;
  return (
    <div className={col}>
      <label className="form-label fw-semibold" htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea id={id} name={name} rows="3" className="form-control" value={value} onChange={onChange} />
      ) : (
        <input id={id} name={name} type={type} step={type === "number" ? "any" : undefined} className="form-control" value={value} onChange={onChange} />
      )}
      {help && <div className="form-text">{help}</div>}
    </div>
  );
}

// ---------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------
function Dashboard({ onLogout }) {
  const { destinations, source, reload } = useDestinations();

  const [tab, setTab] = useState("destinations"); // "destinations" or "messages"
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { type, text }
  const [messages, setMessages] = useState([]);

  // If the login token is no longer valid (401), go back to the login page
  const handleError = (error) => {
    if (error.status === 401) {
      onLogout(true);
      return;
    }
    setNotice({ type: "danger", text: error.message });
  };

  // Load the contact messages when the Messages tab is opened
  useEffect(() => {
    if (tab !== "messages") return;
    let cancelled = false;
    fetchMessages()
      .then((data) => {
        if (!cancelled) setMessages(data);
      })
      .catch(handleError);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line
  }, [tab]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const startAdd = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setNotice(null);
  };

  const startEdit = (destination) => {
    setForm({
      name: destination.name,
      location: destination.location,
      description: destination.description,
      image: destination.image || "",
      wikiTitle: destination.wikiTitle || "",
      lat: String(destination.lat),
      lng: String(destination.lng),
      bestTime: destination.bestTime,
      howToGo: destination.howToGo,
      highlights: destination.highlights.join(", "),
      costPerDay: String(destination.costPerDay),
    });
    setEditingId(destination.id);
    setShowForm(true);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  // Save = add a new destination, or update the one being edited
  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      if (editingId) {
        await updateDestination(editingId, form);
      } else {
        await createDestination(form);
      }
      await reload();
      setNotice({
        type: "success",
        text: editingId ? "Destination updated." : "Destination added.",
      });
      cancelForm();
    } catch (error) {
      handleError(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (destination) => {
    if (!window.confirm(`Delete "${destination.name}"? This cannot be undone.`)) return;
    try {
      await deleteDestination(destination.id);
      await reload();
      setNotice({ type: "success", text: `"${destination.name}" was deleted.` });
    } catch (error) {
      handleError(error);
    }
  };

  const handleDeleteMessage = async (message) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await deleteMessage(message.id);
      setMessages((previous) => previous.filter((item) => item.id !== message.id));
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container pb-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="section-title text-start mb-0">Admin Dashboard</h2>
          <button className="btn btn-outline-main" onClick={() => onLogout(false)}>
            Log Out
          </button>
        </div>

        {source !== "server" && (
          <div className="alert alert-warning">
            The website could not reach the server, so it shows local backup data.
            Start MySQL and the server, then refresh this page.
          </div>
        )}

        {notice && (
          <div className={`alert alert-${notice.type} alert-dismissible`}>
            {notice.text}
            <button type="button" className="btn-close" aria-label="Close" onClick={() => setNotice(null)}></button>
          </div>
        )}

        <ul className="nav nav-pills mb-3">
          <li className="nav-item">
            <button
              className={`nav-link ${tab === "destinations" ? "active" : ""}`}
              onClick={() => setTab("destinations")}
            >
              Destinations ({destinations.length})
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${tab === "messages" ? "active" : ""}`}
              onClick={() => setTab("messages")}
            >
              Messages
            </button>
          </li>
        </ul>

        {/* ---------------- Destinations tab ---------------- */}
        {tab === "destinations" && (
          <>
            {!showForm && (
              <button className="btn btn-main mb-3" onClick={startAdd}>
                + Add New Destination
              </button>
            )}

            {showForm && (
              <form className="info-card mb-4" onSubmit={handleSave}>
                <h5 className="mb-3">
                  {editingId ? "Edit Destination" : "Add New Destination"}
                </h5>

                <div className="row g-3">
                  <Field label="Name" name="name" value={form.name} onChange={handleChange} />
                  <Field label="Location" name="location" value={form.location} onChange={handleChange} />
                  <Field label="Description" name="description" value={form.description} onChange={handleChange} textarea col="col-12" />
                  <Field label="Latitude" name="lat" type="number" value={form.lat} onChange={handleChange} help="Example: 24.8949" col="col-md-3" />
                  <Field label="Longitude" name="lng" type="number" value={form.lng} onChange={handleChange} help="Example: 91.8687" col="col-md-3" />
                  <Field label="Best time to visit" name="bestTime" value={form.bestTime} onChange={handleChange} help="Example: October to March" />
                  <Field label="How to go" name="howToGo" value={form.howToGo} onChange={handleChange} textarea col="col-12" />
                  <Field label="Highlights" name="highlights" value={form.highlights} onChange={handleChange} help="Separate with commas (1 to 8)" col="col-12" />
                  <Field label="Cost per person per day (৳)" name="costPerDay" type="number" value={form.costPerDay} onChange={handleChange} help="Rough estimate, whole number" col="col-md-4" />
                  <Field label="Image (optional)" name="image" value={form.image} onChange={handleChange} help="Example: /images/sylhet.jpg" col="col-md-4" />
                  <Field label="Wikipedia title (optional)" name="wikiTitle" value={form.wikiTitle} onChange={handleChange} help="Used to find a real photo" col="col-md-4" />
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button type="submit" className="btn btn-main" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </button>
                  <button type="button" className="btn btn-outline-secondary" onClick={cancelForm}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="info-card">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Location</th>
                      <th>Cost/day (৳)</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinations.map((destination) => (
                      <tr key={destination.id}>
                        <td>{destination.id}</td>
                        <td>{destination.name}</td>
                        <td>{destination.location}</td>
                        <td>{destination.costPerDay}</td>
                        <td className="text-nowrap">
                          <button
                            className="btn btn-sm btn-outline-main me-2"
                            onClick={() => startEdit(destination)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(destination)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {destinations.length === 0 && (
                <p className="text-center text-muted mt-3 mb-0">No destinations yet.</p>
              )}
            </div>
          </>
        )}

        {/* ---------------- Messages tab ---------------- */}
        {tab === "messages" && (
          <div className="info-card">
            {messages.length === 0 ? (
              <p className="text-center text-muted mb-0">No messages yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Message</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.map((message) => (
                      <tr key={message.id}>
                        <td className="text-nowrap">
                          {new Date(message.createdAt).toLocaleString()}
                        </td>
                        <td>{message.name}</td>
                        <td>{message.email}</td>
                        <td style={{ whiteSpace: "pre-wrap" }}>{message.message}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteMessage(message)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// The page: shows the login form or the dashboard
// ---------------------------------------------------------------
function Admin() {
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [expired, setExpired] = useState(false);
  const { reload } = useDestinations();

  const handleLoggedIn = (token) => {
    saveToken(token);
    setExpired(false);
    setLoggedIn(true);
    reload().catch(() => {});
  };

  const handleLogout = (wasExpired) => {
    clearToken();
    setExpired(wasExpired === true);
    setLoggedIn(false);
  };

  return loggedIn ? (
    <Dashboard onLogout={handleLogout} />
  ) : (
    <AdminLogin onLoggedIn={handleLoggedIn} expired={expired} />
  );
}

export default Admin;

