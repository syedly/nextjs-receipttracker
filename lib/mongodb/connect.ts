/**
 * lib/mongodb/connect.ts
 * Singleton Mongoose connection.
 * Models must only be used AFTER calling connectDB().
 */

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please set MONGODB_URI in your .env file");
}

interface Cache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Persist across Next.js hot-reloads in development
const globalWithCache = global as typeof globalThis & { _mongooseCache?: Cache };

if (!globalWithCache._mongooseCache) {
  globalWithCache._mongooseCache = { conn: null, promise: null };
}

const cache = globalWithCache._mongooseCache;

export async function connectDB(): Promise<typeof mongoose> {
  // Already connected — return immediately
  if (cache.conn) return cache.conn;

  // Connection in-flight — wait for it
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(MONGODB_URI!, {
        bufferCommands: false,
        maxPoolSize: 10,
      })
      .then((m) => {
        console.log("✅ MongoDB connected");
        return m;
      });
  }

  try {
    cache.conn = await cache.promise;
  } catch (err) {
    // Reset on error so next call retries
    cache.promise = null;
    throw err;
  }

  return cache.conn;
}
