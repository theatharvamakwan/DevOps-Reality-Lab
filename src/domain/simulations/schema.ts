import { z } from "zod";

const identifier = z.string().regex(/^[a-z][a-z0-9-]*$/);
const tone = z.enum(["healthy", "busy", "warning", "offline", "idle"]);
const snapshotSchema = z.object({
  metrics: z.array(z.object({
    label: z.string().min(1), value: z.number().nonnegative(),
    max: z.number().positive(), unit: z.string(), tone,
  }).strict().refine((metric) => metric.value <= metric.max)).min(1),
  components: z.array(z.object({ id: identifier, detail: z.string().min(1), tone }).strict()).min(1),
  flowing: z.array(z.number().int().nonnegative()),
  why: z.string().min(1),
}).strict();
export const simulationSchema = z.object({
  slug: identifier,
  title: z.string().min(1),
  concept: z.string().min(1),
  summary: z.string().min(1),
  nodes: z.array(z.object({
    id: identifier, label: z.string().min(1),
    x: z.number().min(60).max(660), y: z.number().min(24).max(256),
  }).strict()).min(2),
  edges: z.array(z.object({ source: identifier, target: identifier }).strict()).min(1),
  steps: z.array(z.object({
    title: z.string().min(1), description: z.string().min(1),
    active: z.array(identifier).min(1), metric: z.string().min(1),
    example: z.string().min(1).optional(),
    snapshot: snapshotSchema,
    traffic: z.object({
      demand: z.number().int().nonnegative(), ready: z.number().int().min(1).max(10),
      starting: z.number().int().min(0).max(10), desired: z.number().int().min(1).max(10),
    }).strict().refine((state) => state.ready + state.starting <= 10).optional(),
    checkpoint: z.object({
      prompt: z.string().min(1),
      choices: z.array(z.object({ label: z.string().min(1), feedback: z.string().min(1), correct: z.boolean() }).strict()).min(2),
    }).strict().refine((item) => item.choices.filter((choice) => choice.correct).length === 1).optional(),
  }).strict()).min(2),
  takeaway: z.string().min(1),
}).strict().refine((simulation) => {
  const ids = new Set(simulation.nodes.map((node) => node.id));
  return ids.size === simulation.nodes.length &&
    simulation.edges.every((edge) => ids.has(edge.source) && ids.has(edge.target) && edge.source !== edge.target) &&
    simulation.steps.every((step) => step.active.every((id) => ids.has(id)) &&
      step.snapshot.components.every((component) => ids.has(component.id)) &&
      step.snapshot.flowing.every((edge) => edge < simulation.edges.length));
}, { message: "Diagram nodes must be unique and every active node must exist." });

export type Simulation = z.infer<typeof simulationSchema>;
