"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { APP_TYPE_LABELS } from "@/lib/types";
import type { AppType } from "@/lib/types";

interface FilterBarProps {
  allTags: string[];
}

export function FilterBar({ allTags }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type") || "";
  const currentTags = searchParams.get("tags")?.split(",").filter(Boolean) || [];

  function updateFilters(type: string, tags: string[]) {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (tags.length > 0) params.set("tags", tags.join(","));
    router.push(`/?${params.toString()}`);
  }

  function toggleTag(tag: string) {
    const next = currentTags.includes(tag)
      ? currentTags.filter((t) => t !== tag)
      : [...currentTags, tag];
    updateFilters(currentType, next);
  }

  return (
    <div className="flex flex-col gap-3 mb-6">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Type:</span>
        <button
          onClick={() => updateFilters("", currentTags)}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            !currentType
              ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 border-transparent"
              : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-400"
          }`}
        >
          All
        </button>
        {(Object.entries(APP_TYPE_LABELS) as [AppType, string][]).map(([value, label]) => (
          <button
            key={value}
            onClick={() => updateFilters(value, currentTags)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              currentType === value
                ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 border-transparent"
                : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {allTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tags:</span>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                currentTags.includes(tag)
                  ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 border-transparent"
                  : "border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-400"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
