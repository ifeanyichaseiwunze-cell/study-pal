import { Router } from "express";
import { pool } from "../db/pool";
import { requireAuth, type AuthedRequest } from "../auth";
import { rankMatches, type MatchProfile } from "../matching";

export const matches = Router();

// Loads everyone who shares at least one course with the user, as match profiles
async function loadProfiles(userId: number): Promise<{ me: MatchProfile; others: MatchProfile[] }> {
  const { rows } = await pool.query(
    `SELECT u.id, u.availability, u.study_style,
            array_agg(e.course_id) AS course_ids
       FROM users u
       JOIN enrollments e ON e.user_id = u.id
      WHERE u.id = $1
         OR u.id IN (SELECT e2.user_id FROM enrollments e2
                      WHERE e2.course_id IN (SELECT course_id FROM enrollments WHERE user_id = $1))
      GROUP BY u.id`,
    [userId]
  );
  const profiles: MatchProfile[] = rows.map((r) => ({
    id: r.id,
    courseIds: r.course_ids,
    availability: r.availability ?? [],
    studyStyle: r.study_style,
  }));
  const me = profiles.find((p) => p.id === userId) ?? {
    id: userId, courseIds: [], availability: [], studyStyle: "mixed" as const,
  };
  return { me, others: profiles.filter((p) => p.id !== userId) };
}

// GET /api/matches — ranked study partners
matches.get("/", requireAuth, async (req: AuthedRequest, res) => {
  const { me, others } = await loadProfiles(req.userId!);
  const ranked = rankMatches(me, others);
  if (ranked.length === 0) return res.json([]);

  const { rows } = await pool.query(
    "SELECT id, name, major, bio, study_style FROM users WHERE id = ANY($1)",
    [ranked.map((m) => m.id)]
  );
  const byId = new Map(rows.map((r) => [r.id, r]));
  res.json(ranked.map((m) => ({ ...byId.get(m.id), score: m.score })));
});
