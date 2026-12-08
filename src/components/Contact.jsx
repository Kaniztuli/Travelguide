// Contact component: contact details + a message form.
// The form sends the message to the Express server, which saves it in MySQL.
// The contact details below are PLACEHOLDERS (sample data), not real information.

import { useState } from "react";
import { sendContactMessage } from "../api.js";

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle, sending, sent, error
  const [errorText, setErrorText] = useState("");

  // Saves what the visitor types into the right box
  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setErrorText("");

    try {
      await sendContactMessage(form);
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus("error");
      setErrorText(error.message);
    }
  };

  return (
    <section id="contact" className="section-padding">
      <div className="container">
        <h2 className="section-title">Contact Us</h2>
        <p className="section-subtitle">
          Have a question or a travel idea? We would love to hear from you.
        </p>

        <div className="row g-4 contact-grid">
          {/* Left: contact details. The email is real; phone and address are still samples. */}
          <div className="col-lg-5">
            <div className="contact-card text-center">
              <p className="mb-4">
                Please feel free to contact the Bangladesh Travel Guide team.
                We will be happy to help you plan your trip.
              </p>

              <p className="mb-2">
                📧 Email:{" "}
                <a href="mailto:kanizfatematuli15@gmail.com">kanizfatematuli15@gmail.com</a>
              </p>
              <p className="mb-2">📞 Phone: +880 1XXX-XXXXXX</p>
              <p className="mb-0">📍 Address: Sample Road, Sylhet, Bangladesh</p>
            </div>
          </div>

          {/* Right: message form */}
          <div className="col-lg-7">
            <div className="contact-card">
              <h5 className="mb-3">Send us a message</h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="contact-name">Your name</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="contact-email">Your email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={handleChange}
                    maxLength={150}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="4"
                    className="form-control"
                    value={form.message}
                    onChange={handleChange}
                    maxLength={1000}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-main"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? "Sending..." : "Send Message"}
                </button>

                {status === "sent" && (
                  <div className="alert alert-success mt-3 mb-0">
                    Thank you! Your message was sent.
                  </div>
                )}
                {status === "error" && (
                  <div className="alert alert-warning mt-3 mb-0">{errorText}</div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
