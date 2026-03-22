import Link from "next/link";
import { db } from "@/db";
import { appsTable } from "@/db/schema";
import { desc } from "drizzle-orm";
import { APP_TYPE_LABELS } from "@/lib/types";
import { DeleteButton } from "./delete-button";

export default async function AdminPage() {
  const apps = await db
    .select()
    .from(appsTable)
    .orderBy(desc(appsTable.createdAt));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Manage Apps</h1>
        <Link href="/admin/new" className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors">
          Add New
        </Link>
      </div>
      {apps.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No apps yet. Click &ldquo;Add New&rdquo; to create one.</p>
      ) : (
        <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700 dark:text-gray-300">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700 dark:text-gray-300">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700 dark:text-gray-300">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-700 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {apps.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3 text-gray-900 dark:text-gray-100">{app.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{APP_TYPE_LABELS[app.type]}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{app.status}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/${app.id}/edit`} className="text-blue-600 dark:text-blue-400 hover:underline">Edit</Link>
                      <DeleteButton appId={app.id} appName={app.name} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
