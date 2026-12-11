import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import { useCustomerAuth } from "../auth/CustomerAuthContext";

function returnPath(location, fallback = "/account") {
  const requested = location.state?.from || new URLSearchParams(location.search).get("returnTo");
  return typeof requested === "string" && requested.startsWith("/") && !requested.startsWith("//")
    ? requested
    : fallback;
}

export function CustomerAuthPage({ register = false }) {
  const { customer, ready, login, register: createCustomer } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", phone: "", email: "", identifier: "", password: "",
    confirmPassword: "", companyName: "", address: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const destination = returnPath(location);

  useEffect(() => {
    if (ready && customer) navigate(destination, { replace: true });
  }, [customer, destination, navigate, ready]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (register && form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (register) await createCustomer(form);
      else await login({ identifier: form.identifier.trim(), password: form.password });
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to complete sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="wrap section narrow">
    <span className="eyebrow">CUSTOMER ACCOUNT</span>
    <h1>{register ? "Create your customer account" : "Customer Login"}</h1>
    <p>Browse the catalogue publicly. Sign in when you are ready to send an enquiry.</p>
    {location.state?.message && <div className="notice" role="status">{location.state.message}</div>}
    <form className="form" onSubmit={submit}>
      {register ? <>
        <label>Full Name<input autoComplete="name" required minLength="2" maxLength="120" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}/></label>
        <label>Mobile Number<input type="tel" autoComplete="tel" required maxLength="20" pattern="[+0-9(). -]{10,20}" title="Enter a valid mobile number" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })}/></label>
        <label>Email<input type="email" autoComplete="email" required maxLength="254" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })}/></label>
      </> : <label>Email or mobile number<input autoComplete="username" required value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value })}/></label>}
      <label>Password<input type="password" autoComplete={register ? "new-password" : "current-password"} required minLength="8" maxLength="128" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}/></label>
      {register && <>
        <label>Confirm Password<input type="password" autoComplete="new-password" required minLength="8" maxLength="128" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}/></label>
        <label>Company / Farm Name (optional)<input maxLength="150" value={form.companyName} onChange={(event) => setForm({ ...form, companyName: event.target.value })}/></label>
        <label>Address (optional)<textarea rows="3" maxLength="300" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })}/></label>
      </>}
      {error && <div className="notice error" role="alert">{error}</div>}
      <button className="btn" type="submit" disabled={busy}>{busy ? "Please wait…" : register ? "Create Account" : "Customer Login"}</button>
      {!register && <Link className="textLink" to="/customer/forgot-password">Forgot password?</Link>}
      <p className="muted">{register ? "Already registered? " : "New to Arzovia? "}<Link to={register ? "/customer/login" : "/customer/register"} state={{ from: destination }}>{register ? "Customer login" : "Create an account"}</Link></p>
    </form>
    <p className="muted">Platform administrator? <Link to="/admin/login">Admin Login</Link></p>
  </main>;
}

export function CustomerEnquiryGate({ children }) {
  const { customer, ready } = useCustomerAuth();
  const location = useLocation();
  if (!ready) return <main className="wrap section">Checking your customer session…</main>;
  if (!customer) {
    return <Navigate to="/customer/login" replace state={{ from: `${location.pathname}${location.search}` }}/>;
  }
  return children;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);
    try {
      const response = await api.post("/auth/customer/forgot-password", { email });
      setMessage(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not request a password reset.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="wrap section narrow">
    <h1>Forgot password</h1>
    <p>Enter the email address on your customer account. If it is registered, we will send a secure reset link.</p>
    <form className="form" onSubmit={submit}>
      <label>Email<input type="email" autoComplete="email" required maxLength="254" value={email} onChange={(event) => setEmail(event.target.value)}/></label>
      {message && <div className="notice" role="status">{message}</div>}
      {error && <div className="notice error" role="alert">{error}</div>}
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send Reset Link"}</button>
      <Link to="/customer/login">Back to customer login</Link>
    </form>
  </main>;
}

export function ResetPasswordPage() {
  const [search] = useSearchParams();
  const token = search.get("token") || "";
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await api.post("/auth/customer/reset-password", { token, password, confirmPassword });
      window.dispatchEvent(new Event("arzovia:customer-session-cleared"));
      navigate("/customer/login", { replace: true, state: { message: "Password reset successfully. Please login." } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not reset the password.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="wrap section narrow">
    <h1>Reset password</h1>
    <form className="form" onSubmit={submit}>
      {!token && <div className="notice error" role="alert">This reset link is invalid or incomplete.</div>}
      <label>New Password<input type="password" autoComplete="new-password" required minLength="8" maxLength="128" value={password} onChange={(event) => setPassword(event.target.value)}/></label>
      <label>Confirm Password<input type="password" autoComplete="new-password" required minLength="8" maxLength="128" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}/></label>
      {error && <div className="notice error" role="alert">{error}</div>}
      <button className="btn" disabled={busy || !token}>{busy ? "Updating…" : "Reset Password"}</button>
    </form>
  </main>;
}

export function CustomerAccountPage() {
  const { customer, ready } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;
    if (!customer) {
      navigate("/customer/login", { replace: true, state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    api.get("/enquiries/mine")
      .then((response) => setEnquiries(response.data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load your enquiries."))
      .finally(() => setLoading(false));
  }, [customer, location.pathname, location.search, navigate, ready]);

  if (!ready || !customer || loading) return <main className="wrap section">Loading your account…</main>;
  return <main className="wrap section formPage">
    <span className="eyebrow">CUSTOMER ACCOUNT</span>
    <h1>My Account</h1>
    <section className="form">
      <h2>Profile</h2>
      <p><b>Full Name:</b> {customer.name}</p>
      <p><b>Email:</b> {customer.email}</p>
      <p><b>Mobile:</b> {customer.phone}</p>
      {customer.companyName && <p><b>Company / Farm:</b> {customer.companyName}</p>}
      {customer.address && <p><b>Address:</b> {customer.address}</p>}
    </section>
    <h2>Your Enquiries</h2>
    {error && <div className="notice error" role="alert">{error}</div>}
    {!error && enquiries.length === 0 && <p>You have not submitted any enquiries yet.</p>}
    {enquiries.map((enquiry) => <article className="adminRow stack" key={enquiry._id}>
      <b>{enquiry.enquiryNo} · {enquiry.status}</b>
      <span>{new Date(enquiry.createdAt).toLocaleDateString()}</span>
      <div className="enquiryItems">{enquiry.items.map((item, index) => <div key={`${item.product}-${index}`}>{item.productName} · {item.quantity} {item.unit}</div>)}</div>
    </article>)}
  </main>;
}
