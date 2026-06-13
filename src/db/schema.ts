import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * TEMPLATE NOTE:
 * This is the main content table. Rename "items" to your domain noun
 * (e.g. "posts", "products", "tickets") and run `npm run db:generate`.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  summary: text("summary"),
  published: boolean("published").default(false).notNull(),
  authorId: text("author_id")
    .notNull()
    .references(() => usersSync.id),
  createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow().notNull(),
});

export const usersSync = pgTable("usersSync", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email"),
});

const schema = { items, usersSync };
export default schema;

export type Item = typeof items.$inferSelect;
export type NewItem = typeof items.$inferInsert;
export type User = typeof usersSync.$inferSelect;
