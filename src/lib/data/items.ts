import { eq } from "drizzle-orm";
import redis from "@/cache";
import db from "@/db/index";
import { items, usersSync } from "@/db/schema";

export type ItemList = {
  id: number;
  title: string;
  createdAt: string;
  summary: string | null;
  content: string;
  author: string | null;
  imageUrl?: string | null;
};

export async function getItems(): Promise<ItemList[]> {
  const cached = await redis.get<ItemList[]>("items:all");
  if (cached) return cached;

  const response = await db
    .select({
      title: items.title,
      id: items.id,
      createdAt: items.createdAt,
      summary: items.summary,
      content: items.content,
      author: usersSync.name,
      imageUrl: items.imageUrl,
    })
    .from(items)
    .leftJoin(usersSync, eq(items.authorId, usersSync.id));

  try {
    await redis.set("items:all", JSON.stringify(response), { ex: 60 });
  } catch (err) {
    console.warn("Failed to cache items", err);
  }

  return response as unknown as ItemList[];
}

export type ItemWithAuthor = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  imageUrl?: string | null;
  author: string | null;
};

export async function getItemById(id: number): Promise<ItemWithAuthor | null> {
  const response = await db
    .select({
      title: items.title,
      id: items.id,
      createdAt: items.createdAt,
      content: items.content,
      author: usersSync.name,
      imageUrl: items.imageUrl,
    })
    .from(items)
    .where(eq(items.id, id))
    .leftJoin(usersSync, eq(items.authorId, usersSync.id));

  return response[0] ? (response[0] as unknown as ItemWithAuthor) : null;
}
