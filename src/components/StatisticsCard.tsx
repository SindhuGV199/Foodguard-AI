import React from 'react';
import { Statistics } from '../services/api';
import { ShieldAlert, AlertTriangle, Info, CheckCircle, ListFilter } from 'lucide-react';

interface StatisticsCardProps {
  statistics: Statistics;
}

export const StatisticsCard: React.FC<StatisticsCardProps> = ({ statistics }) => {
  const cards = [
    {
      label: 'Total Detected',
      value: statistics.total,
      icon: ListFilter,
      color: 'bg-slate-50 text-slate-700 border-slate-200',
      badgeColor: 'bg-slate-200 text-slate-800',
    },
    {
      label: 'Allergens',
      value: statistics.allergens,
      icon: ShieldAlert,
      color: statistics.allergens > 0 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-slate-50 text-slate-600 border-slate-200',
      badgeColor: statistics.allergens > 0 ? 'bg-red-200 text-red-900 font-bold' : 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Potential Concerns',
      value: statistics.potential_concerns,
      icon: AlertTriangle,
      color: statistics.potential_concerns > 0 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-slate-50 text-slate-600 border-slate-200',
      badgeColor: statistics.potential_concerns > 0 ? 'bg-amber-200 text-amber-900 font-bold' : 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Dietary Restrictions',
      value: statistics.dietary_restrictions,
      icon: Info,
      color: statistics.dietary_restrictions > 0 ? 'bg-yellow-50 text-yellow-800 border-yellow-200' : 'bg-slate-50 text-slate-600 border-slate-200',
      badgeColor: statistics.dietary_restrictions > 0 ? 'bg-yellow-200 text-yellow-900 font-bold' : 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Informational / Safe',
      value: statistics.informational,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      badgeColor: 'bg-emerald-200 text-emerald-950 font-bold',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`p-4 rounded-2xl border ${card.color} shadow-2xs flex flex-col justify-between transition-all hover:scale-[1.02]`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider opacity-80 truncate">
                {card.label}
              </span>
              <Icon className="w-4 h-4 shrink-0 opacity-70" />
            </div>

            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {card.value}
              </span>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${card.badgeColor}`}>
                {card.value === 1 ? '1 Item' : `${card.value} Items`}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
