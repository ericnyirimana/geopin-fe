import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import type { UserRole } from '../../types';

interface RoleGuardProps {
  roles: UserRole[];
  children: React.ReactNode;
  fallback?: string;
}

export function RoleGuard({ roles, children, fallback = '/dashboard' }: RoleGuardProps) {
  const user = useAuthStore(s => s.user);
  if (!user || !roles.includes(user.role)) return <Navigate to={fallback} replace />;
  return <>{children}</>;
}
