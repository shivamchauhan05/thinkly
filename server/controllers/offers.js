import nodemailer from "nodemailer";
import { fileURLToPath } from "node:url";
import { logoCid, offer, validRecipient } from "../offer.mjs";

export async function sendOffer(req, res) {
  const error = (message, status) => res.status(status).json({ message });
  const { recipient, note = "" } = req.body || {};
  if (!recipient || !validRecipient(recipient) || typeof note !== "string" || note.length > 1500)
    return error("Check recipient details and message.", 400);
  const { BREVO_SMTP_LOGIN: user, BREVO_SMTP_KEY: pass, BREVO_FROM_EMAIL: sender } = process.env;
  if (!user || !pass || !sender) return error("Configure Brevo SMTP login, key and sender on the API server.", 503);
  const mail = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    // Render free web services block outbound SMTP on port 587.
    port: process.env.RENDER === "true" ? 2525 : 587,
    secure: false,
    requireTLS: true,
    auth: { user, pass },
  });
  try {
    await mail.sendMail({
      from: { name: "ThinklyEdu Hiring Team", address: sender },
      to: recipient.email, ...offer(recipient, note.trim(), true),
      attachments: [{
        filename: "thinklyedu.jpeg",
        path: fileURLToPath(new URL("../thinkly_logo.jpeg", import.meta.url)),
        cid: logoCid,
      }],
    });
    return res.json({ sent: true });
  } catch (err) {
    if (err.code === "EAUTH") return error("Check the Brevo SMTP login and SMTP key.", 503);
    return error("Delivery unconfirmed. Check Sent mail before retrying.", 502);
  }
}
