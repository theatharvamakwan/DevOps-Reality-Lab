import { describe, expect, it, vi } from "vitest";
import { initializeMission, transition } from "../../src/domain/missions/engine";
import { getScenario } from "../../src/server/missions/catalog";
import { PostgresAttempts, type SqlExecutor } from "../../src/server/missions/postgres-attempts";
import { decodeMissionState, encodeMissionState } from "../../src/server/missions/state-codec";

const scenario = getScenario("MISSION-001", "1.0.0")!;
const userId = "11111111-1111-4111-8111-111111111111";
const attemptId = "22222222-2222-4222-8222-222222222222";

function rowFor(state = initializeMission(scenario)) {
  return {
    id: attemptId, user_id: userId, mission_id: state.missionId,
    scenario_version: state.scenarioVersion, revision: state.revision,
    status: state.report ? "completed" : "active", state_json: encodeMissionState(state),
  };
}

describe("mission state serialization", () => {
  it("round trips state through JSON", () => {
    const state = initializeMission(scenario);
    expect(decodeMissionState(JSON.parse(JSON.stringify(encodeMissionState(state))))).toEqual(state);
  });

  it("rejects unknown versions and inconsistent revisions", () => {
    const state = initializeMission(scenario);
    expect(() => decodeMissionState({ schemaVersion: 2, state })).toThrow();
    expect(() => encodeMissionState({ ...state, configRevision: 1 })).toThrow();
    expect(() => encodeMissionState({ ...state, verification: { configRevision: 1, healthy: true } })).toThrow();
  });
});

describe("PostgreSQL attempt adapter", () => {
  it("creates and reads a validated attempt", async () => {
    const query = vi.fn<SqlExecutor>().mockResolvedValue({ rows: [rowFor()], rowCount: 1 });
    const repository = new PostgresAttempts(query);
    const created = await repository.create(userId, initializeMission(scenario));
    expect(created.state.missionId).toBe(scenario.id);
    expect((await repository.find(attemptId))?.userId).toBe(userId);
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("returns no result for a stale update", async () => {
    const state = initializeMission(scenario);
    const result = transition(scenario, state, { type: "check-health" }, 0);
    if (!result.ok) throw new Error(result.message);
    const query = vi.fn<SqlExecutor>().mockResolvedValue({ rows: [], rowCount: 0 });
    const repository = new PostgresAttempts(query);
    expect(await repository.save(attemptId, 0, result.state)).toBeNull();
    expect(query.mock.calls[0][0]).toContain("revision = $2");
    expect(query.mock.calls[0][1].slice(0, 3)).toEqual([attemptId, 0, 1]);
  });

  it("rejects inconsistent stored metadata", async () => {
    const query = vi.fn<SqlExecutor>().mockResolvedValue({
      rows: [{ ...rowFor(), revision: 99 }], rowCount: 1,
    });
    await expect(new PostgresAttempts(query).find(attemptId)).rejects.toThrow("metadata");
  });
});
