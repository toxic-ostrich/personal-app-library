import Image from "next/image";
import type { App } from "@/lib/types";
import { APP_TYPE_LABELS } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  archived: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  wip: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
};

const TYPE_STYLES: Record<string, string> = {
  web_app: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  cli_tool: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 font-mono",
  library: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 font-mono",
};

export function AppCard({ app }: { app: App }) {
  const tags: string[] = JSON.parse(app.tags);

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {app.imageUrl ? (
        <div className="relative h-40 bg-gray-100 dark:bg-gray-900">
          <Image src={app.imageUrl} alt={app.name} fill className="object-cover" />
        </div>
      ) : (
        <div className="h-40 bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-400">
          No image
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{app.name}</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[app.status]}`}>{app.status}</span>
        </div>
        <span className={`inline-block text-xs px-2 py-0.5 rounded-full mb-2 ${TYPE_STYLES[app.type]}`}>
          {APP_TYPE_LABELS[app.type]}
        </span>
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">{app.description}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {tags.map((tag) => (
            <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>
        {app.link && (
          <a href={app.link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
            Visit &rarr;
          </a>
        )}
      </div>
    </div>
  );
}
