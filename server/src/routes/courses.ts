import { Router } from "express";
import { pool } from "../db/pool";
import { requireAuth, type AuthedRequest } from "../auth";

export const courses = Router();

// GET /api/courses?search=cosc — course discovery
courses.get("/", async (req, res) => {
  const search = `%${String(req.query.search ?? "")}%`;
  const { rows } = await pool.query(
    `SELECT c.id, c.code, c.title, COUNT(e.user_id)::int AS students
       FROM courses c
       LEFT JOIN enrollments e ON e.course_id = c.id
      WHERE c.code ILIKE $1 OR c.title ILIKE $1
      GROUP BY c.id
      ORDER BY c.code
      LIMIT 50`,
    [search]
  );
  res.json(rows);
});

// POST /api/courses/:id/enroll
courses.post("/:id/enroll", requireAuth, async (req: AuthedRequest, res) => {
  await pool.query(
    "INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [req.userId, Number(req.params.id)]
  );
  res.status(204).end();
});

// DELETE /api/courses/:id/enroll
courses.delete("/:id/enroll", requireAuth, async (req: AuthedRequest, res) => {
  await pool.query("DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2", [
    req.userId,
    Number(req.params.id),
  ]);
  res.status(204).end();
});
