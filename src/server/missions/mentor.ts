import { z } from "zod";
import type { MissionState } from "../../domain/missions/engine";
import { hasCurrentSuccessfulVerification, isHealthy } from "../../domain/missions/engine";
import type { Scenario } from "../../domain/missions/schema";

export type MentorStage = "investigate" | "revise" | "verify" | "report" | "complete";

const hintContentSchema = z.object({
  missionId: z.string(),
  scenarioVersion: z.string(),
  hints: z.object({
    investigate: z.string().min(1).max(1000),
    revise: z.string().min(1).max(1000),
    verify: z.string().min(1).max(1000),
    report: z.string().min(1).max(1000),
    complete: z.string().min(1).max(1000),
  }).strict(),
}).strict();

export type MentorHintContent = z.infer<typeof hintContentSchema>;
export function parseMentorContent(value: unknown): MentorHintContent {
  return hintContentSchema.parse(value);
}

export function mentorStage(scenario: Scenario, state: MissionState): MentorStage {
  if (state.missionId !== scenario.id || state.scenarioVersion !== scenario.version) {
    throw new Error("Scenario does not match this attempt.");
  }
  if (state.report) return "complete";
  if (isHealthy(scenario, state)) {
    return hasCurrentSuccessfulVerification(state) ? "report" : "verify";
  }
  return state.configRevision > 0 ? "revise" : "investigate";
}

export function getMentorHint(
  scenario: Scenario,
  state: MissionState,
  content: MentorHintContent,
): { hint: string; source: "guided" } {
  if (content.missionId !== scenario.id || content.scenarioVersion !== scenario.version) {
    throw new Error("Mentor content does not match the scenario.");
  }
  const stage = mentorStage(scenario, state);
  return { hint: content.hints[stage], source: "guided" };
}
