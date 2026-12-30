import { z } from "zod";
import { parseProgress, type ItemProgress, type LearningItem, type LearningProgress } from "./progress";

const itemKey = z.string().max(100).regex(/^(simulation:[a-z][a-z0-9-]*|mission:mission-\d{3})$/);
const entry = z.object({
  step: z.number().int().min(0).max(100),
  complete: z.boolean(),
  revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
}).strict();
const snapshotSchema = z.object({
  version: z.literal(1),
  entries: z.record(itemKey, entry),
}).strict().refine((value) => Object.keys(value.entries).length <= 200);

export type LearningSnapshot = z.infer<typeof snapshotSchema>;

export function emptySnapshot(): LearningSnapshot {
  return { version: 1, entries: {} };
}

export function readLearningSnapshot(raw: string | null): LearningSnapshot {
  if (!raw) return emptySnapshot();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && "version" in parsed) {
      const result = snapshotSchema.safeParse(parsed);
      return result.success ? result.data : emptySnapshot();
    }
    const legacy = parseProgress(raw);
    return {
      version: 1,
      entries: Object.fromEntries(Object.entries(legacy).map(([key, value]) => [key, { ...value, revision: 1 }])),
    };
  } catch { return emptySnapshot(); }
}

export function snapshotProgress(snapshot: LearningSnapshot): LearningProgress {
  return Object.fromEntries(Object.entries(snapshot.entries).map(([key, { step, complete }]) => [key, { step, complete }]));
}

export function updateSnapshot(snapshot: LearningSnapshot, key: LearningItem, update: Partial<ItemProgress>): LearningSnapshot {
  const previous = snapshot.entries[key];
  const next = entry.parse({
    step: update.step ?? previous?.step ?? 0,
    complete: !!previous?.complete || !!update.complete,
    revision: Math.min(Number.MAX_SAFE_INTEGER, (previous?.revision ?? 0) + 1),
  });
  itemKey.parse(key);
  if (previous && previous.step === next.step && previous.complete === next.complete) return snapshot;
  return { version: 1, entries: { ...snapshot.entries, [key]: next } };
}

// Concurrent edits use the higher revision. Equal revisions prefer the furthest
// step, while completion remains true if either copy recorded completion.
export function mergeSnapshots(left: LearningSnapshot, right: LearningSnapshot): LearningSnapshot {
  const entries = { ...left.entries };
  for (const [key, incoming] of Object.entries(right.entries)) {
    const current = entries[key];
    if (!current) { entries[key] = incoming; continue; }
    const selected = incoming.revision > current.revision ||
      (incoming.revision === current.revision && incoming.step > current.step) ? incoming : current;
    entries[key] = { ...selected, complete: current.complete || incoming.complete };
  }
  return { version: 1, entries };
}
