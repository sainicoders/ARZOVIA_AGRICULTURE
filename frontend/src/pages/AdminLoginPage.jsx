import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await api.post("/auth/login", form);
      if (response.data.user.role !== "admin") {
        throw new Error("This login is for platform administrators only.");
      }
      localStorage.removeItem("token");
      localStorage.setItem("user", JSON.stringify(response.data.user));
      window.dispatchEvent(new Event("arzovia:customer-session-cleared"));
      window.dispatchEvent(new Event("storage"));
      navigate("/admin", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Unable to login.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="wrap section narrow">
    <span className="eyebrow">ADMINISTRATOR ACCESS</span>
    <h1>Admin Login</h1>
    <form className="form" onSubmit={submit}>
      <label>Email<input type="email" autoComplete="username" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })}/></label>
      <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}/></label>
      {error && <div className="notice error" role="alert">{error}</div>}
      <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
    </form>
    <p className="muted">Customer? <Link to="/customer/login">Customer Login</Link></p>
  </main>;
}
