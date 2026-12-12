# Study Pal

**Find someone in your class to study with, without having to ask the whole room.**

Join your courses, say when you're free and how you like to study, and Study Pal ranks the classmates who fit you best. Then you can message them right in the app.

## Why I built it

At a community college most people show up for class and leave. Everyone commutes, works or has stuff going on at home, so you can sit next to someone all semester and never talk to them. When I wanted a study partner for a class, there was no easy way to find out who else was taking it and actually free at the same time as me.

So I built a way to find those people: pick your classes, and it shows you classmates who fit your schedule and the way you study.

## What it does

- **🔍 Find your courses:** search by course code or title, see how many students are in each one and join the ones you're taking.
- **🤝 Get matched:** classmates are ranked by how well they fit you: shared classes first, then free time that overlaps, then study style (quiet, discussion or mixed).
- **💬 Message them:** one-on-one chat with any match.
- **🔒 Accounts:** sign up and log in. Passwords are hashed and every request is checked with a token.

## How it works

```mermaid
flowchart LR
    A[React app] -->|REST + JWT| B[Express API]
    B --> C[(PostgreSQL)]
    C --> D[users, courses,<br/>enrollments, messages]
    B --> E[Matching score]
    E --> A
```

**The matching is a simple score.** For every classmate, I add up:

- **10 points** for every class you share
- **3 points** for every free time slot you both have (like Monday evening)
- **2 points** if you study the same way, and 1 if one of you is "mixed"

If you share zero classes, the score is 0 and they don't show up at all, because a study partner in a different class doesn't help you. The top 10 come back sorted by score.

**Classes matter most on purpose.** Two people with the same schedule but no shared class can't really study together. Two people in the same class can figure out a time.

## Decisions I made

- **A REST API with Express.** Every screen maps to a few clear routes (`/courses`, `/matches`, `/messages`), so the frontend and backend stay simple and separate.
- **PostgreSQL instead of a document database.** Students, courses and enrollments are connected data, so a relational database with real foreign keys fits. Deleting a user cleans up their enrollments and messages automatically.
- **Hashed passwords + JWT.** Passwords are stored with bcrypt, never as plain text. After you log in, you get a token, and the API checks it on every request, so nobody can read someone else's messages.
- **Indexes where the app actually looks things up.** Finding everyone in a course and loading a conversation are the two most common queries, so both have their own index.
- **Polling for chat.** The chat checks for new messages every 5 seconds. WebSockets would be real-time, but polling was way simpler and fast enough for study plans.

## What I used

| Part | Tools |
| --- | --- |
| Frontend | React, TypeScript, React Router, Vite |
| Backend | Node.js, Express, TypeScript, REST API |
| Database | PostgreSQL |
| Auth | bcrypt, JWT |
| Testing | Vitest |

## API routes

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/api/users/register` | Make an account |
| POST | `/api/users/login` | Log in and get a token |
| GET / PUT | `/api/users/me` | See or update your profile |
| GET | `/api/courses?search=` | Search courses |
| POST / DELETE | `/api/courses/:id/enroll` | Join or leave a course |
| GET | `/api/matches` | Your ranked study partners |
| GET / POST | `/api/messages/:userId` | Read or send messages |

## Tests

The matching score has unit tests, since it's the core of the app. They check that people with no shared classes never match, that shared classes beat shared free time, and that you never get matched with yourself.

```bash
cd server && npm test
```

## Run it yourself

You need Node.js 20+ and PostgreSQL.

```bash
# 1. Database
createdb studypal
cp .env.example server/.env        # change it if your Postgres URL is different
cd server && npm install
export DATABASE_URL=postgres://localhost:5432/studypal
npm run db:init                    # makes the tables and adds sample courses

# 2. API (http://localhost:4000)
npm run dev

# 3. Frontend (http://localhost:5173), in a second terminal
cd client && npm install && npm run dev
```

## What I'd add next

- Real-time chat with WebSockets instead of polling.
- Study groups, not just one-on-one.
- Import your class schedule instead of joining courses one by one.

## What I learned

- How to design tables that connect to each other, and why foreign keys and indexes matter.
- How login actually works under the hood: hashing passwords, handing out tokens and checking them on every request.
- Turning a fuzzy idea like "a good study partner" into a score you can test.
