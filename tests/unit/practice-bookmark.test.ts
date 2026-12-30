import { describe, expect, it } from "vitest";
import { restorePracticeStage } from "../../src/domain/practice/bookmark";

describe("practice stage bookmarks", () => {
  it("starts new missions and resumes completed stages", () => {
    expect(restorePracticeStage(undefined, 4)).toBe(0);
    expect(restorePracticeStage({ step: 2, complete: false }, 4)).toBe(2);
  });

  it("bounds old bookmarks and restores completed missions", () => {
    expect(restorePracticeStage({ step: 9, complete: false }, 4)).toBe(4);
    expect(restorePracticeStage({ step: 1, complete: true }, 4)).toBe(4);
  });
});
