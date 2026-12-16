import mongoose from "mongoose";
import Admin from "../models/Admin.js";
import InternTask from "../models/InternTask.js";
import { invalid, isDate } from "./validation.js";
import { accountFields } from "./interns.js";

export async function listTasks(_req, res) {
  res.json(await InternTask.find().populate("internId", accountFields).sort({ updatedAt: -1 }).lean());
}

export async function createTask(req, res) {
  const { internId, title, description, dueDate = "" } = req.body || {};
  if (typeof title !== "string" || !title.trim() || title.trim().length > 120 ||
      typeof description !== "string" || !description.trim() || description.trim().length > 4000 ||
      (dueDate !== "" && !isDate(dueDate))) {
    throw invalid("Enter a title, task instructions, and a valid due date if applicable");
  }
  if (!mongoose.isObjectIdOrHexString(internId) || !await Admin.exists({ _id: internId, role: "intern" })) {
    throw invalid("Select an existing intern account");
  }
  const task = await InternTask.create({ internId, title: title.trim(), description: description.trim(), dueDate });
  await task.populate("internId", accountFields);
  res.status(201).json(task);
}

export async function listInternTasks(req, res) {
  res.json(await InternTask.find({ internId: req.account.id }).sort({ updatedAt: -1 }).lean());
}

async function updateTask(req, res, query, update) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Task not found" });
  const scope = { _id: req.params.id };
  if (req.account.role === "intern") scope.internId = req.account.id;
  const task = await InternTask.findOneAndUpdate({ ...scope, ...query }, { $set: update }, { new: true });
  if (!task) {
    if (await InternTask.exists(scope)) return res.status(409).json({ message: "The task status changed. Refresh and try again." });
    return res.status(404).json({ message: "Task not found" });
  }
  if (req.account.role === "admin") await task.populate("internId", accountFields);
  res.json(task);
}

export async function updateInternTask(req, res) {
  const { status, submission } = req.body || {};
  if (status === "in-progress") return updateTask(req, res, { status: "assigned" }, { status });
  if (status !== "submitted" || typeof submission !== "string" ||
      !submission.trim() || submission.trim().length > 4000) {
    throw invalid("Enter a submission of up to 4,000 characters");
  }
  return updateTask(req, res, { status: { $in: ["assigned", "in-progress"] } }, {
    status, submission: submission.trim(), review: "",
  });
}

export async function reviewTask(req, res) {
  const { status, review = "" } = req.body || {};
  if (!["in-progress", "completed"].includes(status) || typeof review !== "string" ||
      review.trim().length > 4000 || (status === "in-progress" && !review.trim())) {
    throw invalid("Choose a review action and add feedback when requesting changes");
  }
  return updateTask(req, res, { status: "submitted" }, { status, review: review.trim() });
}
