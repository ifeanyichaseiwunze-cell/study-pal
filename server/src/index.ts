import express from "express";
import cors from "cors";
import { users } from "./routes/users";
import { courses } from "./routes/courses";
import { matches } from "./routes/matches";
import { messages } from "./routes/messages";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/users", users);
app.use("/api/courses", courses);
app.use("/api/matches", matches);
app.use("/api/messages", messages);

// Catch-all error handler so a failed query returns JSON instead of crashing
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`Study Pal API on http://localhost:${port}`));
