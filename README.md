# Study Pal

A full-stack app that helps college students find study partners in the same classes. Students join their courses, set their study style and free time, and Study Pal ranks classmates who are the best fit. Then they can message each other right in the app.

## Features

- **Course discovery:** search courses by code or title, see how many students are in each, and join the ones you're taking
- **Profile matching:** classmates are ranked by shared courses first, then overlapping free time, then study style (quiet, discussion or mixed)
- **Messaging:** one-on-one chat with any match
- **Accounts:** sign up and log in with hashed passwords (bcrypt) and JWT auth

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React, TypeScript, React Router, Vite |
| Backend | Node.js, Express, TypeScript, REST API |
| Database | PostgreSQL |
| Testing | Vitest |

## Project structure

```
client/          React + TypeScript frontend
  src/api/       fetch wrapper for the REST API
  src/pages/     Login, Courses, Matches, Chat, Profile
server/          Express + TypeScript REST API
  src/routes/    users, courses, matches, messages
  src/db/        PostgreSQL schema and seed data
  src/matching.ts  partner-ranking logic (with unit tests)
```

## REST API

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/api/users/register` | Create an account |
| POST | `/api/users/login` | Log in, returns a token |
| GET / PUT | `/api/users/me` | Get or update your profile |
| GET | `/api/courses?search=` | Search courses |
| POST / DELETE | `/api/courses/:id/enroll` | Join or leave a course |
| GET | `/api/matches` | Ranked study partners |
| GET / POST | `/api/messages/:userId` | Read or send messages |

## Running it locally

You need Node.js 20+ and PostgreSQL.

```bash
# 1. Database
createdb studypal
cp .env.example server/.env        # then edit if your Postgres URL is different
cd server && npm install
export DATABASE_URL=postgres://localhost:5432/studypal
npm run db:init                    # creates tables and sample courses

# 2. API (http://localhost:4000)
npm run dev

# 3. Frontend (http://localhost:5173), in a second terminal
cd client && npm install && npm run dev
```

Run the matching tests with `cd server && npm test`.
