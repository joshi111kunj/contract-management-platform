import { ContractStatus } from '@/types/contract';
import { cn } from '@/lib/utils';
import { 
  FileText, 
  CheckCircle2, 
  Send, 
  PenTool, 
  Lock, 
  XCircle 
} from 'lucide-react';

interface StatusBadgeProps {
  status: ContractStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

const statusConfig: Record<ContractStatus, { 
  label: string; 
  className: string;
  icon: React.ComponentType<{ className?: string }>;
}> = {
  created: {
    label: 'Created',
    className: 'bg-muted text-muted-foreground border-muted-foreground/20',
    icon: FileText,
  },
  approved: {
    label: 'Approved',
    className: 'bg-status-approved/10 text-status-approved border-status-approved/30',
    icon: CheckCircle2,
  },
  sent: {
    label: 'Sent',
    className: 'bg-info/10 text-info border-info/30',
    icon: Send,
  },
  signed: {
    label: 'Signed',
    className: 'bg-success/10 text-success border-success/30',
    icon: PenTool,
  },
  locked: {
    label: 'Locked',
    className: 'bg-muted text-muted-foreground border-muted-foreground/20',
    icon: Lock,
  },
  revoked: {
    label: 'Revoked',
    className: 'bg-destructive/10 text-destructive border-destructive/30',
    icon: XCircle,
  },
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-sm gap-1.5',
  lg: 'px-3 py-1.5 text-base gap-2',
};

const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-3.5 w-3.5',
  lg: 'h-4 w-4',
};

export function StatusBadge({ status, size = 'md', showIcon = true }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border transition-smooth',
        config.className,
        sizeClasses[size]
      )}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {config.label}
    </span>
  );
}
