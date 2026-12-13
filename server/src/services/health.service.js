import { getDatabaseStatus } from "../config/db.js";
import { env } from "../config/env.js";

export function getHealthStatus() {
  return {
    status: "ok",
    service: "throwback-fitness-api",
    environment: env.NODE_ENV,
    database: getDatabaseStatus(),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}
