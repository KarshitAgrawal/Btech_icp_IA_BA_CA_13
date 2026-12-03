import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import mongoose from "mongoose";
import path from "node:path";
import { accounts } from "./accounts.js";
import { pages } from "./pages.js";
import { publicPages } from "./public.js";
import { uploads } from "./media.js";
import { moderation } from "./admin.js";
import { Template } from "./models.js";
import { list, ok, route, errors } from "./http.js";
import { shareRoutes } from "./share.js";
import { connectDb } from "./db.js";
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || !process.env.APP_URL) throw Error("Run npm run setup and check .env.");
await connectDb();
await Promise.all(mongoose.modelNames().map(n => mongoose.model(n).init()));
const app = express();
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      imgSrc: ["'self'", "data:", "blob:", "https://res.cloudinary.com"],
      mediaSrc: ["'self'", "blob:", "https://res.cloudinary.com"],
      connectSrc: ["'self'", "https://api.cloudinary.com"],
      upgradeInsecureRequests: null
    }
  },
  crossOriginOpenerPolicy: {
    policy: "same-origin-allow-popups"
  }
}));
app.use(cors({
  origin: process.env.APP_URL
}), express.json({
  limit: "200kb"
}));
const api = express.Router();
api.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
api.use("/auth", accounts);
api.get("/templates", route(async (req, res) => ok(res, await list(Template, {
  isActive: true
}, req, "-__v", "name"))));
api.use("/pages", pages);
api.use("/public/pages", publicPages);
api.use("/admin", moderation);
api.use("/", uploads);
api.use((req, res) => res.status(404).json({
  success: false,
  error: {
    code: "NOT_FOUND",
    message: "Endpoint not found."
  }
}));
app.use("/api/v1", api);
shareRoutes(app);
app.use("/uploads", express.static("uploads"));
app.use(express.static("dist"));
app.get("*", (req, res) => res.sendFile(path.resolve("dist/index.html")));
app.use(errors);
app.listen(Number(process.env.PORT) || 3000, () => console.log("Keepsake is ready at " + process.env.APP_URL));
