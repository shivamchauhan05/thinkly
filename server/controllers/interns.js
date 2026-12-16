import Admin from "../models/Admin.js";
import { emailPattern, invalid } from "./validation.js";
export const accountFields = "name email domain";

export async function listInterns(_req, res) {
  res.json(await Admin.find({ role: "intern" }).select(accountFields).sort({ name: 1, email: 1 }).lean());
}

export async function createIntern(req, res) {
  const { name, email, password, domain = "" } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 120 ||
      typeof email !== "string" || email.trim().length > 254 || !emailPattern.test(email.trim()) ||
      typeof domain !== "string" || domain.trim().length > 120) {
    throw invalid("Enter a name, a valid email address, and a domain of up to 120 characters");
  }
  if (typeof password !== "string" || password.trim().length < 8 || Buffer.byteLength(password) > 72) {
    throw invalid("Use a password with at least 8 characters and at most 72 bytes");
  }
  let intern;
  try {
    intern = await Admin.create({ name, email, password, domain, role: "intern" });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account already uses this email" });
    throw error;
  }
  res.status(201).json({ _id: intern.id, name: intern.name, email: intern.email, domain: intern.domain });
}
