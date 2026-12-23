import { useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatMoney, nairaToKobo } from "../utils/formatMoney";
import "./dashboard.css";

export default function MoneyForm({ type }) {
  const { account, refresh } = useAuth();
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const withdraw = type === "withdraw";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const kobo = nairaToKobo(amount);
    if (!kobo) return setError("Enter a valid amount, for example 5000");
    if (withdraw && kobo > account.balance) return setError("Insufficient funds");
    if (!withdraw && (kobo < 10000 || kobo > 100000000)) {
      return setError("You can add between 100 and 1,000,000 naira at a time");
    }

    setBusy(true);
    try {
      await api.post(withdraw ? "/transactions/withdraw" : "/transactions/deposit", { amount: kobo });
      setSuccess(`${formatMoney(kobo)} ${withdraw ? "withdrawn" : "added"} (simulated)`);
      setAmount("");
      await refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setBusy(false);
  };

  return (
    <div className="dash">
      <div className="dash-list" style={{ maxWidth: 440, margin: "0 auto" }}>
        <h2>{withdraw ? "Withdraw money" : "Fund account"}</h2>
        <p className="dash-sub">Balance: {formatMoney(account?.balance)}</p>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <form onSubmit={submit}>
          <label className="form-label">Amount (&#8358;)</label>
          <input className="form-control mb-3" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} />
          <button className="btn btn-success w-100" disabled={busy}>
            {busy ? "Please wait..." : withdraw ? "Withdraw" : "Add money"}
          </button>
        </form>
        <p className="mt-3 mb-0 text-center"><Link to="/dashboard">Back to dashboard</Link></p>
      </div>
    </div>
  );
}
