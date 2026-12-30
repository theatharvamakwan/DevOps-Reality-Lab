import { describe, expect, it } from "vitest";
import {
  createLocalAttempt, readLocalView, updateLocalAttempt,
} from "../../src/server/missions/local-attempts";

describe("local workspace attempts", () => {
  it("isolates attempts and rejects stale changes", () => {
    const first = createLocalAttempt();
    const second = createLocalAttempt();
    expect(first.id).not.toBe(second.id);
    expect(readLocalView(first.id, "status")).toContain("HTTP 503");
    expect(updateLocalAttempt(first.id, { type: "check-health" }, first.revision).ok).toBe(true);
    expect(updateLocalAttempt(first.id, { type: "check-health" }, first.revision).ok).toBe(false);
    expect(readLocalView(second.id, "status")).toContain("HTTP 503");
  });

  it("completes a local attempt using the same actions as the workspace", () => {
    const attempt = createLocalAttempt();
    const configured = updateLocalAttempt(attempt.id, {
      type: "apply-config", hostname: "shopping-db.internal",
    }, attempt.revision);
    if (!configured.ok) throw new Error(configured.message);
    const checked = updateLocalAttempt(attempt.id, { type: "check-health" }, configured.attempt.revision);
    if (!checked.ok) throw new Error(checked.message);
    const submitted = updateLocalAttempt(attempt.id, {
      type: "submit-report",
      report: { symptoms: "503", cause: "Hostname mismatch", fix: "Updated hostname", verification: "200" },
    }, checked.attempt.revision);
    expect(submitted).toMatchObject({ ok: true, attempt: { completed: true } });
  });
});
