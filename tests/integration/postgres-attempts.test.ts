import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { initializeMission, transition } from "../../src/domain/missions/engine";
import { getScenario } from "../../src/server/missions/catalog";
import { PostgresAttempts, type SqlExecutor } from "../../src/server/missions/postgres-attempts";

const scenario = getScenario("MISSION-001", "1.0.0")!;
let database: PGlite;
let repository: PostgresAttempts;

beforeAll(async () => {
  database = await PGlite.create();
  const migration = await readFile("database/migrations/001_mission_attempts.sql", "utf8");
  await database.exec(migration);
  const query: SqlExecutor = async (text, values) => {
    const result = await database.query<Record<string, unknown>>(text, values);
    return { rows: result.rows, rowCount: result.rows.length };
  };
  repository = new PostgresAttempts(query);
}, 30000);

afterAll(async () => { if (database) await database.close(); });

describe("PostgreSQL attempt persistence", () => {
  it("persists, resumes and completes an attempt with revision checks", async () => {
    const attempt = await repository.create(
      "11111111-1111-4111-8111-111111111111", initializeMission(scenario),
    );
    expect((await repository.find(attempt.id))?.state).toEqual(attempt.state);

    const configured = transition(scenario, attempt.state, {
      type: "apply-config", hostname: scenario.expectedHostname,
    }, 0);
    if (!configured.ok) throw new Error(configured.message);
    const saved = await repository.save(attempt.id, 0, configured.state);
    expect(saved?.state.revision).toBe(1);
    expect(await repository.save(attempt.id, 0, configured.state)).toBeNull();

    const checked = transition(scenario, configured.state, { type: "check-health" }, 1);
    if (!checked.ok) throw new Error(checked.message);
    expect((await repository.save(attempt.id, 1, checked.state))?.state.revision).toBe(2);
    const completed = transition(scenario, checked.state, {
      type: "submit-report",
      report: { symptoms: "HTTP 503", cause: "Incorrect hostname", fix: "Updated hostname", verification: "HTTP 200" },
    }, 2);
    if (!completed.ok) throw new Error(completed.message);
    expect((await repository.save(attempt.id, 2, completed.state))?.state.report).toEqual(completed.state.report);
    const result = await database.query<{ status: string; completed_at: Date | null }>(
      "SELECT status, completed_at FROM mission_attempts WHERE id = $1", [attempt.id],
    );
    expect(result.rows[0].status).toBe("completed");
    expect(result.rows[0].completed_at).not.toBeNull();
  });
});
