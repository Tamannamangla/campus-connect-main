import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className='container'>
        <div className='skeleton' style={{ height: 140, borderRadius: 12 }} />
      </main>
    );
  }

  if (!user) {
    return <Navigate to='/login' state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    return (
      <main className='container'>
        <div role='alert' className='alert alert-error'>
          <span>You do not have permission to view this page.</span>
          <Link to='/' className='btn btn-secondary btn-sm'>Back to events</Link>
        </div>
      </main>
    );
  }

  return children;
}
