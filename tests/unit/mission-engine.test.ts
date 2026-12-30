import { describe, expect, it } from "vitest";
import { readArtifact } from "../../src/domain/missions/artifacts";
import {
  evaluateMission, initializeMission, transition, type MissionState,
} from "../../src/domain/missions/engine";
import { reportSchema, scenarioSchema } from "../../src/domain/missions/schema";
import { getScenario } from "../../src/server/missions/catalog";
import rawScenario from "../../content/missions/mission-001/scenario.json";

const scenario = scenarioSchema.parse(rawScenario);
const report = {
  symptoms: "Shopping API returned 503.",
  cause: "The configured database hostname differed from inventory.",
  fix: "Corrected the hostname.",
  verification: "Health check returned 200.",
};

function apply(state: MissionState, action: unknown): MissionState {
  const result = transition(scenario, state, action, state.revision);
  if (!result.ok) throw new Error(result.message);
  return result.state;
}

describe("scenario contract", () => {
  it("loads the versioned mission", () => {
    expect(getScenario("MISSION-001", "1.0.0")?.title).toBe("The Deployment That Broke Production");
    expect(getScenario("MISSION-001", "2.0.0")).toBeUndefined();
  });

  it("rejects invalid content and inconsistent evidence", () => {
    expect(scenarioSchema.safeParse({ ...rawScenario, initialHostname: "bad host" }).success).toBe(false);
    expect(scenarioSchema.safeParse({ ...rawScenario, initialHostname: scenario.expectedHostname }).success).toBe(false);
    expect(scenarioSchema.safeParse({ ...rawScenario, inventory: [] }).success).toBe(false);
    expect(scenarioSchema.safeParse({
      ...rawScenario, inventory: [{ service: "Other DB", role: "database", hostname: "other.internal" }],
    }).success).toBe(false);
  });
});

describe("mission simulation", () => {
  it("starts unhealthy despite a successful deployment and exposes fictional evidence", () => {
    const state = initializeMission(scenario);
    expect(readArtifact(scenario, state, "status")).toContain("HTTP 503");
    expect(readArtifact(scenario, state, "status")).toContain("succeeded");
    expect(readArtifact(scenario, state, "inventory")).toContain(scenario.expectedHostname);
    expect(readArtifact(scenario, state, "logs")).toContain("503");
    expect(readArtifact(scenario, state, "config")).toContain(scenario.initialHostname);
    expect(readArtifact(scenario, state, "unknown")).toContain("Unknown view");
    expect(readArtifact(scenario, state, " HELP ")).toContain("Available views");
  });

  it("does not complete on an incorrect hostname or a failed check", () => {
    const state = apply(initializeMission(scenario), { type: "apply-config", hostname: "other.internal" });
    const checked = apply(state, { type: "check-health" });
    expect(checked.verification?.healthy).toBe(false);
    expect(transition(scenario, checked, { type: "submit-report", report }, checked.revision))
      .toMatchObject({ ok: false, error: "verification-required" });
    expect(evaluateMission(scenario, checked).completed).toBe(false);
  });

  it("requires a fresh check after applying a correction", () => {
    const corrected = apply(initializeMission(scenario), { type: "apply-config", hostname: scenario.expectedHostname });
    expect(readArtifact(scenario, corrected, "status")).toContain("HTTP 200");
    expect(transition(scenario, corrected, { type: "submit-report", report }, corrected.revision))
      .toMatchObject({ ok: false, error: "verification-required" });
    const checked = apply(corrected, { type: "check-health" });
    const changed = apply(checked, { type: "apply-config", hostname: scenario.expectedHostname });
    expect(changed.verification).toBeNull();
    expect(evaluateMission(scenario, changed).verified).toBe(false);
    expect(transition(scenario, changed, { type: "submit-report", report }, changed.revision))
      .toMatchObject({ ok: false, error: "verification-required" });
  });

  it("completes with a current successful check and a valid report", () => {
    const initial = initializeMission(scenario);
    const corrected = apply(initial, { type: "apply-config", hostname: scenario.expectedHostname });
    const checked = apply(corrected, { type: "check-health" });
    const completed = apply(checked, { type: "submit-report", report });
    expect(initial.hostname).toBe(scenario.initialHostname);
    expect(evaluateMission(scenario, completed)).toEqual({
      configurationCorrect: true, verified: true, reportSubmitted: true, completed: true,
    });
    expect(transition(scenario, completed, { type: "check-health" }, completed.revision))
      .toMatchObject({ ok: false, error: "already-completed" });
  });

  it("rejects invalid input, blank reports, stale revisions and mismatched versions", () => {
    const state = initializeMission(scenario);
    expect(transition(scenario, state, { type: "apply-config", hostname: "bad host" }, 0))
      .toMatchObject({ ok: false, error: "invalid-action" });
    expect(reportSchema.safeParse({ ...report, cause: "   " }).success).toBe(false);
    expect(transition(scenario, state, { type: "check-health" }, 10))
      .toMatchObject({ ok: false, error: "stale-revision" });
    expect(transition(scenario, { ...state, scenarioVersion: "2.0.0" }, { type: "check-health" }, 0))
      .toMatchObject({ ok: false, error: "invalid-action" });
  });

  it("produces the same result for the same inputs", () => {
    const state = initializeMission(scenario);
    const action = { type: "check-health" };
    expect(transition(scenario, state, action, 0)).toEqual(transition(scenario, state, action, 0));
    expect(state.verification).toBeNull();
  });
});
