import express from "express";
import { v2 as cloud } from "cloudinary";
import { z } from "zod";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import sharp from "sharp";
import { auth, fail, ok, route } from "./http.js";
import { Asset, Page } from "./models.js";
import { mediaIssue, countIssue } from "../shared/rules.js";

export const uploads = express.Router();

const UPLOADS_ROOT = path.resolve("uploads");
const LOCAL_ID_PATTERN = /^keepsake\/([a-f0-9]+)\/([0-9a-f-]+)$/i;
const IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "heic", "heif"];

function hasCloudinary() {
  const {
    CLOUDINARY_CLOUD_NAME: cloud_name,
    CLOUDINARY_API_KEY: api_key,
    CLOUDINARY_API_SECRET: api_secret
  } = process.env;
  return Boolean(cloud_name && api_key && api_secret);
}

function configure() {
  const {
    CLOUDINARY_CLOUD_NAME: cloud_name,
    CLOUDINARY_API_KEY: api_key,
    CLOUDINARY_API_SECRET: api_secret
  } = process.env;
  if (!cloud_name || !api_key || !api_secret) fail(503, "Set the three Cloudinary values in .env and restart the server.", "MEDIA_CONFIGURATION");
  cloud.config({
    cloud_name,
    api_key,
    api_secret,
    secure: true
  });
  return {
    cloud_name,
    api_key,
    api_secret
  };
}

function signLocal(publicId, type, timestamp) {
  return createHmac("sha256", process.env.JWT_SECRET).update(`${publicId}:${type}:${timestamp}`).digest("hex");
}

function verifyLocalSignature(publicId, type, timestamp, signature) {
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > 900) return false;
  const expected = Buffer.from(signLocal(publicId, type, timestamp));
  const actual = Buffer.from(String(signature || ""));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

async function findLocalFile(publicId) {
  const match = LOCAL_ID_PATTERN.exec(publicId);
  if (!match) fail(400, "Invalid upload identifier.");
  const [, userId, uuid] = match;
  const dir = path.join(UPLOADS_ROOT, userId);
  const files = await readdir(dir).catch(() => []);
  const name = files.find(f => f.startsWith(uuid + "."));
  if (!name) fail(404, "Uploaded file not found.");
  return {
    userId,
    name,
    filePath: path.join(dir, name)
  };
}

uploads.post("/uploads/sign", auth, route(async (req, res) => {
  const {
    type
  } = z.object({
    type: z.enum(["image", "video"])
  }).parse(req.body);
  const publicId = "keepsake/" + req.user.id + "/" + randomUUID();
  if (!hasCloudinary()) {
    const timestamp = String(Math.floor(Date.now() / 1000));
    return ok(res, {
      endpoint: "/api/v1/uploads/local",
      params: {
        public_id: publicId,
        type,
        timestamp,
        signature: signLocal(publicId, type, timestamp)
      }
    });
  }
  const {
    cloud_name,
    api_key,
    api_secret
  } = configure();
  const params = {
    timestamp: Math.floor(Date.now() / 1000),
    public_id: publicId,
    overwrite: "false",
    allowed_formats: type === "image" ? "jpg,jpeg,png,webp,heic,heif" : "mp4"
  };
  ok(res, {
    endpoint: "https://api.cloudinary.com/v1_1/" + cloud_name + "/" + type + "/upload",
    params: {
      ...params,
      api_key,
      signature: cloud.utils.api_sign_request(params, api_secret)
    }
  });
}));

uploads.post("/uploads/local", route(async (req, res) => {
  const form = await new Request("http://localhost/api/v1/uploads/local", {
    method: "POST",
    headers: req.headers,
    body: Readable.toWeb(req),
    duplex: "half"
  }).formData();
  const publicId = String(form.get("public_id") || "");
  const type = String(form.get("type") || "");
  const timestamp = String(form.get("timestamp") || "");
  const signature = String(form.get("signature") || "");
  const file = form.get("file");

  const match = LOCAL_ID_PATTERN.exec(publicId);
  if (!match || !["image", "video"].includes(type)) fail(400, "Invalid upload parameters.");
  if (!verifyLocalSignature(publicId, type, timestamp, signature)) fail(403, "Invalid or expired upload signature.", "FORBIDDEN");
  if (!file || typeof file.arrayBuffer !== "function") fail(400, "No file uploaded.");

  const buffer = Buffer.from(await file.arrayBuffer());
  const sizeIssue = mediaIssue(type, buffer.length);
  if (sizeIssue) fail(400, sizeIssue);

  let ext;
  if (type === "image") {
    const meta = await sharp(buffer).metadata().catch(() => null);
    if (!meta?.format || !IMAGE_FORMATS.includes(meta.format)) fail(400, "Unsupported image format.");
    ext = meta.format === "jpeg" ? "jpg" : meta.format;
  } else {
    const isMp4 = buffer.length > 12 && buffer.subarray(4, 8).toString("ascii") === "ftyp";
    if (!isMp4) fail(400, "Unsupported video format.");
    ext = "mp4";
  }

  const [, userId, uuid] = match;
  const dir = path.join(UPLOADS_ROOT, userId);
  await mkdir(dir, {
    recursive: true
  });
  await writeFile(path.join(dir, `${uuid}.${ext}`), buffer, {
    flag: "wx"
  });
  res.status(201).json({
    public_id: publicId
  });
}));

uploads.post("/media", auth, route(async (req, res) => {
  const {
    publicId,
    type
  } = z.object({
    publicId: z.string().max(180),
    type: z.enum(["image", "video"])
  }).parse(req.body);
  if (!publicId.startsWith("keepsake/" + req.user.id + "/")) fail(403, "This upload belongs to another account.", "FORBIDDEN");

  let resource;
  if (hasCloudinary()) {
    configure();
    // Trust Cloudinary's measured bytes, format and duration, never the browser's claims.
    const r = await cloud.api.resource(publicId, {
      resource_type: type
    });
    const formats = type === "image" ? IMAGE_FORMATS : ["mp4"];
    const issue = mediaIssue(type, r.bytes, r.duration) || !formats.includes(r.format) && "Unsupported media format.";
    if (issue) {
      await cloud.uploader.destroy(publicId, {
        resource_type: type
      });
      fail(400, issue);
    }
    resource = {
      url: r.secure_url,
      w: r.width,
      h: r.height,
      duration: r.duration || 0,
      bytes: r.bytes,
      format: r.format
    };
  } else {
    const {
      userId,
      name,
      filePath
    } = await findLocalFile(publicId);
    const info = await stat(filePath);
    const format = path.extname(name).slice(1).toLowerCase();
    const formats = type === "image" ? IMAGE_FORMATS : ["mp4"];
    const issue = mediaIssue(type, info.size) || !formats.includes(format) && "Unsupported media format.";
    if (issue) {
      await unlink(filePath).catch(() => {});
      fail(400, issue);
    }
    const meta = type === "image" ? await sharp(filePath).metadata().catch(() => ({})) : {};
    resource = {
      url: `/uploads/${userId}/${name}`,
      w: meta.width || 0,
      h: meta.height || 0,
      duration: 0,
      bytes: info.size,
      format
    };
  }

  const asset = await Asset.findOneAndUpdate({
    publicId
  }, {
    $setOnInsert: {
      publicId,
      ownerId: req.user._id,
      type,
      ...resource
    }
  }, {
    upsert: true,
    new: true
  });
  ok(res, {
    id: asset.id,
    type,
    url: asset.url,
    caption: "",
    w: asset.w,
    h: asset.h,
    duration: asset.duration
  }, 201);
}));

export async function resolveMedia(input, ownerId) {
  const assets = await Asset.find({
    _id: {
      $in: input.map(i => i.id)
    },
    $or: [{
      ownerId
    }, {
      sample: true
    }]
  }).lean();
  if (assets.length !== input.length) fail(400, "Use distinct, registered media from your account.");
  const result = input.map(({
    id,
    caption
  }, order) => {
    const a = assets.find(a => String(a._id) === id);
    return {
      id,
      caption,
      order,
      type: a.type,
      publicId: a.publicId,
      url: a.url,
      w: a.w,
      h: a.h,
      duration: a.duration
    };
  });
  const issue = countIssue(result);
  if (issue) fail(400, issue);
  return result;
}

export async function releaseMedia(media, exceptId) {
  for (const item of media) {
    const asset = await Asset.findOne({
      _id: item.id,
      sample: {
        $ne: true
      }
    });
    if (!asset || (await Page.exists({
      _id: {
        $ne: exceptId
      },
      "media.id": item.id
    }))) continue;
    if (asset.url?.startsWith("/uploads/")) {
      const target = path.resolve(UPLOADS_ROOT, asset.url.slice("/uploads/".length));
      if (target.startsWith(UPLOADS_ROOT + path.sep)) await unlink(target).catch(() => {});
    } else {
      configure();
      await cloud.uploader.destroy(asset.publicId, {
        resource_type: asset.type,
        invalidate: true
      });
    }
    await asset.deleteOne();
  }
}
