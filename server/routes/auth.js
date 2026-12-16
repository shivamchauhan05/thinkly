import express from "express";
import { adminRequired, internRequired } from "../middleware/auth.js";
import { adminProfile, internProfile, login } from "../controllers/auth.js";

const router = express.Router();

router.post("/login", login("admin"));
router.post("/intern/login", login("intern"));
router.get("/me", adminRequired, adminProfile);
router.get("/intern/me", internRequired, internProfile);

export default router;
