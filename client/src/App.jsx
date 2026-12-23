import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { AdminRoute, GuestRoute, UserRoute } from "./components/RouteGuards";
import Dashboard from "./pages/Dashboard";
import Transfer from "./pages/Transfer";
import MoneyForm from "./pages/MoneyForm";
import History from "./pages/History";
import Admin from "./pages/Admin";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<UserRoute />}>
          <Route path="/transfer" element={<Transfer />} /><Route path="/withdraw" element={<MoneyForm key="w" type="withdraw" />} /><Route path="/fund" element={<MoneyForm key="f" type="fund" />} /><Route path="/history" element={<History />} /><Route path="/history/:id" element={<History />} /><Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<Admin />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}





