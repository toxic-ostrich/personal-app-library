"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { App, AppType, AppStatus } from "@/lib/types";
import { APP_TYPE_LABELS, APP_STATUS_LABELS } from "@/lib/types";

interface AppFormProps {
  app?: App;
}

export function AppForm({ app }: AppFormProps) {
  const router = useRouter();
  const isEdit = Boolean(app);

  const [name, setName] = useState(app?.name || "");
  const [description, setDescription] = useState(app?.description || "");
  const [type, setType] = useState<AppType>(app?.type || "web_app");
  const [link, setLink] = useState(app?.link || "");
  const [tags, setTags] = useState(app ? JSON.parse(app.tags).join(", ") : "");
  const [status, setStatus] = useState<AppStatus>(app?.status || "active");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    let imageUrl = app?.imageUrl || "";

    if (imageFile) {
      const formData = new FormData();
      formData.append("file", imageFile);
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        setErrors({ imageUrl: [err.error] });
        setSubmitting(false);
        return;
      }
      const { url } = await uploadRes.json();
      imageUrl = url;
    }

    const payload = {
      name,
      description,
      type,
      link: link || "",
      imageUrl: imageUrl || "",
      tags: tags.split(",").map((t: string) => t.trim()).filter(Boolean),
      status,
    };

    const url = isEdit ? `/api/apps/${app!.id}` : "/api/apps";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      setErrors(data.error || { general: ["Something went wrong"] });
      setSubmitting(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  const inputClass =
    "w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name *</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={100} required />
        {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name[0]}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} rows={4} maxLength={2000} required />
        {errors.description && <p className="text-sm text-red-600 mt-1">{errors.description[0]}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value as AppType)} className={inputClass}>
            {(Object.entries(APP_TYPE_LABELS) as [AppType, string][]).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as AppStatus)} className={inputClass}>
            {(Object.entries(APP_STATUS_LABELS) as [AppStatus, string][]).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Link</label>
        <input type="url" value={link} onChange={(e) => setLink(e.target.value)} className={inputClass} placeholder="https://..." />
        {errors.link && <p className="text-sm text-red-600 mt-1">{errors.link[0]}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags (comma-separated)</label>
        <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} className={inputClass} placeholder="react, typescript, utility" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Screenshot</label>
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-sm text-gray-600 dark:text-gray-400" />
        {app?.imageUrl && !imageFile && <p className="text-xs text-gray-500 mt-1">Current: {app.imageUrl}</p>}
        {errors.imageUrl && <p className="text-sm text-red-600 mt-1">{errors.imageUrl[0]}</p>}
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {submitting ? "Saving..." : isEdit ? "Update" : "Create"}
        </button>
        <button type="button" onClick={() => router.push("/admin")} className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-sm rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
