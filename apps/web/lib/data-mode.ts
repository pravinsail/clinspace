import { isDatabaseConfigured } from "@/lib/db";

export type AppDataMode = "Live DB" | "Mock" | "Hybrid Demo";

export function getConfiguredDataMode(): AppDataMode {
  if (!isDatabaseConfigured()) {
    return "Mock";
  }

  const mode = process.env.CLINSPACE_DATA_MODE ?? "hybrid";
  if (mode === "live") {
    return "Live DB";
  }

  return "Hybrid Demo";
}

export function toDataModeBadge(mode: AppDataMode) {
  if (mode === "Live DB") {
    return "badge badge--active";
  }

  if (mode === "Hybrid Demo") {
    return "badge badge--warning";
  }

  return "badge badge--error";
}
