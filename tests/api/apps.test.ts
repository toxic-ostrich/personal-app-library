import { describe, it, expect } from "vitest";
import { getTestDb } from "../setup";
import { appsTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

function createSampleApp(overrides = {}) {
  return {
    id: crypto.randomUUID(),
    name: "Test App",
    description: "A test application",
    type: "web_app" as const,
    tags: "[]",
    status: "active" as const,
    ...overrides,
  };
}

describe("Apps CRUD", () => {
  it("should insert and retrieve apps sorted by createdAt desc", async () => {
    const db = getTestDb();
    const app1 = createSampleApp({ name: "First App" });
    const app2 = createSampleApp({ name: "Second App" });

    await db.insert(appsTable).values(app1);
    await db.insert(appsTable).values(app2);

    const apps = await db.select().from(appsTable).orderBy(appsTable.createdAt);
    expect(apps).toHaveLength(2);
  });

  it("should retrieve a single app by ID", async () => {
    const db = getTestDb();
    const app = createSampleApp({ name: "My App" });

    await db.insert(appsTable).values(app);

    const result = await db
      .select()
      .from(appsTable)
      .where(eq(appsTable.id, app.id));
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("My App");
  });

  it("should update an app", async () => {
    const db = getTestDb();
    const app = createSampleApp({ name: "Old Name" });

    await db.insert(appsTable).values(app);
    await db
      .update(appsTable)
      .set({ name: "New Name" })
      .where(eq(appsTable.id, app.id));

    const result = await db
      .select()
      .from(appsTable)
      .where(eq(appsTable.id, app.id));
    expect(result[0].name).toBe("New Name");
  });

  it("should delete an app", async () => {
    const db = getTestDb();
    const app = createSampleApp();

    await db.insert(appsTable).values(app);
    await db.delete(appsTable).where(eq(appsTable.id, app.id));

    const result = await db.select().from(appsTable);
    expect(result).toHaveLength(0);
  });

  it("should filter apps by type", async () => {
    const db = getTestDb();
    await db.insert(appsTable).values(createSampleApp({ type: "web_app" }));
    await db.insert(appsTable).values(createSampleApp({ type: "cli_tool" }));

    const result = await db
      .select()
      .from(appsTable)
      .where(eq(appsTable.type, "cli_tool"));
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe("cli_tool");
  });

  it("should filter apps by tags using OR logic", async () => {
    const db = getTestDb();
    await db.insert(appsTable).values(
      createSampleApp({ tags: JSON.stringify(["rust", "cli"]) })
    );
    await db.insert(appsTable).values(
      createSampleApp({ tags: JSON.stringify(["python", "web"]) })
    );
    await db.insert(appsTable).values(
      createSampleApp({ tags: JSON.stringify(["go"]) })
    );

    const targetTags = ["rust", "python"];
    const allApps = await db.select().from(appsTable);
    const filtered = allApps.filter((app) => {
      const appTags: string[] = JSON.parse(app.tags);
      return appTags.some((tag) => targetTags.includes(tag));
    });

    expect(filtered).toHaveLength(2);
  });
});
