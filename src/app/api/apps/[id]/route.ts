import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appsTable } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { appSchema } from "@/lib/validation";
import fs from "fs/promises";
import path from "path";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const app = await db
    .select()
    .from(appsTable)
    .where(eq(appsTable.id, id));

  if (app.length === 0) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  return NextResponse.json(app[0]);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = appSchema.partial().safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await db
    .select()
    .from(appsTable)
    .where(eq(appsTable.id, id));

  if (existing.length === 0) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.tags) {
    updateData.tags = JSON.stringify(parsed.data.tags);
  }
  if (parsed.data.link === "") {
    updateData.link = null;
  }
  if (parsed.data.imageUrl === "") {
    updateData.imageUrl = null;
  }
  updateData.updatedAt = sql`(unixepoch())`;

  await db.update(appsTable).set(updateData).where(eq(appsTable.id, id));

  const updated = await db
    .select()
    .from(appsTable)
    .where(eq(appsTable.id, id));

  return NextResponse.json(updated[0]);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = await db
    .select()
    .from(appsTable)
    .where(eq(appsTable.id, id));

  if (existing.length === 0) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  // Delete associated image file if it exists
  if (existing[0].imageUrl) {
    const imagePath = path.join(process.cwd(), "public", existing[0].imageUrl);
    try {
      await fs.unlink(imagePath);
    } catch {
      // File may not exist, that's fine
    }
  }

  await db.delete(appsTable).where(eq(appsTable.id, id));

  return NextResponse.json({ success: true });
}
