import type { Metadata } from "next";
import { MissionLibrary } from "../../features/practice/mission-library";
import { listPracticeMissions } from "../../server/missions/practice-catalog";

export const metadata: Metadata = { title: "Mission library", description: "Explore hands-on DevOps missions with guided evidence and worked solutions." };

export default function MissionsPage() {
  return <MissionLibrary missions={listPracticeMissions()} />;
}
