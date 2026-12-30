import { describe, expect, it } from "vitest";
import {
  emptySnapshot, mergeSnapshots, readLearningSnapshot, snapshotProgress, updateSnapshot,
} from "../../src/domain/learning/snapshot";

describe("versioned learning snapshots", () => {
  it("reads existing browser bookmarks without losing progress", () => {
    const snapshot = readLearningSnapshot(JSON.stringify({
      "simulation:traffic-spike": { step: 2, complete: false },
      "mission:mission-006": { step: 0, complete: true },
    }));
    expect(snapshot.entries["simulation:traffic-spike"].revision).toBe(1);
    expect(snapshotProgress(snapshot)["mission:mission-006"].complete).toBe(true);
    expect(readLearningSnapshot(JSON.stringify(snapshot))).toEqual(snapshot);
  });

  it("rejects malformed or unsupported snapshots", () => {
    expect(readLearningSnapshot('{"version":2,"entries":{}}')).toEqual(emptySnapshot());
    expect(readLearningSnapshot('{"version":1,"entries":{"bad":{"step":-1}}}')).toEqual(emptySnapshot());
    expect(readLearningSnapshot("invalid")).toEqual(emptySnapshot());
  });

  it("increments revisions only when progress changes", () => {
    const first = updateSnapshot(emptySnapshot(), "simulation:traffic-spike", { step: 1 });
    const same = updateSnapshot(first, "simulation:traffic-spike", { step: 1 });
    const done = updateSnapshot(same, "simulation:traffic-spike", { complete: true });
    expect(same).toBe(first);
    expect(done.entries["simulation:traffic-spike"]).toEqual({ step: 1, complete: true, revision: 2 });
  });

  it("merges independent bookmarks and retains completion on conflicts", () => {
    const left = updateSnapshot(emptySnapshot(), "simulation:traffic-spike", { step: 4, complete: true });
    const right = updateSnapshot(
      updateSnapshot(emptySnapshot(), "simulation:traffic-spike", { step: 2 }),
      "mission:mission-006", { complete: true },
    );
    const merged = mergeSnapshots(left, right);
    expect(merged.entries["simulation:traffic-spike"]).toEqual({ step: 4, complete: true, revision: 1 });
    expect(merged.entries["mission:mission-006"].complete).toBe(true);
    expect(mergeSnapshots(right, left)).toEqual(merged);
    expect(mergeSnapshots(merged, merged)).toEqual(merged);
  });
});
