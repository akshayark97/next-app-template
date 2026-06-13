"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { appConfig } from "@/../template.config";
import { summarizeItem } from "@/ai/summarize";
import redis from "@/cache";
import { authorizeUserToEditItem } from "@/db/authz";
import db from "@/db/index";
import { items } from "@/db/schema";
import { ensureUserExists } from "@/db/sync-user";
import { stackServerApp } from "@/stack/server";
import type { ApiResponse } from "@/types";

export type CreateItemInput = {
  title: string;
  content: string;
  authorId: string;
  imageUrl?: string;
};

export type UpdateItemInput = {
  title?: string;
  content?: string;
  imageUrl?: string;
};

export async function createItem(
  data: CreateItemInput,
): Promise<ApiResponse<{ id: number }>> {
  const user = await stackServerApp.getUser();
  if (!user) throw new Error("❌ Unauthorized");

  await ensureUserExists(user);

  const summary = appConfig.features.aiSummaries
    ? await summarizeItem(data.title, data.content)
    : null;

  const response = await db
    .insert(items)
    .values({
      title: data.title,
      content: data.content,
      slug: `${Date.now()}`,
      published: true,
      authorId: user.id,
      imageUrl: data.imageUrl ?? undefined,
      summary,
    })
    .returning({ id: items.id });

  const itemId = response[0]?.id;
  await redis.del("items:all");

  return { success: true, message: "Item created", data: { id: itemId } };
}

export async function updateItem(
  id: string,
  data: UpdateItemInput,
): Promise<ApiResponse> {
  const user = await stackServerApp.getUser();
  if (!user) throw new Error("❌ Unauthorized");
  if (!(await authorizeUserToEditItem(user.id, +id)))
    throw new Error(
      "❌ Forbidden: You do not have permission to edit this item.",
    );

  const summary =
    appConfig.features.aiSummaries && data.title && data.content
      ? await summarizeItem(data.title, data.content)
      : null;

  await db
    .update(items)
    .set({
      title: data.title,
      content: data.content,
      imageUrl: data.imageUrl ?? undefined,
      ...(summary ? { summary } : {}),
    })
    .where(eq(items.id, +id));

  return { success: true, message: `Item ${id} updated` };
}

export async function deleteItem(id: string): Promise<ApiResponse> {
  const user = await stackServerApp.getUser();
  if (!user) throw new Error("❌ Unauthorized");
  if (!(await authorizeUserToEditItem(user.id, +id)))
    throw new Error(
      "❌ Forbidden: You do not have permission to delete this item.",
    );

  await db.delete(items).where(eq(items.id, +id));
  return { success: true, message: `Item ${id} deleted` };
}

export async function deleteItemForm(formData: FormData): Promise<void> {
  const id = formData.get("id");
  if (!id) throw new Error("Missing item id");
  await deleteItem(String(id));
  redirect("/");
}
