import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth';
import Spinner from './Spinner';

// Wraps protected routes: sends unauthenticated users to /login,
// remembering where they were headed so login can return them there.
export default function RequireAuth({ children }) {
  const { isAuthenticated, bootstrapping } = useAuth();
  const location = useLocation();

  // While we're restoring a session on startup, wait instead of redirecting.
  if (bootstrapping) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <Spinner size={26} label="Loading…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
