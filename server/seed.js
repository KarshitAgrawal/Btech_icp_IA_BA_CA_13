import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User, Page, Asset, Template } from "./models.js";
import { catalogue, samples } from "../shared/samples.js";
import { connectDb } from "./db.js";
await connectDb();
try {
  async function account(email, name, role, password) {
    return User.findOneAndUpdate({
      email
    }, {
      $setOnInsert: {
        email,
        name,
        role,
        passwordHash: await bcrypt.hash(password, 12)
      }
    }, {
      new: true,
      upsert: true
    });
  }
  const creator = await account("creator@demo.test", "Arjun", "USER", "Creator@123");
  await account("admin@demo.test", "Moderator", "ADMIN", "Admin@123");
  for (const t of catalogue) await Template.updateOne({
    key: t.key
  }, {
    $setOnInsert: t
  }, {
    upsert: true
  });
  for (const s of samples) {
    const m = s.media[0];
    const a = await Asset.findOneAndUpdate({
      publicId: "sample/" + m.id
    }, {
      $setOnInsert: {
        ownerId: creator._id,
        publicId: "sample/" + m.id,
        url: m.url,
        type: "image",
        format: "jpg",
        sample: true,
        w: 640,
        h: 427
      }
    }, {
      upsert: true,
      new: true
    });
    await Page.updateOne({
      slug: s.slug
    }, {
      $setOnInsert: {
        ...s,
        status: "PUBLISHED",
        ownerId: creator._id,
        thumbnailUrl: m.url,
        ogImageUrl: process.env.APP_URL + "/api/og/" + encodeURIComponent(s.slug),
        media: [{
          ...m,
          id: a.id,
          publicId: a.publicId
        }],
        memories: s.memories.map(x => ({
          ...x,
          mediaId: a.id
        }))
      }
    }, {
      upsert: true
    });
    console.log(process.env.APP_URL + "/w/" + s.slug);
  }
} finally {
  await mongoose.disconnect();
}
