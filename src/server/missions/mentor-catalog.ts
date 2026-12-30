import mission001Hints from "../../../content/missions/mission-001/mentor.json";
import { parseMentorContent } from "./mentor";

const content = [parseMentorContent(mission001Hints)];

export function getMentorContent(missionId: string, version: string) {
  return content.find((item) => item.missionId === missionId && item.scenarioVersion === version);
}
