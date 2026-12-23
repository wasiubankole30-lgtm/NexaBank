import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="nx-nav"><div className="nx-inner">
      <Link className="nx-brand" to="/"><span className="nx-logo">N</span>NexaBank</Link>
      <div className="nx-links">
        {user ? (
          <>
            <span>Hi, {user.firstName}</span>
            <button className="btn btn-nx-dark btn-sm" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/">Home</Link>
            <Link to="/login">Log in</Link>
            <Link className="btn btn-nx-dark btn-sm" to="/register">Open account</Link>
          </>
        )}
      </div>
    </div></nav>
  );
}

