import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children }) => {
  try {
    const { isAuthenticated, loading, user } = useAuth();
  
    console.log('ProtectedRoute - isAuthenticated:', isAuthenticated);
    console.log('ProtectedRoute - loading:', loading);
    console.log('ProtectedRoute - user:', user);

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="spinner"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      console.log('Redirecting to login - not authenticated');
      return <Navigate to="/login" replace />;
    }

    return children;
  } catch (error) {
    console.error('Auth context error:', error);
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;



