import "dotenv/config";
import jwt from "jsonwebtoken";
import { User } from "./models.js";
export const route = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export function fail(status, message, code = "VALIDATION_ERROR") {
  throw Object.assign(new Error(message), {
    status,
    code
  });
}
export const ok = (res, data, status = 200) => res.status(status).json({
  success: true,
  data
});
export function token(payload, expiresIn = "8h") {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn
  });
}
export function decode(value) {
  try {
    return jwt.verify(value, process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });
  } catch {
    return null;
  }
}
export const auth = route(async (req, res, next) => {
  const claim = decode(req.headers.authorization?.replace(/^Bearer /, ""));
  req.user = claim?.kind === "account" && (await User.findOne({
    _id: claim.id,
    isActive: true
  }));
  if (!req.user || (req.user.sessionVersion || 0) !== claim.version) fail(401, "Sign in to continue.", "UNAUTHENTICATED");
  next();
});
export function admin(req, res, next) {
  if (req.user.role !== "ADMIN") return next(Object.assign(new Error("Admin access required."), {
    status: 403,
    code: "FORBIDDEN"
  }));
  next();
}
export async function list(model, filter, req, fields, searchField) {
  const page = Math.max(1, parseInt(req.query.page) || 1),
    limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const search = String(req.query.search || "").slice(0, 80).replace(/[^\p{L}\p{N} @._-]/gu, "").replace(/\./g, "\\.");
  if (search && searchField) filter[searchField] = {
    $regex: search,
    $options: "i"
  };
  const sort = ["createdAt", "-createdAt", "name", "-name"].includes(req.query.sort) ? req.query.sort : "-createdAt";
  const [items, total] = await Promise.all([model.find(filter, fields).sort(sort).skip((page - 1) * limit).limit(limit).lean(), model.countDocuments(filter)]);
  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  };
}
export function errors(err, req, res, next) {
  const invalid = ["ZodError", "CastError", "ValidationError"].includes(err.name);
  const status = invalid ? 400 : err.code === 11000 || err.name === "VersionError" ? 409 : err.status || 500;
  const message = invalid ? err.issues?.map(i => i.path.join(".") + " " + i.message).join(", ") || "Invalid input." : status === 409 ? "Conflicting change. Refresh and retry." : status >= 500 ? "The service could not complete this request." : err.message;
  if (status >= 500) console.error(err.name, err.http_code || err.code || "server error");
  res.status(status).json({
    success: false,
    error: {
      code: typeof err.code === "string" ? err.code : {
        400: "VALIDATION_ERROR",
        409: "CONFLICT",
        500: "SERVER_ERROR"
      }[status] || "REQUEST_ERROR",
      message
    }
  });
}
