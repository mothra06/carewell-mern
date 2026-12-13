import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

// Only lets a user in if they are logged in AND have one of the allowed roles
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="center muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
}
