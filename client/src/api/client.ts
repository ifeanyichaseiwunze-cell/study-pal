// Small fetch wrapper that attaches the saved login token to every request

export interface Course { id: number; code: string; title: string; students?: number }
export interface Match { id: number; name: string; major: string | null; bio: string | null; study_style: string; score: number }
export interface Message { id: number; sender_id: number; recipient_id: number; body: string; sent_at: string }
export interface Me {
  id: number; name: string; email: string; major: string | null; bio: string | null;
  study_style: string; availability: string[]; courses: Course[];
}

let token: string | null = null;
try { token = localStorage.getItem("token"); } catch { /* storage unavailable */ }

export function setToken(t: string | null) {
  token = t;
  try { t ? localStorage.setItem("token", t) : localStorage.removeItem("token"); } catch { /* ignore */ }
}
export const isLoggedIn = () => token !== null;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  register: (name: string, email: string, password: string, major: string) =>
    request<{ token: string }>("/users/register", { method: "POST", body: JSON.stringify({ name, email, password, major }) }),
  login: (email: string, password: string) =>
    request<{ token: string }>("/users/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<Me>("/users/me"),
  updateMe: (fields: Partial<{ bio: string; major: string; studyStyle: string; availability: string[] }>) =>
    request<void>("/users/me", { method: "PUT", body: JSON.stringify(fields) }),
  searchCourses: (q: string) => request<Course[]>(`/courses?search=${encodeURIComponent(q)}`),
  enroll: (id: number) => request<void>(`/courses/${id}/enroll`, { method: "POST" }),
  unenroll: (id: number) => request<void>(`/courses/${id}/enroll`, { method: "DELETE" }),
  matches: () => request<Match[]>("/matches"),
  conversation: (otherId: number) => request<Message[]>(`/messages/${otherId}`),
  send: (otherId: number, body: string) =>
    request<Message>(`/messages/${otherId}`, { method: "POST", body: JSON.stringify({ body }) }),
};
