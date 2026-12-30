import { describe, expect, it } from "vitest";
import { bookmarkActions, readMissionBookmark } from "../../src/domain/missions/bookmark";

describe("mission bookmarks", () => {
  it("restores actions in dependency order", () => {
    const bookmark = readMissionBookmark(JSON.stringify({
      version: 1, hostname: "shopping-db.internal", checked: true,
      report: { symptoms: "503", cause: "Hostname", fix: "Updated", verification: "200" },
    }))!;
    expect(bookmarkActions(bookmark).map((action) => action.type)).toEqual(["apply-config", "check-health", "submit-report"]);
  });
  it("ignores malformed and unsupported bookmarks", () => {
    expect(readMissionBookmark("invalid")).toBeNull();
    expect(readMissionBookmark('{"version":2}')).toBeNull();
    expect(readMissionBookmark('{"version":1,"hostname":"bad host","checked":false,"report":null}')).toBeNull();
  });
});
