import type { ItemProgress } from "../learning/progress";

export function restorePracticeStage(bookmark: ItemProgress | undefined, stageCount: number): number {
  if (!bookmark) return 0;
  if (bookmark.complete) return stageCount;
  return Math.max(0, Math.min(Math.floor(bookmark.step), stageCount));
}
