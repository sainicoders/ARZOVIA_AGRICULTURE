import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../auth/CustomerAuthContext";

function requestedPath(location) {
  const requested = location.state?.from || new URLSearchParams(location.search).get("returnTo");
  return typeof requested === "string" && requested.startsWith("/") && !requested.startsWith("//")
    ? requested
    : "/account";
}

export default function LoginPage() {
  const { authenticate, customer, ready } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const destination = requestedPath(location);

  useEffect(() => {
    if (!ready || !customer) return;
    navigate(destination.startsWith("/admin") ? "/account" : destination, { replace: true });
  }, [customer, destination, navigate, ready]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await authenticate({
        identifier: form.identifier.trim(),
        password: form.password
      });
      if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        const destination = requestedPath(location);
        navigate(destination.startsWith("/admin") ? "/account" : destination, { replace: true });
      }
    } catch (requestError) {
      setError(requestError.response?.status === 429
        ? "Too many login attempts. Please try again later."
        : requestError.response?.status === 401
          ? "Invalid email/mobile number or password."
          : "Sign in is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="wrap section narrow">
    <span className="eyebrow">SECURE SIGN IN</span>
    <h1>Login</h1>
    <form className="form" onSubmit={submit}>
      <label>Email or Mobile Number<input
        autoComplete="username"
        required
        value={form.identifier}
        onChange={(event) => setForm({ ...form, identifier: event.target.value })}
      /></label>
      <label>Password<input
        type="password"
        autoComplete="current-password"
        required
        value={form.password}
        onChange={(event) => setForm({ ...form, password: event.target.value })}
      /></label>
      {error && <div className="notice error" role="alert">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
      <Link className="textLink" to="/customer/forgot-password">Forgot Password?</Link>
      <p className="muted">New to Arzovia? <Link to="/customer/register" state={{ from: requestedPath(location) }}>Create Customer Account</Link></p>
    </form>
  </main>;
}
