import { describe, expect, it } from "vitest";
import { compactDemoHistory } from "../../src/domain/missions/demo-history";
import { replayDemo } from "../../src/server/missions/demo";

describe("stateless mission demo", () => {
  it("replays configuration, verification and report", () => {
    const result = replayDemo([
      { type: "apply-config", hostname: "shopping-db.internal" },
      { type: "check-health" },
      { type: "submit-report", report: { symptoms: "503", cause: "Old host", fix: "Updated host", verification: "200" } },
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.report?.symptoms).toBe("503");
  });

  it("rejects a report before verification and clears stale checks after edits", () => {
    expect(replayDemo([{ type: "submit-report", report: {
      symptoms: "503", cause: "Host", fix: "Updated", verification: "200",
    } }]).ok).toBe(false);
    const history = compactDemoHistory([{ type: "check-health" }], { type: "apply-config", hostname: "new.internal" });
    expect(history).toEqual([{ type: "apply-config", hostname: "new.internal" }]);
  });
});
