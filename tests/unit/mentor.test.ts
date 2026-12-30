import { describe, expect, it } from "vitest";
import { initializeMission, transition, type MissionState } from "../../src/domain/missions/engine";
import { getScenario } from "../../src/server/missions/catalog";
import { getMentorContent } from "../../src/server/missions/mentor-catalog";
import { getMentorHint, mentorStage, parseMentorContent } from "../../src/server/missions/mentor";
import { createLocalAttempt, readLocalHint } from "../../src/server/missions/local-attempts";

const scenario = getScenario("MISSION-001", "1.0.0")!;
const content = getMentorContent(scenario.id, scenario.version)!;

function apply(state: MissionState, action: unknown) {
  const result = transition(scenario, state, action, state.revision);
  if (!result.ok) throw new Error(result.message);
  return result.state;
}

describe("contextual mentor", () => {
  it("selects guidance for each mission stage without changing state", async () => {
    const initial = initializeMission(scenario);
    expect(mentorStage(scenario, initial)).toBe("investigate");
    const incorrect = apply(initial, { type: "apply-config", hostname: "other.internal" });
    expect(mentorStage(scenario, incorrect)).toBe("revise");
    const correct = apply(incorrect, { type: "apply-config", hostname: scenario.expectedHostname });
    expect(mentorStage(scenario, correct)).toBe("verify");
    const checked = apply(correct, { type: "check-health" });
    expect(mentorStage(scenario, checked)).toBe("report");
    const completed = apply(checked, {
      type: "submit-report",
      report: { symptoms: "503", cause: "Hostname mismatch", fix: "Updated setting", verification: "200" },
    });
    expect(mentorStage(scenario, completed)).toBe("complete");
    expect(await getMentorHint(scenario, initial, content)).toEqual({
      hint: content.hints.investigate, source: "guided",
    });
    expect(initial.revision).toBe(0);
  });

  it("validates content and rejects mismatched versions", async () => {
    expect(() => parseMentorContent({ ...content, hints: {} })).toThrow();
    expect(() => getMentorHint(scenario, initializeMission(scenario), {
      ...content, scenarioVersion: "2.0.0",
    })).toThrow("does not match");
  });

  it("returns a guided hint for a local attempt", async () => {
    const attempt = createLocalAttempt();
    expect(await readLocalHint(attempt.id)).toMatchObject({ source: "guided", hint: content.hints.investigate });
  });
});
