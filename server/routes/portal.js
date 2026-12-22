import express from "express";
import { adminRequired, internRequired } from "../middleware/auth.js";
import { createIntern, listInterns } from "../controllers/interns.js";
import { sendOffer } from "../controllers/offers.js";
import { createTask, listInternTasks, listTasks, reviewTask, updateInternTask } from "../controllers/tasks.js";
import { getDocument, listDocuments, saveDocument } from "../controllers/documents.js";
import { getDashboard } from "../controllers/dashboard.js";

const router = express.Router();

router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/dashboard", adminRequired, getDashboard);
router.get("/interns", adminRequired, listInterns);
router.post("/interns", adminRequired, createIntern);
router.post("/intern-offers", adminRequired, sendOffer);
router.get("/tasks", adminRequired, listTasks);
router.post("/tasks", adminRequired, createTask);
router.patch("/tasks/:id", adminRequired, reviewTask);
router.get("/intern/tasks", internRequired, listInternTasks);
router.patch("/intern/tasks/:id", internRequired, updateInternTask);
router.get("/documents", adminRequired, listDocuments);
router.get("/documents/:id", adminRequired, getDocument);
router.post("/documents", adminRequired, saveDocument);
router.put("/documents/:id", adminRequired, saveDocument);

export default router;
