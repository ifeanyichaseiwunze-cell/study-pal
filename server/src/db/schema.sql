-- Study Pal database schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    major         TEXT,
    bio           TEXT,
    study_style   TEXT CHECK (study_style IN ('quiet', 'discussion', 'mixed')) DEFAULT 'mixed',
    availability  TEXT[] DEFAULT '{}',   -- e.g. {'mon-evening','sat-morning'}
    created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courses (
    id      SERIAL PRIMARY KEY,
    code    TEXT NOT NULL UNIQUE,       -- e.g. 'COSC 1436'
    title   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS enrollments (
    user_id   INT REFERENCES users(id) ON DELETE CASCADE,
    course_id INT REFERENCES courses(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS messages (
    id           SERIAL PRIMARY KEY,
    sender_id    INT REFERENCES users(id) ON DELETE CASCADE,
    recipient_id INT REFERENCES users(id) ON DELETE CASCADE,
    body         TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
    sent_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(sender_id, recipient_id, sent_at);
