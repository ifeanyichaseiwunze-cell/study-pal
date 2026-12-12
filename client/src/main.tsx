import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { isLoggedIn, setToken } from "./api/client";
import { Login } from "./pages/Login";
import { Courses } from "./pages/Courses";
import { Matches } from "./pages/Matches";
import { Chat } from "./pages/Chat";
import { Profile } from "./pages/Profile";
import "./styles.css";

function Protected({ children }: { children: JSX.Element }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

function Nav() {
  const navigate = useNavigate();
  if (!isLoggedIn()) return null;
  return (
    <nav>
      <strong>Study Pal</strong>
      <Link to="/courses">Courses</Link>
      <Link to="/matches">Matches</Link>
      <Link to="/profile">Profile</Link>
      <button onClick={() => { setToken(null); navigate("/login"); }}>Log out</button>
    </nav>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Nav />
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/courses" element={<Protected><Courses /></Protected>} />
          <Route path="/matches" element={<Protected><Matches /></Protected>} />
          <Route path="/chat/:id" element={<Protected><Chat /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="*" element={<Navigate to={isLoggedIn() ? "/matches" : "/login"} replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  </React.StrictMode>
);
