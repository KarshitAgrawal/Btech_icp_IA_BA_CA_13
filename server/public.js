import express from "express";
import bcrypt from "bcryptjs";
import { randomUUID, createHmac } from "node:crypto";
import { z } from "zod";
import { Page, Visitor, View, Wish, Quota } from "./models.js";
import { ok, fail, route, decode, token, list } from "./http.js";
import { limiter } from "./accounts.js";
import { wishBody } from "./validation.js";
export const publicPages = express.Router();
publicPages.use(limiter(180));
export async function publicPage(slug) {
  const p = await Page.findOne({
    slug,
    status: {
      $in: ["SCHEDULED", "PUBLISHED", "DISABLED"]
    }
  });
  if (!p) fail(404, "We couldn't find that keepsake.", "NOT_FOUND");
  if (p.status === "DISABLED") fail(410, "This page is unavailable.", "DISABLED");
  return p;
}
export function gate(p, req) {
  const name = p.recipient.name.trim().split(/\s+/)[0];
  if (p.revealAt && p.revealAt > Date.now()) return {
    locked: true,
    name,
    revealAt: p.revealAt
  };
  const claim = decode(req.headers["x-view-token"]);
  if (p.settings.passwordHash && !(claim?.kind === "view" && claim.id === p.id && claim.stamp === stamp(p))) return {
    locked: true,
    name,
    passwordRequired: true
  };
  return null;
}
const stamp = p => createHmac("sha256", process.env.JWT_SECRET).update(p.settings.passwordHash || "").digest("hex");
async function open(req) {
  const p = await publicPage(req.params.slug);
  if (gate(p, req)) fail(403, "Unlock this page first.", "LOCKED");
  return p;
}
function visitor(req, res) {
  const raw = (req.headers.cookie || "").split(";").map(c => c.trim()).find(c => c.startsWith("ks_visit="))?.slice(9);
  const claim = decode(raw);
  if (claim?.kind === "visitor") return claim.id;
  const id = randomUUID();
  res.cookie("ks_visit", token({
    kind: "visitor",
    id
  }, "365d"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL.startsWith("https:"),
    maxAge: 31536000000
  });
  return id;
}
publicPages.get("/:slug", route(async (req, res) => {
  const p = await publicPage(req.params.slug);
  const lock = gate(p, req);
  if (lock) return ok(res, lock);
  const {
    occasion,
    customOccasionLabel,
    occasionDate,
    recipient,
    from,
    language,
    messages,
    memories,
    media,
    theme,
    settings
  } = p;
  ok(res, {
    locked: false,
    occasion,
    customOccasionLabel,
    occasionDate,
    recipient,
    from,
    language,
    messages,
    memories,
    media,
    theme,
    settings: {
      wishesWall: settings.wishesWall,
      showViews: settings.showViews
    },
    views: settings.showViews ? await View.countDocuments({
      pageId: p._id
    }) : undefined
  });
}));
publicPages.post("/:slug/unlock", limiter(12, 15 * 60000), route(async (req, res) => {
  const p = await publicPage(req.params.slug);
  if (p.revealAt > Date.now()) fail(403, "The reveal time has not arrived.", "LOCKED");
  const password = z.string().max(72).parse(req.body.password);
  if (!p.settings.passwordHash || !(await bcrypt.compare(password, p.settings.passwordHash))) fail(403, "Incorrect password.", "LOCKED");
  ok(res, {
    viewToken: token({
      kind: "view",
      id: p.id,
      stamp: stamp(p)
    }, "30m")
  });
}));
publicPages.post("/:slug/view", route(async (req, res) => {
  const p = await open(req),
    claim = decode(req.headers.authorization?.replace(/^Bearer /, ""));
  if (claim?.kind === "account" && claim.id === String(p.ownerId)) return ok(res, {
    counted: false
  });
  const visitorId = visitor(req, res),
    key = {
      pageId: p._id,
      visitorId
    },
    now = new Date();
  // The unique visitor index resolves concurrent first visits. A stale timestamp can be claimed once.
  let counted = false;
  try {
    await Visitor.create({
      ...key,
      lastSeen: now
    });
    counted = true;
  } catch (e) {
    if (e.code !== 11000) throw e;
    counted = Boolean(await Visitor.findOneAndUpdate({
      ...key,
      lastSeen: {
        $lte: new Date(+now - 1800000)
      }
    }, {
      lastSeen: now
    }));
  }
  if (counted) await View.create({
    ...key,
    createdAt: now
  });
  ok(res, {
    counted
  });
}));
publicPages.get("/:slug/wishes", route(async (req, res) => {
  const p = await open(req);
  if (!p.settings.wishesWall) fail(403, "The wishes wall is closed.", "CLOSED");
  ok(res, await list(Wish, {
    pageId: p._id,
    isHidden: false
  }, req, "name message emoji createdAt", "name"));
}));
publicPages.post("/:slug/wishes", route(async (req, res) => {
  const p = await open(req);
  if (!p.settings.wishesWall) fail(403, "The wishes wall is closed.", "CLOSED");
  const input = wishBody.parse(req.body);
  if (/\b(fuck|shit|asshole)\b/i.test(Object.values(input).join(" "))) fail(400, "Please keep wishes kind.");
  const ipHash = createHmac("sha256", process.env.JWT_SECRET).update(req.ip || "unknown").digest("hex");
  const since = new Date(Date.now() - 3600000);
  const bucket = {
    pageId: p._id,
    ipHash
  };
  try {
    await Quota.updateOne(bucket, {
      $setOnInsert: {
        ...bucket,
        times: []
      }
    }, {
      upsert: true
    });
  } catch (e) {
    if (e.code !== 11000) throw e;
  }
  const recent = {
    $filter: {
      input: "$times",
      as: "at",
      cond: {
        $gt: ["$$at", since]
      }
    }
  };
  const reserved = await Quota.findOneAndUpdate({
    ...bucket,
    $expr: {
      $lt: [{
        $size: recent
      }, 3]
    }
  }, [{
    $set: {
      times: {
        $concatArrays: [recent, [new Date()]]
      }
    }
  }]);
  if (!reserved) fail(429, "Three wishes per hour on this page.", "RATE_LIMIT");
  const w = await Wish.create({
    ...input,
    pageId: p._id,
    ipHash
  });
  ok(res, {
    id: w.id,
    ...input
  }, 201);
}));
