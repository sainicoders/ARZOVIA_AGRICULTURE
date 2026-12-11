import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";

export default function AdminRoute({ children }) {
  const [role, setRole] = useState("");

  useEffect(() => {
    api.get("/auth/me")
      .then((response) => setRole(response.data.role))
      .catch(() => setRole("unauthenticated"));
  }, []);

  if (!role) return <main className="wrap section">Verifying administrator session…</main>;
  if (role === "admin") return children;
  return <Navigate to={role === "buyer" ? "/account" : "/login"} replace/>;
}
