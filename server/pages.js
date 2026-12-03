import express from "express";
import bcrypt from "bcryptjs";
import QRCode from "qrcode";
import { randomBytes } from "node:crypto";
import { Page, Wish, Template, Visitor, View, Quota } from "./models.js";
import { auth, fail, ok, route, list } from "./http.js";
import { draft } from "./validation.js";
import { resolveMedia, releaseMedia } from "./media.js";
import { emptyPage, publishIssue } from "../shared/rules.js";
export const pages = express.Router();
pages.use(auth);
export async function owned(req, allowAdmin = false) {
  const p = await Page.findById(req.params.id);
  if (!p) fail(404, "Page not found.", "NOT_FOUND");
  if (String(p.ownerId) !== req.user.id && !(allowAdmin && req.user.role === "ADMIN")) fail(403, "Only the page owner can do that.", "FORBIDDEN");
  return p;
}
function editable(p) {
  if (p.status === "DISABLED") fail(403, "An administrator disabled this page.", "DISABLED");
}
export function safePage(p) {
  const out = p.toObject();
  delete out.retiredMedia;
  out.hasPassword = Boolean(out.settings?.passwordHash);
  if (out.settings) delete out.settings.passwordHash;
  return out;
}
async function assign(p, body) {
  const changes = draft.parse(body);
  if (changes.media) {
    changes.media = await resolveMedia(changes.media, p.ownerId);
    const retained = new Set(changes.media.map(m => m.id));
    for (const old of p.media) if (!retained.has(old.id) && !p.retiredMedia.some(m => m.id === old.id)) p.retiredMedia.push({
      id: old.id,
      type: old.type,
      publicId: old.publicId
    });
  }
  const hash = changes.password === undefined ? p.settings?.passwordHash : changes.password ? await bcrypt.hash(changes.password, 12) : undefined;
  delete changes.password;
  p.set(changes);
  p.set("settings.passwordHash", hash);
}
async function ready(p) {
  const issue = publishIssue(p);
  if (issue) fail(400, issue);
  if (!(await Template.exists({
    key: p.theme.templateId,
    isActive: true
  }))) fail(400, "Select an active template.");
  p.status = p.revealAt > Date.now() ? "SCHEDULED" : "PUBLISHED";
  p.thumbnailUrl = p.media.find(m => m.type === "image").url;
}
export async function totals(id) {
  const [views, uniqueViews, wishes] = await Promise.all([View.countDocuments({
    pageId: id
  }), Visitor.countDocuments({
    pageId: id
  }), Wish.countDocuments({
    pageId: id,
    isHidden: false
  })]);
  return {
    views,
    uniqueViews,
    wishes
  };
}
pages.post("/", route(async (req, res) => {
  const p = new Page({
    ...emptyPage(),
    ownerId: req.user.id
  });
  await assign(p, req.body);
  await p.save();
  ok(res, safePage(p), 201);
}));
pages.get("/mine", route(async (req, res) => {
  const result = await list(Page, {
    ownerId: req.user._id
  }, req, "-settings.passwordHash", "recipient.name");
  result.items = await Promise.all(result.items.map(async p => ({
    ...p,
    status: p.status === "SCHEDULED" && p.revealAt <= new Date() ? "PUBLISHED" : p.status,
    stats: await totals(p._id)
  })));
  ok(res, result);
}));
pages.get("/:id", route(async (req, res) => ok(res, safePage(await owned(req, true)))));
pages.patch("/:id", route(async (req, res) => {
  const p = await owned(req);
  editable(p);
  await assign(p, req.body);
  if (["PUBLISHED", "SCHEDULED"].includes(p.status)) await ready(p);
  await p.save();
  ok(res, safePage(p));
}));
pages.post("/:id/publish", route(async (req, res) => {
  const p = await owned(req);
  editable(p);
  await ready(p);
  const base = (p.recipient.name + "-" + (p.occasion === "CUSTOM" ? p.customOccasionLabel : p.occasion)).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 75) || "wish";
  const existing = p.slug;
  for (let i = 0; i < 8; i++) {
    p.slug = existing || base + "-" + randomBytes(3).toString("hex");
    p.ogImageUrl = process.env.APP_URL + "/api/og/" + encodeURIComponent(p.slug);
    try {
      await p.save();
      break;
    } catch (e) {
      if (existing || e.code !== 11000 || i === 7) throw e;
    }
  }
  const url = process.env.APP_URL + "/w/" + encodeURIComponent(p.slug);
  ok(res, {
    slug: p.slug,
    status: p.status,
    revealAt: p.revealAt,
    url,
    ogImage: p.ogImageUrl,
    qrCode: await QRCode.toDataURL(url, {
      width: 360,
      margin: 2
    })
  });
}));
pages.post("/:id/unpublish", route(async (req, res) => {
  const p = await owned(req);
  editable(p);
  p.status = "UNPUBLISHED";
  await p.save();
  ok(res, safePage(p));
}));
pages.post("/:id/duplicate", route(async (req, res) => {
  const original = await owned(req);
  editable(original);
  const data = original.toObject();
  for (const key of ["_id", "__v", "slug", "createdAt", "updatedAt", "ogImageUrl", "retiredMedia"]) delete data[key];
  const p = await Page.create({
    ...data,
    status: "DRAFT"
  });
  ok(res, safePage(p), 201);
}));
pages.delete("/:id", route(async (req, res) => {
  const p = await owned(req, true);
  p.status = "DISABLED";
  await p.save();
  await releaseMedia([...p.media, ...p.retiredMedia], p._id);
  await Promise.all([Wish, Visitor, View, Quota].map(m => m.deleteMany({
    pageId: p._id
  })));
  await p.deleteOne();
  ok(res, {
    deleted: true
  });
}));
pages.get("/:id/insights", route(async (req, res) => {
  const p = await owned(req, true);
  const days = await View.aggregate([{
    $match: {
      pageId: p._id
    }
  }, {
    $group: {
      _id: {
        $dateToString: {
          format: "%Y-%m-%d",
          date: "$createdAt"
        }
      },
      views: {
        $sum: 1
      }
    }
  }, {
    $sort: {
      _id: 1
    }
  }]);
  ok(res, {
    ...(await totals(p._id)),
    days,
    wishesList: await Wish.find({
      pageId: p._id
    }, "name message emoji createdAt").sort("-createdAt")
  });
}));
pages.delete("/:id/wishes/:wishId", route(async (req, res) => {
  const p = await owned(req, true);
  const w = await Wish.findOneAndDelete({
    _id: req.params.wishId,
    pageId: p._id
  });
  if (!w) fail(404, "Wish not found.", "NOT_FOUND");
  ok(res, {
    deleted: true
  });
}));
