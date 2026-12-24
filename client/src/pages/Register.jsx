import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";
import PasswordInput from "../components/PasswordInput";
import GoogleButton from "../components/GoogleButton";
import AuthLayout from "../components/AuthLayout";

const fields = [
  { name: "firstName", label: "First name", type: "text", minLength: 2 },
  { name: "lastName", label: "Last name", type: "text", minLength: 2 },
  { name: "email", label: "Email address", type: "email" },
  { name: "password", label: "Password (8+ characters, letters and numbers)", type: "password", minLength: 8 },
];

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Open your account" subtitle="It takes less than a minute">
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={submit}>
        {fields.map(({ label, ...input }) => (
          <div className="mb-3" key={input.name}>
            <label className="form-label" htmlFor={input.name}>{label}</label>
            {input.type === "password" ? (<PasswordInput id={input.name} name={input.name} minLength={input.minLength} value={form[input.name]} onChange={change} required />) : (<input id={input.name} {...input} className="form-control form-control-sm" value={form[input.name]} onChange={change} required />)}
          </div>
        ))}
        <button className="btn btn-nx w-100" disabled={busy}>
          {busy ? "Creating..." : "Create account"}
        </button>
      </form>
      <GoogleButton text="signup_with" />
      <p className="text-center muted mt-3">Have an account? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}

