import cron from "node-cron";
import { Membership } from "../models/Membership.js";

export function startMembershipExpiryJob() {
  cron.schedule("0 * * * *", async () => {
    try {
      const now = new Date();
      const result = await Membership.updateMany(
        { status: "ACTIVE", expiryDate: { $lte: now } },
        { $set: { status: "EXPIRED" } },
      );
      if (result.modifiedCount > 0) {
        console.log(`[Cron] Expired ${result.modifiedCount} memberships.`);
      }
    } catch (error) {
      console.error("[Cron] Membership expiry job error:", error.message);
    }
  });
}
