import mongoose from "mongoose";
import { env } from "./env.js";

let pendingConnection;

mongoose.connection.on("connected", () => {
  console.log("MongoDB connection established");
});

mongoose.connection.on("disconnected", () => {
  console.error("MongoDB connection lost");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message);
});

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;

  if (!pendingConnection) {
    pendingConnection = mongoose
      .connect(env.MONGODB_URI, {
        dbName: "mennah_portfolio",
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000,
        maxPoolSize: 10,
      })
      .then(() => {
        console.log(`MongoDB connected: ${mongoose.connection.name}`);
      })
      .catch((error) => {
        console.error(
          "MongoDB connection failed:",
          error.name,
          error.codeName ?? error.code ?? "",
        );
        throw error;
      })
      .finally(() => {
        pendingConnection = undefined;
      });
  }

  await pendingConnection;
}
