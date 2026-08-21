import { Navigate } from "react-router-dom";

// Home landing route for each role when accessing unauthorized pages
const HOME_ROUTE_BY_ROLE = {
  developer: "/",
  qa: "/tester",
  manager: "/dashboard",
};

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  // Normalize role string to handle capitalization mismatches
  const role = localStorage.getItem("role")?.toLowerCase();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallback = HOME_ROUTE_BY_ROLE[role];

    // Redirect user to their role's home page if available
    if (fallback) {
      return <Navigate to={fallback} replace />;
    }

    return (
      <div style={{ textAlign: "center", marginTop: "80px" }}>
        <h2 className="app-title" style={{ textAlign: "center" }}>Access restricted</h2>
        <p className="page-subtitle">This page isn't available for your account role.</p>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;