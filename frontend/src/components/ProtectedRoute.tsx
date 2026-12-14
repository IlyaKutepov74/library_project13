import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.js';

// Защищённый маршрут: перенаправляет на /login, если пользователь не авторизован.
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
