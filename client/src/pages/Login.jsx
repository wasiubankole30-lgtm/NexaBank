import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import PasswordInput from "../components/PasswordInput";
import GoogleButton from "../components/GoogleButton";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your account">
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={submit}>
        <label className="form-label" htmlFor="email">Email address</label>
        <input id="email" className="form-control form-control-sm mb-3" type="email" name="email"
          placeholder="you@example.com" value={form.email} onChange={change} required />
        <label className="form-label" htmlFor="password">Password</label>
        <div className="mb-3"><PasswordInput id="password" name="password" value={form.password} onChange={change} required /></div>
        <button className="btn btn-nx w-100" disabled={busy}>
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>
      <GoogleButton text="signin_with" />
      <p className="text-center muted mt-3">New here? <Link to="/register">Open an account</Link></p>
    </AuthLayout>
  );
}

