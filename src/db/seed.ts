import { seed } from "drizzle-seed";
import db, { sql } from "@/db/index";
import { items, usersSync } from "@/db/schema";

const SEED_COUNT = 25;
const SEED = 1337;

async function main() {
  try {
    console.log(`🌱 Starting DB seed with seed ${SEED}...`);

    console.log("🧹 Truncating items table and restarting identity...");
    // Use TRUNCATE + RESTART IDENTITY so sequences are reset to match an empty table.
    await sql.query("TRUNCATE TABLE items RESTART IDENTITY CASCADE;");

    console.log("🔎 Querying existing users...");
    let users = await db
      .select({ id: usersSync.id })
      .from(usersSync)
      .orderBy(usersSync.id);

    if (users.length === 0) {
      console.log("👤 No users found, inserting default seed user...");
      await db.insert(usersSync).values({
        id: "seed-user-001",
        name: "Seed User",
        email: "seed@example.com",
      });
      users = [{ id: "seed-user-001" }];
    }

    const ids = users.map((user) => user.id);
    console.log(`👥 Using ${users.length} user(s)`);

    console.log("🍩 Using drizzle-seed...");
    await seed(db, { items }, { seed: SEED }).refine((funcs) => ({
      items: {
        count: SEED_COUNT,
        columns: {
          authorId: funcs.valuesFromArray({
            values: ids,
            isUnique: false,
          }),
          content: funcs.valuesFromArray({
            values: [
              "# Getting Started\n\nThis is a sample item created by the database seeder.\n\n## Overview\n\nReplace this content with your own data model.",
              "# Introduction\n\nThis template gives you everything you need to build a full-stack Next.js application.\n\n## Features\n\n- Authentication\n- Database\n- AI summaries\n- File uploads",
              "# Example Item\n\nUse this placeholder text to get started. Replace me with your domain content.",
              "# Sample Content\n\nThis is a short placeholder that demonstrates seeded content in the template.",
              "# Placeholder\n\nAdd realistic sample data for your app here.",
              "# Starter Item\n\nA brief starter item created by the seed script.",
              "# Demo Item\n\nThis content is intentionally generic and safe to ship with a template.",
              "# Template Item\n\nReplace this with your own item during development.",
              "# Boilerplate\n\nThese items help you explore the UI without connecting external services.",
              "# Finish\n\nYou can customize seeded content to suit your feature demos.",
            ],
            isUnique: false,
          }),
          title: funcs.loremIpsum({
            sentencesCount: 1,
          }),
          imageUrl: funcs.default({ defaultValue: null }),
          published: funcs.default({ defaultValue: true }),
        },
        updatedAt: funcs.timestamp(),
        createdAt: funcs.timestamp(),
        slug: funcs.string({
          isUnique: true,
        }),
      },
    }));

    console.log(`✅ Inserted ${SEED_COUNT} item(s) into the database\n`);

    // Ensure the items sequence is synced to the current MAX(id). This is a
    // safety measure in case the DB was imported or mutated in a way that left
    // the sequence behind the table's max value.
    try {
      await sql.query(
        `SELECT setval(pg_get_serial_sequence('items','id'), COALESCE((SELECT MAX(id) FROM items), 1), true);`,
      );
      console.log("✅ Sequence synced after seeding");
    } catch (err) {
      console.warn("⚠️ Failed to sync items sequence after seeding:", err);
    }
  } catch (err) {
    console.error("💥 Seed failed:", err);
    process.exit(1);
  }
}

void main();
