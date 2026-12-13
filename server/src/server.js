import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { startMembershipExpiryJob } from "./jobs/membershipExpiry.job.js";

async function startServer() {
  await connectDatabase();
  startMembershipExpiryJob();

  app.listen(env.PORT, () => {
    console.log(`[Server] Throwback Fitness API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

startServer();
