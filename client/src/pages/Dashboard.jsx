import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatMoney } from "../utils/formatMoney";
import "./dashboard.css";

const actions = [
  { to: "/transfer", label: "Transfer", color: "#0f766e", icon: "M21 3L3 10.5l7 3.5 3.5 7zM10 14L21 3" },
  { to: "/withdraw", label: "Withdraw", color: "#1f4e89", icon: "M7 17L17 7M9 7h8v8" },
  { to: "/fund", label: "Fund account", color: "#7a5c12", icon: "M12 5v14M5 12h14" },
];

const Icon = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d={d} />
  </svg>
);

export default function Dashboard() {
  const { user, account, refresh } = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    refresh();
    api.get("/transactions?limit=5")
      .then((res) => setItems(res.data.transactions))
      .catch((err) => setError(getErrorMessage(err)));
  }, [refresh]);

  return (
    <div className="dash">
      <div className="dash-wrap">
        <h2>Good day, {user?.firstName}</h2>
        <p className="dash-sub">Here&apos;s your account today.</p>

        <section className="dash-balance">
          <div className="dash-top"><span>Available balance</span><span className="dash-chip" /></div>
          <div className="dash-amount">{formatMoney(account?.balance)}</div>
          <div className="dash-acct">Acct: {account?.accountNumber}</div>
        </section>

        <div className="dash-actions">
          {actions.map((a) => (
            <Link key={a.to} to={a.to} style={{ background: a.color }}>
              <Icon d={a.icon} />
              <span>{a.label}</span>
            </Link>
          ))}
        </div>

        <section className="dash-list">
          <div className="dash-head">
            <strong>Recent transactions</strong>
            <Link to="/history">View all</Link>
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          {items.map((tx) => {
            const out = tx.direction === "debit";
            return (
              <div className="dash-row" key={tx.reference}>
                <span className={out ? "dash-dot out" : "dash-dot"}>
                  <Icon d={out ? "M7 17L17 7M9 7h8v8" : "M17 7L7 17M15 17H7V9"} />
                </span>
                <div className="dash-info">{tx.description}<small>{tx.type}</small></div>
                <div className={out ? "dash-out" : "dash-in"}>{out ? "-" : "+"}{formatMoney(tx.amount)}</div>
              </div>
            );
          })}
        </section>

        <div className="dash-tip">Tip: never share your password or OTP.</div>
      </div>
    </div>
  );
}