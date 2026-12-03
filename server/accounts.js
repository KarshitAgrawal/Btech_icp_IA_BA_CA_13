import express from "express";
import bcrypt from "bcryptjs";
import { rateLimit } from "express-rate-limit";
import { User } from "./models.js";
import { account, register } from "./validation.js";
import { route, auth, ok, fail, token } from "./http.js";
export const accounts = express.Router();
export const limiter = (max, windowMs = 60000) => rateLimit({
  windowMs,
  max,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMIT",
      message: "Too many requests. Please try again later."
    }
  }
});
const access = limiter(30, 15 * 60000);
const identity = u => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role
});
const session = u => ({
  user: identity(u),
  token: token({
    kind: "account",
    id: u.id,
    version: u.sessionVersion || 0
  })
});
accounts.post("/register", access, route(async (req, res) => {
  const {
    email,
    name,
    password
  } = register.parse(req.body);
  const u = await User.create({
    email,
    name,
    passwordHash: await bcrypt.hash(password, 12)
  });
  ok(res, session(u), 201);
}));
accounts.post("/login", access, route(async (req, res) => {
  const {
    email,
    password
  } = account.parse(req.body);
  const u = await User.findOne({
    email,
    isActive: true
  }).select("+passwordHash");
  if (!u || !(await bcrypt.compare(password, u.passwordHash))) fail(401, "Email or password is incorrect.", "UNAUTHENTICATED");
  ok(res, session(u));
}));
accounts.get("/me", auth, (req, res) => ok(res, identity(req.user)));
accounts.post("/logout", auth, route(async (req, res) => {
  await User.updateOne({
    _id: req.user._id
  }, {
    $inc: {
      sessionVersion: 1
    }
  });
  ok(res, {
    signedOut: true
  });
}));
