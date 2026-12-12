import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, setToken } from "../api/client";

export function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", major: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const { token } = mode === "login"
        ? await api.login(form.email, form.password)
        : await api.register(form.name, form.email, form.password, form.major);
      setToken(token);
      navigate(mode === "login" ? "/matches" : "/courses");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h1>{mode === "login" ? "Log in" : "Create account"}</h1>
      {mode === "register" && <input placeholder="Name" value={form.name} onChange={update("name")} required />}
      <input type="email" placeholder="School email" value={form.email} onChange={update("email")} required />
      <input type="password" placeholder="Password (8+ characters)" value={form.password} onChange={update("password")} required />
      {mode === "register" && <input placeholder="Major" value={form.major} onChange={update("major")} />}
      {error && <p className="error">{error}</p>}
      <button type="submit">{mode === "login" ? "Log in" : "Sign up"}</button>
      <button type="button" className="link" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "New here? Create an account" : "Have an account? Log in"}
      </button>
    </form>
  );
}
