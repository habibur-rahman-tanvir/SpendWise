import "server-only";
import mongoose from "mongoose";

type MongooseCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cache = global.mongooseCache ?? (global.mongooseCache = { conn: null, promise: null });

export async function connectToDatabase() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not configured. Add it to .env.local.");
    cache.promise = mongoose.connect(uri, { bufferCommands: false, maxPoolSize: 10 }).catch((error) => {
      cache.promise = null;
      throw error;
    });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}
