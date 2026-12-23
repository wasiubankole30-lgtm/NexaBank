import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const homeFor = (user) => (user.role === "admin" ? "/admin" : "/dashboard");

function Guard({ allow }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="text-center mt-5">Loading...</p>;
  const redirect = allow(user);
  return redirect ? <Navigate to={redirect} replace /> : <Outlet />;
}

// Logged-out visitors only (login, register)
export const GuestRoute = () => <Guard allow={(u) => u && homeFor(u)} />;

// Normal customers only
export const UserRoute = () => (
  <Guard allow={(u) => (!u ? "/login" : u.role === "admin" ? "/admin" : null)} />
);

// Admins only
export const AdminRoute = () => (
  <Guard allow={(u) => (!u ? "/login" : u.role !== "admin" ? "/dashboard" : null)} />
);
