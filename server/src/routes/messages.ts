import { Router } from "express";
import { pool } from "../db/pool";
import { requireAuth, type AuthedRequest } from "../auth";

export const messages = Router();

// GET /api/messages/:otherId — conversation with one user, oldest first
messages.get("/:otherId", requireAuth, async (req: AuthedRequest, res) => {
  const other = Number(req.params.otherId);
  const { rows } = await pool.query(
    `SELECT id, sender_id, recipient_id, body, sent_at FROM messages
      WHERE (sender_id = $1 AND recipient_id = $2) OR (sender_id = $2 AND recipient_id = $1)
      ORDER BY sent_at ASC
      LIMIT 200`,
    [req.userId, other]
  );
  res.json(rows);
});

// POST /api/messages/:otherId — send a message
messages.post("/:otherId", requireAuth, async (req: AuthedRequest, res) => {
  const body = String(req.body?.body ?? "").trim();
  if (!body || body.length > 2000) return res.status(400).json({ error: "Message must be 1-2000 characters" });
  const { rows } = await pool.query(
    "INSERT INTO messages (sender_id, recipient_id, body) VALUES ($1, $2, $3) RETURNING *",
    [req.userId, Number(req.params.otherId), body]
  );
  res.status(201).json(rows[0]);
});
