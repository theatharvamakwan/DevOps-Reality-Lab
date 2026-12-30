import type { Metadata } from "next";
import { MissionWorkspace } from "../../../features/mission-workspace/workspace";

export const metadata: Metadata = { title: "The Deployment That Broke Production" };

export default function Mission001Page() {
  return <MissionWorkspace />;
}
