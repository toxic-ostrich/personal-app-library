import { beforeEach, afterAll } from "vitest";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "@/db/schema";

let testDb: InstanceType<typeof Database>;
let db: ReturnType<typeof drizzle>;

export function getTestDb() {
  if (!testDb) {
    testDb = new Database(":memory:");
    testDb.exec(`
      CREATE TABLE apps (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('web_app', 'cli_tool', 'library')),
        link TEXT,
        image_url TEXT,
        tags TEXT NOT NULL DEFAULT '[]',
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'archived', 'wip')),
        created_at INTEGER NOT NULL DEFAULT (unixepoch()),
        updated_at INTEGER NOT NULL DEFAULT (unixepoch())
      )
    `);
    db = drizzle(testDb, { schema });
  }
  return db;
}

beforeEach(() => {
  if (testDb) {
    testDb.exec("DELETE FROM apps");
  }
});

afterAll(() => {
  if (testDb) {
    testDb.close();
  }
});
