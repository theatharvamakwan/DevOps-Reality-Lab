import { randomUUID } from "node:crypto";
import { initializeMission, transition, type MissionState } from "../../domain/missions/engine";
import { readArtifact } from "../../domain/missions/artifacts";
import { getScenario } from "./catalog";
import { getMentorContent } from "./mentor-catalog";
import { getMentorHint } from "./mentor";
import { missionSnapshot } from "./mission-snapshot";

type Attempt = { state: MissionState; touchedAt: number };
const globalStore = globalThis as typeof globalThis & { realityLabAttempts?: Map<string, Attempt> };
const attempts = globalStore.realityLabAttempts ??= new Map<string, Attempt>();
const lifetime = 2 * 60 * 60 * 1000;

function findAttempt(id: string): Attempt | undefined {
  const attempt = attempts.get(id);
  if (attempt && Date.now() - attempt.touchedAt > lifetime) {
    attempts.delete(id);
    return undefined;
  }
  return attempt;
}

export function createLocalAttempt() {
  const scenario = getScenario("MISSION-001", "1.0.0");
  if (!scenario) throw new Error("Scenario unavailable.");
  for (const [id, attempt] of attempts) {
    if (Date.now() - attempt.touchedAt > lifetime) attempts.delete(id);
  }
  if (attempts.size >= 500) throw new Error("Local workspace capacity reached. Try again later.");
  const id = randomUUID();
  const state = initializeMission(scenario);
  attempts.set(id, { state, touchedAt: Date.now() });
  return missionSnapshot(id, state);
}

export function readLocalView(id: string, view: string) {
  const attempt = findAttempt(id);
  if (!attempt) return null;
  const scenario = getScenario(attempt.state.missionId, attempt.state.scenarioVersion);
  if (!scenario) return null;
  attempt.touchedAt = Date.now();
  return readArtifact(scenario, attempt.state, view);
}

export async function readLocalHint(id: string) {
  const attempt = findAttempt(id);
  if (!attempt) return null;
  const scenario = getScenario(attempt.state.missionId, attempt.state.scenarioVersion);
  const content = getMentorContent(attempt.state.missionId, attempt.state.scenarioVersion);
  if (!scenario || !content) return null;
  attempt.touchedAt = Date.now();
  return getMentorHint(scenario, attempt.state, content);
}

export function updateLocalAttempt(id: string, action: unknown, revision: number) {
  const attempt = findAttempt(id);
  if (!attempt) return { ok: false as const, message: "This local attempt has expired. Start a new attempt." };
  const scenario = getScenario(attempt.state.missionId, attempt.state.scenarioVersion);
  if (!scenario) return { ok: false as const, message: "Scenario unavailable." };
  const result = transition(scenario, attempt.state, action, revision);
  if (!result.ok) return { ok: false as const, message: result.message };
  attempt.state = result.state;
  attempt.touchedAt = Date.now();
  return { ok: true as const, attempt: missionSnapshot(id, result.state) };
}

export type LocalSnapshot = ReturnType<typeof createLocalAttempt>;
