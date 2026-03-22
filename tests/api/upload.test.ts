import { describe, it, expect } from "vitest";
import { validateUpload } from "@/lib/validation";

describe("Upload validation", () => {
  it("should accept valid PNG file", () => {
    const result = validateUpload({ type: "image/png", size: 1024 });
    expect(result.valid).toBe(true);
  });

  it("should accept valid JPEG file", () => {
    const result = validateUpload({ type: "image/jpeg", size: 1024 });
    expect(result.valid).toBe(true);
  });

  it("should accept valid WebP file", () => {
    const result = validateUpload({ type: "image/webp", size: 1024 });
    expect(result.valid).toBe(true);
  });

  it("should reject invalid file type", () => {
    const result = validateUpload({ type: "application/pdf", size: 1024 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid file type");
  });

  it("should reject file exceeding 5 MB", () => {
    const result = validateUpload({ type: "image/png", size: 6 * 1024 * 1024 });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("too large");
  });
});
