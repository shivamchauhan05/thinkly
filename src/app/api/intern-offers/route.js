import nodemailer from "nodemailer";
import path from "node:path";
import { logoCid, offer, validRecipient } from "../../../lib/offer.mjs";

export async function POST(request) {
  const authorization = request.headers.get("authorization");
  const error = (message, status) => Response.json({ message }, { status });
  if (!authorization?.startsWith("Bearer ")) return error("Admin login required.", 401);
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const profile = await fetch(`${api}/api/auth/me`, {
    headers: { authorization }, cache: "no-store", redirect: "error",
  }).catch(() => null);
  if (!profile) return error("Could not verify admin session.", 503);
  if (!profile.ok || (await profile.json().catch(() => null))?.role !== "admin")
    return error("Sign in as an admin to send offers.", 403);

  const { recipient, note = "" } = await request.json().catch(() => null) || {};
  if (!recipient || !validRecipient(recipient) || typeof note !== "string" || note.length > 1500)
    return error("Check recipient details and message.", 400);
  const { BREVO_SMTP_LOGIN: user, BREVO_SMTP_KEY: pass, BREVO_FROM_EMAIL: sender } = process.env;
  if (!user || !pass || !sender) return error("Configure Brevo SMTP login, key and sender in .env.local and restart Next.js.", 503);
  const mail = nodemailer.createTransport({
    host: "smtp-relay.brevo.com",
    port: 587,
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
        path: path.join(process.cwd(), "public", "thinkly_logo.jpeg"),
        cid: logoCid,
      }],
    });
    return Response.json({ sent: true });
  } catch (err) {
    if (err.code === "EAUTH") return error("Check the Brevo SMTP login and SMTP key.", 503);
    return error("Delivery unconfirmed. Check Sent mail before retrying.", 502);
  }
}
