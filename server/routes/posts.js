import express from "express";
import Post from "../models/Post.js";
import { BLOG_SITES, DEFAULT_BLOG_SITE } from "../blog-sites.mjs";
import { adminRequired } from "../middleware/auth.js";

const router = express.Router();

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function cleanContent(content) {
  if (!Array.isArray(content)) return [];
  return content
    .filter((block) => block && typeof block === "object")
    .map((block) => {
      const type = ["paragraph", "heading", "quote", "list", "image"].includes(block.type)
        ? block.type
        : "paragraph";
      if (type === "list") {
        return {
          type,
          items: Array.isArray(block.items)
            ? block.items.map((item) => String(item)).filter(Boolean)
            : [],
        };
      }
      if (type === "image") {
        return {
          type,
          url: String(block.url || ""),
          text: String(block.text || ""),
          publicId: String(block.publicId || ""),
        };
      }
      return { type, text: String(block.text || "") };
    })
    .filter((block) =>
      block.type === "list" ? block.items.length : block.type === "image" ? block.url : block.text,
    );
}

function today() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function siteFilter(site) {
  if (site === DEFAULT_BLOG_SITE) {
    return { $or: [{ sites: site }, { sites: { $exists: false } }] };
  }
  return { sites: site };
}

function validateSites(value) {
  if (!Array.isArray(value) || !value.length || value.some((site) => !BLOG_SITES.includes(site))) {
    return null;
  }
  return [...new Set(value)];
}

router.get("/", async (req, res) => {
  const site = req.query.site ?? DEFAULT_BLOG_SITE;
  if (!BLOG_SITES.includes(site)) return res.status(400).json({ message: "Unknown blog website" });
  try {
    const query = { published: true, ...siteFilter(site) };
    if (req.query.category && req.query.category !== "All") {
      query.category = String(req.query.category);
    }
    if (req.query.q) {
      const q = String(req.query.q);
      query.$and = [{
        $or: [
          { title: { $regex: q, $options: "i" } },
          { excerpt: { $regex: q, $options: "i" } },
        ],
      }];
    }
    const posts = await Post.find(query).sort({ featured: -1, createdAt: -1 }).lean();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts", error: error.message });
  }
});

router.get("/admin", adminRequired, async (_req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts", error: error.message });
  }
});

router.get("/admin/:id", adminRequired, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).lean();
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch {
    res.status(404).json({ message: "Post not found" });
  }
});

router.get("/:slug", async (req, res) => {
  const site = req.query.site ?? DEFAULT_BLOG_SITE;
  if (!BLOG_SITES.includes(site)) return res.status(400).json({ message: "Unknown blog website" });
  try {
    const post = await Post.findOne({ slug: req.params.slug, published: true, ...siteFilter(site) }).lean();
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch post", error: error.message });
  }
});

router.post("/", adminRequired, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.title || !String(body.title).trim()) {
      return res.status(400).json({ message: "Title is required" });
    }

    const sites = body.sites === undefined ? [DEFAULT_BLOG_SITE] : validateSites(body.sites);
    if (!sites) return res.status(400).json({ message: "Select at least one valid publishing website" });

    let slug = slugify(body.slug || body.title);
    if (!slug) slug = `post-${Date.now()}`;
    if (await Post.exists({ slug })) slug = `${slug}-${Date.now().toString(36)}`;

    const post = await Post.create({
      slug,
      title: String(body.title).trim(),
      excerpt: String(body.excerpt || ""),
      image: String(body.image || "/build.jpg"),
      category: String(body.category || "Website"),
      date: String(body.date || today()),
      readTime: String(body.readTime || "5 min read"),
      featured: Boolean(body.featured),
      published: body.published !== false,
      sites,
      author: String(body.author || "Thinklyedu"),
      service: {
        label: String(body.service?.label || ""),
        href: String(body.service?.href || ""),
      },
      content: cleanContent(body.content),
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to save post", error: error.message });
  }
});

router.put("/:id", adminRequired, async (req, res) => {
  try {
    const body = req.body || {};
    if (body.title !== undefined && !String(body.title).trim()) {
      return res.status(400).json({ message: "Title cannot be empty" });
    }

    const update = {};
    if (body.sites !== undefined) {
      update.sites = validateSites(body.sites);
      if (!update.sites) return res.status(400).json({ message: "Select at least one valid publishing website" });
    }
    for (const key of [
      "title",
      "excerpt",
      "image",
      "category",
      "date",
      "readTime",
      "author",
      "featured",
      "published",
    ]) {
      if (body[key] !== undefined) update[key] = body[key];
    }
    if (body.service !== undefined) {
      update.service = {
        label: String(body.service?.label || ""),
        href: String(body.service?.href || ""),
      };
    }
    if (body.content !== undefined) update.content = cleanContent(body.content);
    if (body.slug && slugify(body.slug)) {
      const nextSlug = slugify(body.slug);
      const clash = await Post.exists({ slug: nextSlug, _id: { $ne: req.params.id } });
      if (clash) {
        return res.status(409).json({ message: "This slug is already in use" });
      }
      update.slug = nextSlug;
    }

    const post = await Post.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: "Failed to update post", error: error.message });
  }
});

router.delete("/:id", adminRequired, async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json({ message: "Post deleted successfully" });
  } catch {
    res.status(404).json({ message: "Post not found" });
  }
});

export default router;
