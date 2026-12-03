import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (!existsSync(".env")) {
  const example = readFileSync(".env.example", "utf8");
  writeFileSync(".env", example.replace(/^JWT_SECRET=$/m, "JWT_SECRET=" + randomBytes(48).toString("hex")), {
    flag: "wx"
  });
  console.log("Created .env. Add your Cloudinary credentials for uploads.");
} else console.log("Existing .env retained.");
