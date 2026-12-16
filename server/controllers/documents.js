import mongoose from "mongoose";
import PortalDocument from "../models/PortalDocument.js";
import { documentType, paymentTotals } from "../portal-documents.mjs";
import { emailPattern, invalid, isDate } from "./validation.js";

const documentListFields = "type number fields.name fields.issuedOn updatedAt";
const prefixes = { offer: "OFR", certificate: "CERT", invoice: "INV", receipt: "RCPT" };

function cleanImage(value) {
  if (value === undefined || value === "") return "";
  if (typeof value !== "string" || value.length > 1_400_000 ||
      !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    throw invalid("Use a PNG, JPG, or WebP image up to 1 MB");
  }
  return value;
}

function cleanFields(type, schema, input) {
  const fields = {};
  for (const field of schema.fields) {
    const value = input?.[field.key] ?? "";
    if (typeof value !== "string" || value.length > (field.maxLength ?? 120)) {
      throw invalid(`Check the length of ${field.label}`);
    }
    const trimmed = value.trim();
    if (field.required && !trimmed) throw invalid(`${field.label} is required`);
    if (trimmed && field.type === "email" && !emailPattern.test(trimmed)) {
      throw invalid(`Enter a valid ${field.label.toLowerCase()}`);
    }
    if (trimmed && field.type === "date" && !isDate(trimmed)) throw invalid(`Enter a valid ${field.label.toLowerCase()}`);
    if (trimmed && field.type === "number" &&
        (!/^\d+(\.\d{1,2})?$/.test(trimmed) || Number(trimmed) > field.max)) {
      throw invalid(`${field.label} must be between 0 and ${field.max}, with up to two decimal places`);
    }
    if (trimmed && field.choices && !Object.hasOwn(field.choices, trimmed)) {
      throw invalid(`Select a valid ${field.label.toLowerCase()}`);
    }
    fields[field.key] = trimmed;
  }
  if (type === "certificate" && (fields.endDate < fields.startDate || fields.issuedOn < fields.endDate)) {
    throw invalid("The certificate dates must be in order: start, end, then issue date");
  }
  if (type === "offer" && (fields.deadline < fields.issuedOn || fields.deadline > fields.startDate)) {
    throw invalid("The acceptance deadline must fall between the letter date and the start date");
  }
  if (type === "invoice" || type === "receipt") {
    const totals = paymentTotals(fields);
    if (Number(fields.discount) * 100 > totals.amount + 0.001 ||
        Math.round(Number(fields.previous) * 100) > totals.total ||
        (fields.paymentType === "custom" && Math.round(Number(fields.paidNow) * 100) > totals.total - totals.previous)) {
      throw invalid("Discount and payments cannot exceed the applicable total");
    }
    if (type === "receipt" && totals.paid === 0) {
      throw invalid("A payment receipt requires an amount paid now");
    }
  }
  return fields;
}

export async function listDocuments(_req, res) {
  res.json(await PortalDocument.find().select(documentListFields).sort({ updatedAt: -1 }).lean());
}

export async function getDocument(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Document not found" });
  const document = await PortalDocument.findById(req.params.id).select("+logo +signature");
  if (!document) return res.status(404).json({ message: "Document not found" });
  res.json(document);
}

export async function saveDocument(req, res) {
  const { type, fields: input, logo, signature } = req.body || {};
  const schema = typeof type === "string" && documentType(type);
  if (!schema) throw invalid("Select a document type");
  const fields = cleanFields(type, schema, input);
  const data = {
    type,
    fields,
    logo: cleanImage(logo),
    signature: type === "offer" ? cleanImage(signature) : "",
  };
  let document;
  if (req.params.id) {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(404).json({ message: "Document not found" });
    document = await PortalDocument.findOneAndUpdate(
      { _id: req.params.id, type }, { $set: data }, { new: true, runValidators: true },
    ).select("+logo +signature");
    if (!document) return res.status(404).json({ message: "Document not found" });
  } else {
    const id = new mongoose.Types.ObjectId();
    const number = `TKL-${prefixes[type]}-${id.toHexString().toUpperCase()}`;
    document = await PortalDocument.create({ ...data, _id: id, number });
  }
  res.status(req.params.id ? 200 : 201).json(document);
}
