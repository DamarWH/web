// src/components/ProtectedRoute.jsx
import { Navigate, useLocation } from'react-router-dom';
import { jwtDecode } from'jwt-decode';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const location = useLocation();
  const token = localStorage.getItem('token');

  // Check 1: No token - redirect to login with return path
  if (!token) {
    return <Navigate to="/login"state={{ from: location.pathname }} replace />;
  }

  let userRole ='user';

  // Check 2: Verify token validity
  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000;

    userRole = decoded.role || decoded.user_role ||'user';

    // Token expired - clear and redirect
    if (decoded.exp && decoded.exp < currentTime) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('user_id');
      localStorage.removeItem('user_email');
      localStorage.removeItem('role');
      return <Navigate to="/login"state={{ from: location.pathname }} replace />;
    }
  } catch (err) {
    // Invalid token - clear and redirect
    console.error('Invalid token:', err);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login"state={{ from: location.pathname }} replace />;
  }

  // Check 3: Admin-only route
  if (requireAdmin && userRole !=='admin') {
    return <Navigate to="/"replace />;
  }

  // All checks passed - render protected content
  return children;
}