import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios";
import { formatMoney } from "../utils/formatMoney";
import "./dashboard.css";

const signed = (tx) => (tx.direction === "debit" ? "-" : "+") + formatMoney(tx.amount);
const colour = (tx) => (tx.direction === "debit" ? "dash-out" : "dash-in");
const date = (tx) => new Date(tx.createdAt).toLocaleString("en-NG");

export default function History() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setData(null);
    setError("");
    api.get(id ? `/transactions/${id}` : `/transactions?page=${page}&limit=10`)
      .then((res) => current && setData(res.data))
      .catch((err) => current && setError(getErrorMessage(err)));
    return () => { current = false; };
  }, [id, page]);

  const tx = id ? data?.transaction : null;

  return (
    <div className="dash">
      <div className="dash-list dash-wrap">
        <h2>{id ? "Transaction details" : "Transaction history"}</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        {!data && !error && <p>Loading...</p>}

        {tx && (
          <>
            <h3 className={colour(tx)}>{signed(tx)}</h3>
            <p>Description: {tx.description}</p>
            <p>Reference: {tx.reference}</p>
            <p className="text-capitalize">Type: {tx.type}</p>
            <p className="text-capitalize">Status: {tx.status}</p>
            <p>Date: {date(tx)}</p>
            <Link to="/history">Back to history</Link>
          </>
        )}

        {!id && data?.transactions && (
          <>
            {data.transactions.map((t) => (
              <Link key={t.reference} to={`/history/${t.id || t._id}`} className="dash-row text-decoration-none text-reset">
                <div className="dash-info">{t.description}<small>{date(t)}</small></div>
                <span className={colour(t)}>{signed(t)}</span>
              </Link>
            ))}
            <div className="dash-row">
              <button className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {data.totalPages || 1}</span>
              <button className="btn btn-sm btn-outline-secondary" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
            <p className="mt-3 mb-0"><Link to="/dashboard">Back to dashboard</Link></p>
          </>
        )}
      </div>
    </div>
  );
}
