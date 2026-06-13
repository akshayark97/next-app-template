"use server";

import { appConfig } from "@/../template.config";
import redis from "@/cache";
import sendMilestoneEmail from "@/email/milestone-email";

const keyFor = (id: number | string) => `pageviews:items:${id}`;

export async function incrementPageViews(itemId: number): Promise<number> {
  if (!appConfig.features.pageViews) return 0;

  const newVal = await redis.incr(keyFor(itemId));

  if (
    (appConfig.email.milestones as readonly number[]).includes(newVal) &&
    appConfig.features.emailAlerts
  ) {
    // Fire-and-forget — don't block the request
    sendMilestoneEmail(itemId, +newVal);
  }

  return +newVal;
}
