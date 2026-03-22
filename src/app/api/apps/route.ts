import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appsTable } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { appSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get("type");
  const tags = searchParams.get("tags");
  const status = searchParams.get("status");

  const query = db.select().from(appsTable).orderBy(desc(appsTable.createdAt));

  let apps = await query;

  // Apply filters in JS for simplicity with SQLite JSON
  if (type) {
    apps = apps.filter((app) => app.type === type);
  }
  if (status) {
    apps = apps.filter((app) => app.status === status);
  }
  if (tags) {
    const filterTags = tags.split(",").map((t) => t.trim());
    apps = apps.filter((app) => {
      const appTags: string[] = JSON.parse(app.tags);
      return appTags.some((tag) => filterTags.includes(tag));
    });
  }

  return NextResponse.json(apps);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = appSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const newApp = {
    id: crypto.randomUUID(),
    ...parsed.data,
    link: parsed.data.link || null,
    imageUrl: parsed.data.imageUrl || null,
    tags: JSON.stringify(parsed.data.tags),
  };

  await db.insert(appsTable).values(newApp);

  const created = await db
    .select()
    .from(appsTable)
    .where(eq(appsTable.id, newApp.id));

  return NextResponse.json(created[0], { status: 201 });
}
