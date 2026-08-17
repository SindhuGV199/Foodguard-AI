import React from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle2, ShieldAlert } from 'lucide-react';

interface RiskBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ status, size = 'md' }) => {
  const normStatus = status?.trim() || 'No Specific Concern Identified';

  let config = {
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
    label: '🟢 No Specific Concern Identified',
  };

  if (normStatus.includes('Allergen')) {
    config = {
      bg: 'bg-red-50 text-red-700 border-red-200',
      icon: ShieldAlert,
      label: '🔴 Allergen',
    };
  } else if (normStatus.includes('Potential Concern')) {
    config = {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: AlertTriangle,
      label: '🟠 Potential Concern',
    };
  } else if (normStatus.includes('Dietary Restriction') || normStatus.includes('Dietary')) {
    config = {
      bg: 'bg-yellow-50 text-yellow-800 border-yellow-200',
      icon: AlertCircle,
      label: '🟡 Dietary Restriction',
    };
  } else if (normStatus.includes('Ingredient Information') || normStatus.includes('Info')) {
    config = {
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Info,
      label: '🔵 Ingredient Information',
    };
  }

  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'px-2.5 py-0.5 text-xs gap-1.5',
    md: 'px-3 py-1 text-xs sm:text-sm gap-1.5 font-medium',
    lg: 'px-4 py-1.5 text-sm gap-2 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${sizeClasses[size]} transition-colors`}
    >
      <IconComponent className="w-3.5 h-3.5 shrink-0" />
      <span>{config.label}</span>
    </span>
  );
};
