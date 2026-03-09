import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CoinIcon } from '@/components/CoinIcon';

type AllowedRole = 'student' | 'teacher' | 'admin' | 'superadmin';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: AllowedRole[];
}

/**
 * ProtectedRoute component that enforces role-based access control.
 * Redirects unauthorized users to their appropriate dashboard based on their actual role.
 * Shows loading state while checking authentication.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Show loading spinner while authentication state is being determined
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <CoinIcon size="xl" animated />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check if user's role is in the allowed roles list
  // Superadmin has access to everything
  const userRole = user.role as AllowedRole;
  const isAuthorized = userRole === 'superadmin' || allowedRoles.includes(userRole);

  // If not authorized, redirect to the user's appropriate dashboard
  if (!isAuthorized) {
    const isSuperAdminOnlyRoute = allowedRoles.length === 1 && allowedRoles[0] === 'superadmin';

    if (isSuperAdminOnlyRoute) {
      const redirectTarget = encodeURIComponent(location.pathname);
      return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;
    }

    const redirectPath = getRedirectPathForRole(userRole);
    return <Navigate to={redirectPath} replace />;
  }

  // User is authorized, render the protected content
  return <>{children}</>;
};

/**
 * Returns the appropriate dashboard path for a given role
 */
function getRedirectPathForRole(role: AllowedRole): string {
  switch (role) {
    case 'student':
      return '/app/student';
    case 'teacher':
      return '/app/teacher';
    case 'admin':
      return '/app/admin';
    case 'superadmin':
      return '/superadmin';
    default:
      return '/login';
  }
}
