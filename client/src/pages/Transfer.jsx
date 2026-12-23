import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatMoney, nairaToKobo } from "../utils/formatMoney";
import "./dashboard.css";

export default function Transfer() {
  const { account, refresh } = useAuth();
  const [to, setTo] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Look up the recipient's name once 10 digits are typed
  useEffect(() => {
    setName("");
    setError("");
    if (to.length !== 10) return;
    let current = true;
    api.get(`/accounts/lookup/${to}`)
      .then((res) => current && setName(res.data.account.accountName))
      .catch((err) => current && setError(getErrorMessage(err)));
    return () => { current = false; };
  }, [to]);

  const kobo = nairaToKobo(amount);

  const review = (e) => {
    e.preventDefault();
    setSuccess("");
    if (!name) return setError("Enter a valid recipient account number");
    if (!kobo) return setError("Enter a valid amount, for example 5000 or 5000.50");
    if (kobo > account.balance) return setError("Insufficient funds");
    setError("");
    setConfirming(true);
  };

  const send = async () => {
    setBusy(true);
    try {
      await api.post("/transactions/transfer", { toAccountNumber: to, amount: kobo, description: note });
      setSuccess(`${formatMoney(kobo)} sent to ${name}`);
      setTo("");
      setAmount("");
      setNote("");
      await refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setConfirming(false);
    setBusy(false);
  };

  return (
    <div className="dash">
      <div className="dash-list" style={{ maxWidth: 440, margin: "0 auto" }}>
        <h2>Send money</h2>
        <p className="dash-sub">Balance: {formatMoney(account?.balance)}</p>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {confirming ? (
          <>
            <p>Send <strong>{formatMoney(kobo)}</strong> to <strong>{name}</strong> ({to})?</p>
            <button className="btn btn-success w-100 mb-2" onClick={send} disabled={busy}>
              {busy ? "Sending..." : "Confirm and send"}
            </button>
            <button className="btn btn-outline-secondary w-100" onClick={() => setConfirming(false)} disabled={busy}>
              Cancel
            </button>
          </>
        ) : (
          <form onSubmit={review}>
            <label className="form-label">Recipient account number</label>
            <input className="form-control mb-1" inputMode="numeric" maxLength={10} value={to}
              onChange={(e) => setTo(e.target.value.replace(/\D/g, ""))} />
            <div className="text-success mb-3">{name}</div>
            <label className="form-label">Amount (&#8358;)</label>
            <input className="form-control mb-3" inputMode="decimal" value={amount}
              onChange={(e) => setAmount(e.target.value)} />
            <label className="form-label">Note (optional)</label>
            <input className="form-control mb-3" maxLength={100} value={note}
              onChange={(e) => setNote(e.target.value)} />
            <button className="btn btn-success w-100">Continue</button>
          </form>
        )}
        <p className="mt-3 mb-0 text-center"><Link to="/dashboard">Back to dashboard</Link></p>
      </div>
    </div>
  );
}