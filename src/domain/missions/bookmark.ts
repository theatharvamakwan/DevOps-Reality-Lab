import { z } from "zod";
import { hostnameSchema, reportSchema, type MissionAction } from "./schema";

const bookmarkSchema = z.object({
  version: z.literal(1),
  hostname: hostnameSchema.nullable(),
  checked: z.boolean(),
  report: reportSchema.nullable(),
}).strict().refine((value) => !value.report || (value.hostname !== null && value.checked));

export type MissionBookmark = z.infer<typeof bookmarkSchema>;

export function readMissionBookmark(raw: string | null): MissionBookmark | null {
  if (!raw) return null;
  try {
    const result = bookmarkSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch { return null; }
}

export function bookmarkActions(bookmark: MissionBookmark): MissionAction[] {
  const actions: MissionAction[] = [];
  if (bookmark.hostname) actions.push({ type: "apply-config", hostname: bookmark.hostname });
  if (bookmark.checked) actions.push({ type: "check-health" });
  if (bookmark.report) actions.push({ type: "submit-report", report: bookmark.report });
  return actions;
}
