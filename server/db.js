import dns from "node:dns";
import mongoose from "mongoose";

const SRV_ERRORS = new Set(["ECONNREFUSED", "ETIMEOUT", "ESERVFAIL", "ENOTFOUND"]);

/**
 * Connect to MongoDB, falling back to public DNS resolvers when the default
 * resolver refuses SRV/TXT lookups for mongodb+srv:// URIs (common on Windows).
 */
export async function connectDb(uri = process.env.MONGO_URI) {
  if (!uri) throw new Error("MONGO_URI is missing. Run npm run setup and check .env.");
  const options = { serverSelectionTimeoutMS: 8000 };
  try {
    return await mongoose.connect(uri, options);
  } catch (err) {
    const isSrvLookupError =
      uri.startsWith("mongodb+srv://") &&
      (err?.syscall === "querySrv" ||
        err?.syscall === "queryTxt" ||
        /querySrv|queryTxt/i.test(err?.message || "")) &&
      (!err?.code || SRV_ERRORS.has(err.code));
    if (!isSrvLookupError) throw err;

    dns.setServers(["1.1.1.1", "8.8.8.8"]);
    return await mongoose.connect(uri, options);
  }
}
