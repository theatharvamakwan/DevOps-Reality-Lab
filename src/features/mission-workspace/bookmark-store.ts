import { readMissionBookmark, type MissionBookmark } from "../../domain/missions/bookmark";
import type { MissionSnapshot as LocalSnapshot } from "../../server/missions/mission-snapshot";

const key = "devops-reality-lab.mission-001.v1";

export function loadMissionBookmark(): MissionBookmark | null {
  try { return readMissionBookmark(window.localStorage.getItem(key)); }
  catch { return null; }
}

export function saveMissionBookmark(attempt: LocalSnapshot): boolean {
  try {
    const bookmark: MissionBookmark = {
      version: 1,
      hostname: attempt.configured ? attempt.hostname : null,
      checked: attempt.verification !== null,
      report: attempt.report,
    };
    window.localStorage.setItem(key, JSON.stringify(bookmark));
    return true;
  } catch { return false; }
}
