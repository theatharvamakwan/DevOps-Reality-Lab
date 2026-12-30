import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { z } from "zod";
import type { MissionState } from "../../domain/missions/engine";
import { decodeMissionState, encodeMissionState } from "./state-codec";

type QueryResult = { rows: Record<string, unknown>[]; rowCount: number | null };
export type SqlExecutor = (text: string, values: unknown[]) => Promise<QueryResult>;

export function postgresExecutor(pool: Pool): SqlExecutor {
  return async (text, values) => {
    const result = await pool.query(text, values);
    return { rows: result.rows, rowCount: result.rowCount };
  };
}

const rowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  mission_id: z.string(),
  scenario_version: z.string(),
  revision: z.number().int().nonnegative(),
  status: z.enum(["active", "completed"]),
  state_json: z.unknown(),
});

function decodeRow(value: unknown) {
  const row = rowSchema.parse(value);
  const state = decodeMissionState(row.state_json);
  if (state.missionId !== row.mission_id || state.scenarioVersion !== row.scenario_version ||
      state.revision !== row.revision || (state.report ? "completed" : "active") !== row.status) {
    throw new Error("Stored attempt metadata does not match its state.");
  }
  return { id: row.id, userId: row.user_id, state };
}

// Internal storage adapter. No HTTP route or account integration uses it yet.
export class PostgresAttempts {
  constructor(private readonly query: SqlExecutor) {}

  async create(userId: string, state: MissionState) {
    z.string().uuid().parse(userId);
    if (state.revision !== 0 || state.report) throw new Error("New attempts must start at revision zero.");
    const encoded = encodeMissionState(state);
    const result = await this.query(
      `INSERT INTO mission_attempts
        (id, user_id, mission_id, scenario_version, revision, status, state_json)
       VALUES ($1, $2, $3, $4, $5, 'active', $6::jsonb)
       RETURNING *`,
      [randomUUID(), userId, state.missionId, state.scenarioVersion, 0, JSON.stringify(encoded)],
    );
    if (!result.rows[0]) throw new Error("Attempt was not created.");
    return decodeRow(result.rows[0]);
  }

  async find(id: string) {
    z.string().uuid().parse(id);
    const result = await this.query("SELECT * FROM mission_attempts WHERE id = $1", [id]);
    return result.rows[0] ? decodeRow(result.rows[0]) : null;
  }

  async save(id: string, expectedRevision: number, state: MissionState) {
    z.string().uuid().parse(id);
    z.number().int().nonnegative().parse(expectedRevision);
    if (state.revision !== expectedRevision + 1) throw new Error("Expected the next attempt revision.");
    const encoded = encodeMissionState(state);
    const status = state.report ? "completed" : "active";
    const result = await this.query(
      `UPDATE mission_attempts
       SET revision = $3, status = $4, state_json = $5::jsonb, updated_at = now(),
           completed_at = CASE WHEN $4 = 'completed' THEN now() ELSE NULL END
       WHERE id = $1 AND revision = $2 AND status = 'active'
         AND mission_id = $6 AND scenario_version = $7
       RETURNING *`,
      [id, expectedRevision, state.revision, status, JSON.stringify(encoded), state.missionId, state.scenarioVersion],
    );
    return result.rows[0] ? decodeRow(result.rows[0]) : null;
  }
}
