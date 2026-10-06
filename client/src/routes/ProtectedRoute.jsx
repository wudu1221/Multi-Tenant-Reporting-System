import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect unauthorized users to their default dashboard based on role
    const roleRedirects = {
      SUPER_ADMIN: '/super-admin/dashboard',
      SUPER_MANAGER: '/super-manager/dashboard',
      ADMIN: '/admin/dashboard',
      MANAGER: '/manager/dashboard',
      STAFF: '/staff/dashboard',
        CENTER_ADMIN: '/admin/dashboard',
    };
    return <Navigate to={roleRedirects[user.role] || '/login'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;