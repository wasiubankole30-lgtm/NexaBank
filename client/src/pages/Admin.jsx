import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import { formatMoney } from "../utils/formatMoney";
import "./dashboard.css";

export default function Admin() {
  const [tab, setTab] = useState("users");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({});
  const [totals, setTotals] = useState({});
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [users, txs] = await Promise.all([
        api.get(`/admin/users?page=${tab === "users" ? page : 1}&limit=10`),
        api.get(`/admin/transactions?page=${tab === "transactions" ? page : 1}&limit=10`),
      ]);
      setTotals({ users: users.data.total, transactions: txs.data.total });
      setData({ users: users.data, transactions: txs.data });
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [tab, page]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (user) => {
    const action = user.isActive ? "Deactivate" : "Activate";
    if (!window.confirm(`${action} ${user.firstName} ${user.lastName}?`)) return;
    try {
      await api.patch(`/admin/users/${user.id || user._id}/status`, { isActive: !user.isActive });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const open = (name) => { setTab(name); setPage(1); };
  const current = data[tab];

  return (
    <div className="dash">
      <div className="dash-wrap">
        <h2 className="mb-3">Admin dashboard</h2>
        <div className="row g-3 text-white">
          <div className="col-6"><div className="p-3 rounded-4" style={{ background: "#0b1f3a" }}>Total users<h3>{totals.users ?? "-"}</h3></div></div>
          <div className="col-6"><div className="p-3 rounded-4" style={{ background: "#0f766e" }}>Total transactions<h3>{totals.transactions ?? "-"}</h3></div></div>
        </div>
        <div className="my-3 d-flex gap-2">
          {["users", "transactions"].map((n) => (
            <button key={n} onClick={() => open(n)}
              className={`btn btn-sm text-capitalize ${tab === n ? "btn-dark" : "btn-outline-dark"}`}>{n}</button>
          ))}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="dash-list">
          {!current && !error && <p>Loading...</p>}
          {tab === "users" && current?.users.map((u) => (
            <div className="dash-row" key={u.email}>
              <div className="dash-info">
                {u.firstName} {u.lastName}
                <small className="text-none">
                  {u.email}
                  {u.account && ` \u00b7 ${u.account.accountNumber} \u00b7 ${formatMoney(u.account.balance)}`}
                  {!u.isActive && " \u00b7 inactive"}
                </small>
              </div>
              {u.role !== "admin" && (
                <button onClick={() => toggle(u)}
                  className={`btn btn-sm ${u.isActive ? "btn-outline-danger" : "btn-outline-success"}`}>
                  {u.isActive ? "Deactivate" : "Activate"}
                </button>
              )}
            </div>
          ))}
          {tab === "transactions" && current?.transactions.map((t) => (
            <div className="dash-row" key={t.reference}>
              <div className="dash-info">
                {t.description}
                <small>{t.type} &middot; {new Date(t.createdAt).toLocaleString("en-NG")}</small>
              </div>
              <span>{formatMoney(t.amount)}</span>
            </div>
          ))}
          <div className="dash-row">
            <button className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page} of {current?.totalPages || 1}</span>
            <button className="btn btn-sm btn-outline-secondary" disabled={page >= (current?.totalPages || 1)} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
