import type { appsTable } from "@/db/schema";
import type { InferSelectModel, InferInsertModel } from "drizzle-orm";

export type App = InferSelectModel<typeof appsTable>;
export type NewApp = InferInsertModel<typeof appsTable>;

export type AppType = "web_app" | "cli_tool" | "library";
export type AppStatus = "active" | "archived" | "wip";

export const APP_TYPE_LABELS: Record<AppType, string> = {
  web_app: "Web App",
  cli_tool: "CLI Tool",
  library: "Library",
};

export const APP_STATUS_LABELS: Record<AppStatus, string> = {
  active: "Active",
  archived: "Archived",
  wip: "WIP",
};
