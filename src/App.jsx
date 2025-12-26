import { Routes, Route, Navigate } from "react-router-dom";

// Auth pages
import Login from "./auth/Login";
import Register from "./auth/Register";
import RoleRedirect from "./auth/RoleRedirect";

// Pages
import Home from "./pages/Home";

// Dashboards
import DashboardUser from "./pages/DashboardUser";
import ManagerDashboard from "./pages/ManagerDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <Routes>
      {/* ===== PUBLIC ROUTES ===== */}
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ===== ENTRY POINT ===== */}
      <Route path="/" element={<Home />} />

      {/* ===== ROLE-BASED REDIRECT ===== */}
      <Route path="/redirect" element={<RoleRedirect />} />

      {/* ===== DASHBOARDS (DIRECT RENDER) ===== */}
      <Route path="/dashboard/user" element={<DashboardUser />} />
      <Route path="/dashboard/manager" element={<ManagerDashboard />} />
      <Route path="/dashboard/admin" element={<AdminDashboard />} />

      {/* ===== FALLBACK ===== */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
