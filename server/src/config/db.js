import mongoose from "mongoose";
import { env } from "./env.js";

const DB_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export function getDatabaseStatus() {
  return DB_STATES[mongoose.connection.readyState] || "unknown";
}

export async function connectDatabase() {
  if (!env.MONGODB_URI) {
    console.warn("[DB] MONGODB_URI is not configured. Running without active MongoDB connection.");
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("[DB] MongoDB connected successfully.");
    return true;
  } catch (error) {
    console.warn(`[DB] MongoDB connection failed: ${error.message}`);
    return false;
  }
}
