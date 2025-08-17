import { Outlet, Navigate, useLocation } from "react-router-dom";

export default function PrivateRoute() {
  const location = useLocation();
  const agentToken = localStorage.getItem("agentToken");
  const adminToken = localStorage.getItem("adminToken");
  const userRole = localStorage.getItem("userRole");

  // Check if the current path is an admin route
  const isAdminRoute = location.pathname.startsWith("/admin-");
  
  // Check if the current path is an agent route
  const isAgentRoute = location.pathname.startsWith("/agent-");

  if (isAdminRoute) {
    // For admin routes, check adminToken
    return adminToken ? <Outlet /> : <Navigate to="/admin-signin" />;
  } else if (isAgentRoute) {
    // For agent routes, check agentToken
    return agentToken ? <Outlet /> : <Navigate to="/signin-agent" />;
  }

  // For other protected routes, check either token
  return (agentToken || adminToken) ? <Outlet /> : <Navigate to="/signin" />;
}
