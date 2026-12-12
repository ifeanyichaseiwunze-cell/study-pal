import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, type Match } from "../api/client";

// Ranked study partners from your shared courses
export function Matches() {
  const [matches, setMatches] = useState<Match[] | null>(null);

  useEffect(() => {
    api.matches().then(setMatches);
  }, []);

  if (matches === null) return <p>Finding study partners...</p>;
  if (matches.length === 0) {
    return <p>No matches yet. <Link to="/courses">Join your courses</Link> to find classmates.</p>;
  }

  return (
    <section>
      <h1>Study partners</h1>
      <ul className="list">
        {matches.map((m) => (
          <li key={m.id} className="card row">
            <div>
              <strong>{m.name}</strong> {m.major && <span>· {m.major}</span>}
              <small>Prefers {m.study_style} study · match score {m.score}</small>
              {m.bio && <p>{m.bio}</p>}
            </div>
            <Link className="button" to={`/chat/${m.id}`}>Message</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
