import mongoose from "mongoose";

const DEFAULT_URI = "mongodb://127.0.0.1:27017/rentnest";

let connectionPromise = null;

/**
 * Connects to the local MongoDB instance via Mongoose and caches the connection.
 */
export async function connectDb(uri = process.env.MONGODB_URI || DEFAULT_URI) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  await connectionPromise;
  return mongoose.connection;
}
