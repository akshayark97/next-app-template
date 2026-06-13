import { eq } from "drizzle-orm";
import db from "@/db/index";
import { items } from "@/db/schema";

export const authorizeUserToEditItem = async (
  loggedInUserId: string,
  itemId: number,
): Promise<boolean> => {
  const response = await db
    .select({ authorId: items.authorId })
    .from(items)
    .where(eq(items.id, itemId));

  if (!response.length) return false;
  return response[0].authorId === loggedInUserId;
};

// Backwards-compatible alias
export { authorizeUserToEditItem as authorizeUserToEditArticle };
