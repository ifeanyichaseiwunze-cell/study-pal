import { useEffect, useState } from "react";
import { api, type Course } from "../api/client";

// Course discovery: search courses and join the ones you're taking
export function Courses() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Course[]>([]);
  const [mine, setMine] = useState<number[]>([]);

  useEffect(() => {
    api.me().then((me) => setMine(me.courses.map((c) => c.id)));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => api.searchCourses(query).then(setResults), 250); // debounce typing
    return () => clearTimeout(t);
  }, [query]);

  async function toggle(id: number) {
    if (mine.includes(id)) {
      await api.unenroll(id);
      setMine(mine.filter((c) => c !== id));
    } else {
      await api.enroll(id);
      setMine([...mine, id]);
    }
  }

  return (
    <section>
      <h1>Your courses</h1>
      <input placeholder="Search by code or title, e.g. COSC 1436" value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul className="list">
        {results.map((c) => (
          <li key={c.id} className="card row">
            <div>
              <strong>{c.code}</strong> {c.title}
              <small>{c.students ?? 0} students</small>
            </div>
            <button onClick={() => toggle(c.id)}>{mine.includes(c.id) ? "Leave" : "Join"}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
