import { db } from "@/db";
import { appsTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AppForm } from "@/components/app-form";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAppPage({ params }: EditPageProps) {
  const { id } = await params;
  const apps = await db
    .select()
    .from(appsTable)
    .where(eq(appsTable.id, id));

  if (apps.length === 0) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Edit App</h1>
      <AppForm app={apps[0]} />
    </div>
  );
}
