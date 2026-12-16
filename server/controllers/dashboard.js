import Admin from "../models/Admin.js";
import InternTask from "../models/InternTask.js";
import PortalDocument from "../models/PortalDocument.js";
import Post from "../models/Post.js";

const timezone = "Asia/Kolkata";
const day = 86_400_000;
const dateKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
});
const documentGroups = {
  offer: "offers",
  certificate: "certificates",
  invoice: "payments",
  receipt: "payments",
};

function byDay(model, since, filter = {}, groupType = false) {
  return model.aggregate([
    { $match: { ...filter, createdAt: { $gte: since } } },
    { $group: {
      _id: {
        date: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone } },
        ...(groupType ? { type: "$type" } : {}),
      },
      count: { $sum: 1 },
    } },
  ]);
}

function recent(model, fields, filter = {}, date = "createdAt") {
  return model.find(filter).select(fields).sort({ [date]: -1, _id: -1 }).limit(6).lean();
}

export async function getDashboard(_req, res) {
  const now = new Date();
  const today = new Date(`${dateKey.format(now)}T00:00:00+05:30`).getTime();
  const since = new Date(today - 29 * day);
  const internFilter = { role: "intern" };

  const [posts, interns, tasks, offerCount, paymentCount, certificateCount,
    postDays, internDays, taskDays, documentDays, newestPosts, newestInterns, newestTasks, newestDocuments] = await Promise.all([
    Post.countDocuments(),
    Admin.countDocuments(internFilter),
    InternTask.countDocuments({ status: { $in: ["assigned", "in-progress", "submitted"] } }),
    PortalDocument.countDocuments({ type: "offer" }),
    PortalDocument.countDocuments({ type: { $in: ["invoice", "receipt"] } }),
    PortalDocument.countDocuments({ type: "certificate" }),
    byDay(Post, since),
    byDay(Admin, since, internFilter),
    byDay(InternTask, since),
    byDay(PortalDocument, since, {}, true),
    recent(Post, "title createdAt"),
    recent(Admin, "name email domain createdAt", internFilter),
    recent(InternTask, "title status createdAt updatedAt", {}, "updatedAt"),
    recent(PortalDocument, "type number fields.name createdAt"),
  ]);

  const totals = { posts, interns, tasks, offers: offerCount, payments: paymentCount, certificates: certificateCount };
  const days = Array.from({ length: 30 }, (_, index) => ({
    date: dateKey.format(new Date(since.getTime() + index * day)),
    posts: 0, interns: 0, tasks: 0, offers: 0, payments: 0, certificates: 0,
  }));
  const daysByDate = new Map(days.map((entry) => [entry.date, entry]));
  for (const [key, records] of [["posts", postDays], ["interns", internDays], ["tasks", taskDays], ["documents", documentDays]]) {
    for (const { _id, count } of records) {
      const entry = daysByDate.get(_id.date);
      const group = key === "documents" ? documentGroups[_id.type] : key;
      if (entry && group) entry[group] += count;
    }
  }

  const activity = [
    ...newestPosts.map((post) => ({ id: post._id, kind: "post", label: post.title, date: post.createdAt })),
    ...newestInterns.map((intern) => ({ id: intern._id, kind: "intern", label: intern.name || intern.email, date: intern.createdAt })),
    ...newestTasks.map((task) => ({ id: task._id, kind: "task", label: task.title, status: task.status, date: task.updatedAt || task.createdAt })),
    ...newestDocuments.map((document) => ({
      id: document._id, kind: document.type, label: document.fields?.name || document.number, date: document.createdAt,
    })),
  ].filter((entry) => entry.date).sort((a, b) => b.date - a.date).slice(0, 6);

  res.json({ totals, days, activity, interns: newestInterns, updatedAt: now });
}
