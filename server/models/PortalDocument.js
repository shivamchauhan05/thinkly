import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({
  type: { type: String, required: true, enum: ["offer", "certificate", "invoice", "receipt"] },
  fields: { type: Map, of: String, required: true },
  logo: { type: String, default: "", select: false },
  signature: { type: String, default: "", select: false },
  number: { type: String, required: true, unique: true, immutable: true },
}, { timestamps: true });

export default mongoose.models.PortalDocument || mongoose.model("PortalDocument", documentSchema);
