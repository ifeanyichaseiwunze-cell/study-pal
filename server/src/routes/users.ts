import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../db/pool";
import { signToken, requireAuth, type AuthedRequest } from "../auth";

export const users = Router();

// POST /api/users/register
users.post("/register", async (req, res) => {
  const { name, email, password, major } = req.body ?? {};
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: "Name, email and an 8+ character password are required" });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query(
      "INSERT INTO users (name, email, password_hash, major) VALUES ($1, $2, $3, $4) RETURNING id",
      [name, email.toLowerCase(), hash, major ?? null]
    );
    res.status(201).json({ token: signToken(rows[0].id) });
  } catch (err: any) {
    if (err.code === "23505") return res.status(409).json({ error: "Email already registered" });
    throw err;
  }
});

// POST /api/users/login
users.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  const { rows } = await pool.query("SELECT id, password_hash FROM users WHERE email = $1", [
    String(email ?? "").toLowerCase(),
  ]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password ?? "", user.password_hash))) {
    return res.status(401).json({ error: "Wrong email or password" });
  }
  res.json({ token: signToken(user.id) });
});

// GET /api/users/me
users.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.major, u.bio, u.study_style, u.availability,
            COALESCE(json_agg(json_build_object('id', c.id, 'code', c.code, 'title', c.title))
                     FILTER (WHERE c.id IS NOT NULL), '[]') AS courses
       FROM users u
       LEFT JOIN enrollments e ON e.user_id = u.id
       LEFT JOIN courses c ON c.id = e.course_id
      WHERE u.id = $1
      GROUP BY u.id`,
    [req.userId]
  );
  res.json(rows[0]);
});

// PUT /api/users/me — update profile fields used for matching
users.put("/me", requireAuth, async (req: AuthedRequest, res) => {
  const { bio, major, studyStyle, availability } = req.body ?? {};
  await pool.query(
    `UPDATE users SET bio = COALESCE($1, bio), major = COALESCE($2, major),
            study_style = COALESCE($3, study_style), availability = COALESCE($4, availability)
      WHERE id = $5`,
    [bio, major, studyStyle, availability, req.userId]
  );
  res.status(204).end();
});
