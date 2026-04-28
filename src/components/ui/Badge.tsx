import clsx from 'clsx';

type Color = 'blue' | 'green' | 'yellow' | 'red' | 'slate' | 'purple';

interface BadgeProps {
  children: React.ReactNode;
  color?: Color;
  className?: string;
}

const colors: Record<Color, string> = {
  blue:   'bg-blue-100 text-blue-700',
  green:  'bg-green-100 text-green-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  red:    'bg-red-100 text-red-700',
  slate:  'bg-slate-100 text-slate-600',
  purple: 'bg-purple-100 text-purple-700',
};

export function Badge({ children, color = 'slate', className }: BadgeProps) {
  return (
    <span className={clsx(
      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
      colors[color],
      className
    )}>
      {children}
    </span>
  );
}

export function roleBadge(role: string) {
  const map: Record<string, Color> = {
    super_admin: 'purple',
    org_admin: 'blue',
    end_user: 'slate',
  };
  return <Badge color={map[role] ?? 'slate'}>{role.replace('_', ' ')}</Badge>;
}

export function statusBadge(status: string) {
  const map: Record<string, Color> = {
    active: 'green',
    suspended: 'red',
    deleted: 'slate',
  };
  return <Badge color={map[status] ?? 'slate'}>{status}</Badge>;
}
