// Mailer: sends an EMAIL to the website owner when a visitor uses the contact form.
// It uses the Resend email service through its HTTPS web address, so:
//   - no extra npm package is needed (it uses the built-in fetch of Node.js 18+)
//   - it also works on free online hosting that blocks normal email ports (Render)
// The secret key stays on the server (server/.env). If no key is set, the
// website still works: the message is only saved in the database.

const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 15000;

export const isMailEnabled = (mail) => Boolean(mail && mail.apiKey && mail.to);

// Makes text safe to put inside the HTML of an email
export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// A single line of text without line breaks (safe for an email subject)
const oneLine = (text) => String(text).replace(/[\r\n\t]+/g, " ").trim();

// Shows "ab***@gmail.com" instead of the full address (for the server window)
export function maskEmail(address) {
  const [name = "", domain = ""] = String(address).split("@");
  return `${name.slice(0, 2)}***@${domain}`;
}

// Builds the email that the owner receives
export function buildContactEmail(mail, message) {
  const name = oneLine(message.name);
  const when = new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" });

  const text = [
    "You received a new message from the Bangladesh Travel Guide contact form.",
    "",
    `Name:    ${name}`,
    `Email:   ${message.email}`,
    `Time:    ${when} (Dhaka time)`,
    "",
    "Message:",
    message.message,
    "",
    "Tip: press Reply to answer the visitor directly.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; color: #1b2a35;">
      <h2 style="color: #0b6fa4; margin-bottom: 4px;">New contact message</h2>
      <p style="margin-top: 0; color: #5b6b78;">Bangladesh Travel Guide</p>
      <table style="border-collapse: collapse; width: 100%;">
        <tr><td style="padding: 6px 0; width: 70px;"><b>Name</b></td><td>${escapeHtml(name)}</td></tr>
        <tr><td style="padding: 6px 0;"><b>Email</b></td><td>${escapeHtml(message.email)}</td></tr>
        <tr><td style="padding: 6px 0;"><b>Time</b></td><td>${escapeHtml(when)} (Dhaka time)</td></tr>
      </table>
      <div style="margin-top: 14px; padding: 14px; background: #f1f6f9; border-radius: 10px; white-space: pre-wrap;">${escapeHtml(message.message)}</div>
      <p style="color: #5b6b78; font-size: 13px;">Press <b>Reply</b> to answer the visitor directly.</p>
    </div>`;

  return {
    from: mail.from,
    to: [mail.to],
    reply_to: message.email, // pressing Reply writes to the visitor
    subject: `New message from ${name.slice(0, 60)} - Bangladesh Travel Guide`,
    text,
    html,
  };
}

// Sends the email. Throws an Error with a helpful text if something fails.
export async function sendEmail({ mail, email, fetchImpl = fetch }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${mail.apiKey}`,
      },
      body: JSON.stringify(email),
      signal: controller.signal,
    });
  } catch (error) {
    throw new Error(
      error.name === "AbortError" ? "The email service took too long." : "Could not reach the email service."
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    let reason = "unknown error";
    try {
      const data = await response.json();
      reason = data.message || (data.error && data.error.message) || reason;
    } catch {
      // keep the default reason
    }
    const hints = {
      401: "The RESEND_API_KEY is wrong or was deleted. Make a new key.",
      403: "Resend refused: with the free test sender, CONTACT_TO_EMAIL must be the SAME email you used to sign up at Resend.",
      422: "The email address in CONTACT_TO_EMAIL or MAIL_FROM is not valid.",
      429: "Too many emails were sent (free limit). Try again later.",
    };
    throw new Error(`Email service error ${response.status}: ${hints[response.status] || reason}`);
  }

  return true;
}

// Sends the "new contact message" email to the owner
export function sendContactEmail({ mail, message, fetchImpl }) {
  return sendEmail({ mail, email: buildContactEmail(mail, message), fetchImpl });
}

// Allows only "max" actions per visitor in "windowMs" milliseconds
export function createWindowLimiter(max, windowMs) {
  const hits = new Map();

  return function allow(key, now = Date.now()) {
    const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);

    if (hits.size > 5000) {
      for (const [id, times] of hits) {
        if (!times.some((time) => now - time < windowMs)) hits.delete(id);
      }
    }
    return true;
  };
}
