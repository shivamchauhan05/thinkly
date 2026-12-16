import mongoose from "mongoose";
import { BLOG_SITES, DEFAULT_BLOG_SITE } from "../blog-sites.mjs";

const serviceSchema = new mongoose.Schema(
  {
    label: { type: String, default: "" },
    href: { type: String, default: "" },
  },
  { _id: false },
);

const postSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, default: "" },
    image: { type: String, default: "/build.jpg" },
    category: { type: String, default: "Website" },
    date: { type: String, default: "" },
    readTime: { type: String, default: "5 min read" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    sites: {
      type: [{ type: String, enum: BLOG_SITES }],
      default: () => [DEFAULT_BLOG_SITE],
      validate: (sites) => Array.isArray(sites) && sites.length > 0,
    },
    author: { type: String, default: "Thinklyedu" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", immutable: true, select: false },
    service: { type: serviceSchema, default: { label: "", href: "" } },
    content: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  { timestamps: true },
);

postSchema.index({ category: 1, published: 1 });
postSchema.index({ sites: 1, published: 1 });
postSchema.index({ createdBy: 1, createdAt: -1 });

export default mongoose.models.Post || mongoose.model("Post", postSchema);
