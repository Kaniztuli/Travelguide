// check-mail.js: sends ONE test email with your settings from server/.env.
// Run:   npm run check-mail
// It tells you if the key, the receiver address and the sender are correct.

import { config } from "../config.js";
import { isMailEnabled, sendContactEmail, maskEmail } from "../mailer.js";

if (!isMailEnabled(config.mail)) {
  console.log("Email is not set up yet. Add these lines to server/.env:");
  console.log("  RESEND_API_KEY=re_your_key");
  console.log("  CONTACT_TO_EMAIL=the-email-you-used-to-sign-up-at-resend");
  console.log("Get the free key at https://resend.com (API Keys).");
  console.log("The website still works without email: messages are saved in the database.");
  process.exit(0);
}

console.log(`Sending a test email to ${maskEmail(config.mail.to)} ...`);

try {
  await sendContactEmail({
    mail: config.mail,
    message: {
      name: "Test Visitor",
      email: config.mail.to,
      message: "This is a test message from npm run check-mail.\nIf you can read this, email notifications work!",
    },
  });
  console.log("OK. The email was sent. Check your inbox (and the Spam folder).");
} catch (error) {
  console.log(`PROBLEM: ${error.message}`);
  process.exitCode = 1;
}
