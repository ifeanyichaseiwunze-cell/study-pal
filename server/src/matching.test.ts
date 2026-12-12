import { describe, it, expect } from "vitest";
import { scoreMatch, rankMatches, type MatchProfile } from "./matching";

const base: MatchProfile = { id: 1, courseIds: [1, 2], availability: ["mon-evening"], studyStyle: "quiet" };

describe("scoreMatch", () => {
  it("returns 0 when there are no shared courses", () => {
    expect(scoreMatch(base, { ...base, id: 2, courseIds: [3] })).toBe(0);
  });

  it("ranks shared courses above shared availability", () => {
    const twoCourses = { ...base, id: 2, availability: [] };
    const oneCourseSameTime = { ...base, id: 3, courseIds: [1] };
    expect(scoreMatch(base, twoCourses)).toBeGreaterThan(scoreMatch(base, oneCourseSameTime));
  });
});

describe("rankMatches", () => {
  it("excludes yourself and people with no shared courses, best first", () => {
    const others: MatchProfile[] = [
      base,
      { ...base, id: 2, courseIds: [9] },
      { ...base, id: 3, courseIds: [1], availability: [] },
      { ...base, id: 4 },
    ];
    expect(rankMatches(base, others).map((m) => m.id)).toEqual([4, 3]);
  });
});
