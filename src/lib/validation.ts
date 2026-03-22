import { z } from "zod";

export const appSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or less"),
  description: z.string().min(1, "Description is required").max(2000, "Description must be 2000 characters or less"),
  type: z.enum(["web_app", "cli_tool", "library"]),
  link: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  imageUrl: z.string().optional().or(z.literal("")),
  tags: z.array(z.string()).default([]),
  status: z.enum(["active", "archived", "wip"]).default("active"),
});

export type AppFormData = z.infer<typeof appSchema>;

export const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export function validateUpload(file: { type: string; size: number }) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false as const, error: "Invalid file type. Allowed: PNG, JPEG, WebP" };
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return { valid: false as const, error: "File too large. Maximum size: 5 MB" };
  }
  return { valid: true as const, error: null };
}
