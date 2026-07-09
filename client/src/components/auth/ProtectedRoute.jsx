import { useContext } from "react";
import { Navigate } from "react-router-dom";
import AuthContext from "../../context/AuthContext";

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If adminOnly is true and user is not admin (assuming user object has role or similar, or just simplified for now)
  // For now, extending basic logic, assuming all logged in users can access protected routes unless specified

  return children;
}

export default ProtectedRoute;
