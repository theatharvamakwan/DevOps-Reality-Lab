export type LearningItem = `simulation:${string}` | `mission:mission-${string}`;
export type ItemProgress = { step: number; complete: boolean };
export type LearningProgress = Record<string, ItemProgress>;

export function parseProgress(raw: string | null): LearningProgress {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    const result: LearningProgress = {};
    for (const [key, value] of Object.entries(data)) {
      if (!/^(simulation:[a-z][a-z0-9-]*|mission:mission-\d{3})$/.test(key) ||
          !value || typeof value !== "object" || Array.isArray(value)) continue;
      const item = value as Partial<ItemProgress>;
      if (Number.isInteger(item.step) && typeof item.step === "number" && item.step >= 0 &&
          item.step <= 100 && typeof item.complete === "boolean") {
        result[key] = { step: item.step, complete: item.complete };
      }
    }
    return result;
  } catch { return {}; }
}

export function updateProgress(items: LearningProgress, key: LearningItem, update: Partial<ItemProgress>) {
  const previous = items[key] ?? { step: 0, complete: false };
  return { ...items, [key]: { ...previous, ...update, complete: previous.complete || !!update.complete } };
}
