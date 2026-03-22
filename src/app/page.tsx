import { db } from "@/db";
import { appsTable } from "@/db/schema";
import { desc } from "drizzle-orm";
import { AppCard } from "@/components/app-card";
import { FilterBar } from "@/components/filter-bar";
import { Suspense } from "react";

interface HomeProps {
  searchParams: Promise<{ type?: string; tags?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  let apps = await db
    .select()
    .from(appsTable)
    .orderBy(desc(appsTable.createdAt));

  const allTags = [
    ...new Set(apps.flatMap((app) => JSON.parse(app.tags) as string[])),
  ].sort();

  if (params.type) {
    apps = apps.filter((app) => app.type === params.type);
  }
  if (params.tags) {
    const filterTags = params.tags.split(",").map((t) => t.trim());
    apps = apps.filter((app) => {
      const appTags: string[] = JSON.parse(app.tags);
      return appTags.some((tag) => filterTags.includes(tag));
    });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        My Apps
      </h1>
      <Suspense fallback={null}>
        <FilterBar allTags={allTags} />
      </Suspense>
      {apps.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-12">
          No apps yet
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {apps.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      )}
    </div>
  );
}
