import mongoose from "mongoose";
import { env } from "./env.js";

let pendingConnection;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;

  if (!pendingConnection) {
    pendingConnection = mongoose.connect(env.MONGODB_URI, {
      dbName: "mennah_portfolio",
      serverSelectionTimeoutMS: 10000,
    }).then(() => {
      console.log(`MongoDB connected: ${mongoose.connection.name}`);
    }).catch((error) => {
      console.error("MongoDB connection failed", error.name, error.codeName ?? error.code ?? error.cause?.code ?? "");
      throw error;
    }).finally(() => {
      pendingConnection = undefined;
    });
  }

  await pendingConnection;
}
