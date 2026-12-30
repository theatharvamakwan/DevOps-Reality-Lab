import { z } from "zod";
import type { MissionState } from "../../domain/missions/engine";
import { hostnameSchema, reportSchema } from "../../domain/missions/schema";

const revisionSchema = z.number().int().nonnegative();
const stateSchema = z.object({
  missionId: z.string().regex(/^MISSION-\d{3}$/),
  scenarioVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  revision: revisionSchema,
  configRevision: revisionSchema,
  hostname: hostnameSchema,
  verification: z.object({ configRevision: revisionSchema, healthy: z.boolean() }).strict().nullable(),
  report: reportSchema.nullable(),
}).strict().refine((state) => state.configRevision <= state.revision, {
  message: "Configuration revision exceeds attempt revision.",
}).refine((state) => !state.verification || state.verification.configRevision === state.configRevision, {
  message: "Verification must match the current configuration revision.",
}).refine((state) => !state.report || state.verification?.healthy === true, {
  message: "A completed attempt requires successful verification.",
});

const envelopeSchema = z.object({ schemaVersion: z.literal(1), state: stateSchema }).strict();

export function encodeMissionState(state: MissionState) {
  return envelopeSchema.parse({ schemaVersion: 1, state });
}

export function decodeMissionState(value: unknown): MissionState {
  return envelopeSchema.parse(value).state;
}
