import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CoinIcon } from '@/components/CoinIcon';

const AppRedirect = () => {
  const { user, isLoading } = useAuth();

  // Wait for auth to finish loading before making redirect decisions
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <CoinIcon size="xl" animated />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role - superadmin goes to /superadmin, others to /app/{role}
  if (user.role === 'superadmin') {
    return <Navigate to="/superadmin" replace />;
  }
  
  return <Navigate to={`/app/${user.role}`} replace />;
};

export default AppRedirect;
