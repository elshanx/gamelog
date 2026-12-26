import "server-only";
import { api, orNull } from "@/lib/api";
import type { components } from "@/lib/api-types.gen";
import type { PublicUser } from "@/lib/social";

export type ReportInput = components["schemas"]["ReportInput"];

export type Report = components["schemas"]["Report"];

export type ModerationAction = components["schemas"]["ModerationAction"];

export type ReportTarget = { kind: "review"; logId: number } | { kind: "profile"; username: string };

const userPath = (username: string) => `/v1/users/${encodeURIComponent(username)}`;

export function sendReport(target: ReportTarget, input: ReportInput): Promise<void> {
  const path = target.kind === "review" ? `/v1/logs/${target.logId}` : userPath(target.username);
  return api(`${path}/report`, { method: "POST", body: JSON.stringify(input) });
}

export function setBlock(username: string, blocked: boolean): Promise<void> {
  return api(`${userPath(username)}/block`, { method: blocked ? "PUT" : "DELETE" });
}

export async function getBlockedUsers(): Promise<PublicUser[]> {
  return (await api<components["schemas"]["BlockedUsers"]>("/v1/me/blocks")).items;
}

export async function listReports(): Promise<Report[] | null> {
  return (await orNull(api<components["schemas"]["ReportList"]>("/v1/admin/reports")))?.items ?? null;
}

export function resolveReport(id: number, actions: ModerationAction[]): Promise<void> {
  return api(`/v1/admin/reports/${id}/resolve`, { method: "POST", body: JSON.stringify({ actions }) });
}
