import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, type Message } from "../api/client";

// One-on-one messaging, refreshed every 5 seconds
export function Chat() {
  const otherId = Number(useParams().id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const load = () => api.conversation(otherId).then(setMessages);
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [otherId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const msg = await api.send(otherId, draft);
    setMessages([...messages, msg]);
    setDraft("");
  }

  return (
    <section className="chat">
      <ul className="list">
        {messages.map((m) => (
          <li key={m.id} className={m.sender_id === otherId ? "bubble them" : "bubble me"}>{m.body}</li>
        ))}
      </ul>
      <form className="row" onSubmit={send}>
        <input placeholder="Write a message" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
