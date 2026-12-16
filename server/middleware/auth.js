import jwt from "jsonwebtoken";

export function authRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Login required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!payload?.id || !payload.email) {
      return res.status(401).json({ message: "Session expired, please login again" });
    }
    req.account = { ...payload, role: payload.role ?? "admin" };
  } catch {
    return res.status(401).json({ message: "Session expired, please login again" });
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => authRequired(req, res, () => {
    if (!roles.includes(req.account.role)) {
      return res.status(403).json({ message: "This account cannot access this portal" });
    }
    next();
  });
}

export const adminRequired = requireRole("admin");
export const internRequired = requireRole("intern");
