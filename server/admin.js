import express from "express";
import { z } from "zod";
import { Page, User, Wish, Template, View } from "./models.js";
import { auth, admin, ok, route, list, fail } from "./http.js";
export const moderation = express.Router();
moderation.use(auth, admin);
for (const [path, model, fields, search] of [["pages", Page, "recipient status slug ownerId createdAt", "recipient.name"], ["users", User, "name email role isActive createdAt", "email"], ["wishes", Wish, "name message emoji pageId isHidden createdAt", "message"], ["templates", Template, "key name isActive", "name"]]) {
  moderation.get("/" + path, route(async (req, res) => ok(res, await list(model, {}, req, fields, search))));
}
moderation.get("/stats", route(async (req, res) => {
  const [pages, users, wishes, views] = await Promise.all([Page, User, Wish, View].map(m => m.countDocuments()));
  ok(res, {
    pages,
    users,
    wishes,
    views
  });
}));
moderation.patch("/pages/:id", route(async (req, res) => {
  const {
    disabled
  } = z.object({
    disabled: z.boolean()
  }).parse(req.body);
  const p = await Page.findById(req.params.id);
  if (!p) fail(404, "Page not found.", "NOT_FOUND");
  p.status = disabled ? "DISABLED" : "UNPUBLISHED";
  await p.save();
  ok(res, {
    status: p.status
  });
}));
moderation.patch("/templates/:id", route(async (req, res) => {
  const change = z.object({
    isActive: z.boolean()
  }).parse(req.body);
  const t = await Template.findByIdAndUpdate(req.params.id, change, {
    new: true
  });
  if (!t) fail(404, "Template not found.", "NOT_FOUND");
  ok(res, t);
}));
