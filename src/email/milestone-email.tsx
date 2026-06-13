import { eq } from "drizzle-orm";
import { appConfig } from "@/../template.config";
import db from "@/db";
import { items, usersSync } from "@/db/schema";
import resend from "@/email";
import MilestoneTemplate from "./templates/milestone-template";

const BASE_URL = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : process.env.BASE_URL ?? "http://localhost:3000";

export default async function sendMilestoneEmail(itemId: number, pageviews: number) {
  const response = await db
    .select({
      email: usersSync.email,
      id: usersSync.id,
      title: items.title,
      name: usersSync.name,
    })
    .from(items)
    .leftJoin(usersSync, eq(items.authorId, usersSync.id))
    .where(eq(items.id, itemId));

  const { email, id, title, name } = response[0] ?? {};
  if (!email) {
    console.log(`❌ skipping milestone for ${pageviews} on item ${itemId}, could not find email`);
    return;
  }

  const emailRes = await resend.emails.send({
    from: `${appConfig.name} <${appConfig.email.fromAddress}>`,
    to: email,
    subject: `✨ Your ${appConfig.name} item got ${pageviews} views! ✨`,
    react: (
      <MilestoneTemplate
        itemTitle={title}
        itemUrl={`${BASE_URL}/items/${itemId}`}
        name={name ?? "Friend"}
        pageviews={pageviews}
      />
    ),
  });

  if (!emailRes.error) {
    console.log(`📧 sent ${id} a milestone for getting ${pageviews} on item ${itemId}`);
  } else {
    console.log(`❌ error sending ${id} a milestone for getting ${pageviews} on item ${itemId}`, emailRes.error);
  }
}
