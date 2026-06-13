import { eq, isNull } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { summarizeItem } from "@/ai/summarize";
import redis from "@/cache";
import db from "@/db";
import { items } from "@/db/schema";

export async function GET(req: NextRequest) {
  if (
    process.env.NODE_ENV !== "development" &&
    req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({ id: items.id, title: items.title, content: items.content })
    .from(items)
    .where(isNull(items.summary));

  if (!rows?.length) return NextResponse.json({ ok: true, updated: 0 });

  let updated = 0;
  for (const row of rows) {
    try {
      const summary = await summarizeItem(row.title ?? "", row.content);
      if (summary?.trim()) {
        await db.update(items).set({ summary }).where(eq(items.id, row.id));
        updated++;
      }
    } catch (err) {
      console.error("Failed to summarise item id=", row.id, err);
    }
  }

  if (updated > 0) {
    try {
      await redis.del("items:all");
    } catch {
      /* ignore */
    }
  }

  return NextResponse.json({ ok: true, updated });
}
