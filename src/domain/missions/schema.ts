import { z } from "zod";

// A hostname is plain fictional configuration data. Validation performs no lookup.
export const hostnameSchema = z.string().max(253).regex(
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))*$/,
  "Enter a valid lowercase hostname.",
);

export const scenarioSchema = z.object({
  id: z.string().regex(/^MISSION-\d{3}$/),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  title: z.string().min(1),
  ticket: z.string().min(1),
  service: z.string().min(1),
  deployment: z.literal("succeeded"),
  initialHostname: hostnameSchema,
  expectedHostname: hostnameSchema,
  logs: z.array(z.string().min(1)).min(1),
  inventory: z.array(z.object({
    service: z.string().min(1),
    role: z.enum(["application", "database"]),
    hostname: hostnameSchema.optional(),
  }).strict()).min(1),
}).strict().refine((scenario) => scenario.initialHostname !== scenario.expectedHostname, {
  message: "Initial and expected hostnames must differ.",
  path: ["initialHostname"],
}).refine((scenario) => scenario.inventory.some(
  (item) => item.role === "database" && item.hostname === scenario.expectedHostname,
), {
  message: "Inventory must identify the expected database hostname.",
  path: ["inventory"],
});

export const reportSchema = z.object({
  symptoms: z.string().trim().min(1).max(2000),
  cause: z.string().trim().min(1).max(2000),
  fix: z.string().trim().min(1).max(2000),
  verification: z.string().trim().min(1).max(2000),
}).strict();

export type Scenario = z.infer<typeof scenarioSchema>;
export type IncidentReport = z.infer<typeof reportSchema>;

export const actionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("apply-config"), hostname: hostnameSchema }).strict(),
  z.object({ type: z.literal("check-health") }).strict(),
  z.object({ type: z.literal("submit-report"), report: reportSchema }).strict(),
]);

export type MissionAction = z.infer<typeof actionSchema>;
