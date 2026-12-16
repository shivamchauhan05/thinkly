import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  internId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
  title: { type: String, required: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 4000 },
  dueDate: { type: String, default: "" },
  status: { type: String, enum: ["assigned", "in-progress", "submitted", "completed"], default: "assigned" },
  submission: { type: String, maxlength: 4000, default: "" },
  review: { type: String, maxlength: 4000, default: "" },
}, { timestamps: true });

export default mongoose.models.InternTask || mongoose.model("InternTask", taskSchema);
