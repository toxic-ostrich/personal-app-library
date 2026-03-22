"use client";

import { useRouter } from "next/navigation";

export function DeleteButton({ appId, appName }: { appId: string; appName: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm(`Delete "${appName}"?`)) return;
    const res = await fetch(`/api/apps/${appId}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <button onClick={handleDelete} className="text-red-600 dark:text-red-400 hover:underline">
      Delete
    </button>
  );
}
