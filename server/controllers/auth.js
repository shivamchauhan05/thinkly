import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export function login(role) {
  return async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const account = await Admin.findOne({ email: email.toLowerCase().trim() }).select("+password");
      if (!account || account.role !== role || !(await account.comparePassword(password))) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const token = jwt.sign(
        { id: account._id, email: account.email, role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" },
      );

      res.set("Cache-Control", "no-store").json({ token, [role]: { email: account.email } });
    } catch {
      res.status(500).json({ message: "Login failed" });
    }
  };
}

export function adminProfile(req, res) {
  res.set("Cache-Control", "no-store").json({ email: req.account.email, role: req.account.role });
}

export async function internProfile(req, res) {
  const intern = await Admin.findOne({ _id: req.account.id, role: "intern" }).select("email name domain").lean();
  if (!intern) return res.status(401).json({ message: "Intern account is unavailable" });
  res.set("Cache-Control", "no-store").json(intern);
}
