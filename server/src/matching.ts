// Scores how good a study partner `other` is for `me`.
// Shared courses matter most, then overlapping free time, then study style.

export interface MatchProfile {
  id: number;
  courseIds: number[];
  availability: string[];
  studyStyle: "quiet" | "discussion" | "mixed";
}

export function scoreMatch(me: MatchProfile, other: MatchProfile): number {
  const sharedCourses = me.courseIds.filter((c) => other.courseIds.includes(c)).length;
  if (sharedCourses === 0) return 0; // only match people in the same courses

  const sharedSlots = me.availability.filter((s) => other.availability.includes(s)).length;

  let styleScore = 0;
  if (me.studyStyle === other.studyStyle) styleScore = 1;
  else if (me.studyStyle === "mixed" || other.studyStyle === "mixed") styleScore = 0.5;

  return sharedCourses * 10 + sharedSlots * 3 + styleScore * 2;
}

export function rankMatches(me: MatchProfile, others: MatchProfile[], limit = 10) {
  return others
    .filter((o) => o.id !== me.id)
    .map((o) => ({ id: o.id, score: scoreMatch(me, o) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
