import { useEffect, useState } from "react";
import { api } from "../api/client";

const SLOTS = ["mon-evening", "tue-evening", "wed-evening", "thu-evening", "fri-afternoon", "sat-morning", "sun-afternoon"];

// Profile fields the matcher uses: study style and free time
export function Profile() {
  const [bio, setBio] = useState("");
  const [studyStyle, setStudyStyle] = useState("mixed");
  const [availability, setAvailability] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.me().then((me) => {
      setBio(me.bio ?? "");
      setStudyStyle(me.study_style);
      setAvailability(me.availability ?? []);
    });
  }, []);

  const toggleSlot = (slot: string) =>
    setAvailability(availability.includes(slot) ? availability.filter((s) => s !== slot) : [...availability, slot]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await api.updateMe({ bio, studyStyle, availability });
    setSaved(true);
  }

  return (
    <form className="card narrow" onSubmit={save}>
      <h1>Your profile</h1>
      <textarea placeholder="Short bio" value={bio} onChange={(e) => setBio(e.target.value)} />
      <label>
        Study style
        <select value={studyStyle} onChange={(e) => setStudyStyle(e.target.value)}>
          <option value="quiet">Quiet</option>
          <option value="discussion">Discussion</option>
          <option value="mixed">Mixed</option>
        </select>
      </label>
      <fieldset>
        <legend>When are you free?</legend>
        {SLOTS.map((s) => (
          <label key={s} className="check">
            <input type="checkbox" checked={availability.includes(s)} onChange={() => toggleSlot(s)} /> {s}
          </label>
        ))}
      </fieldset>
      <button type="submit">Save</button>
      {saved && <p>Saved.</p>}
    </form>
  );
}
