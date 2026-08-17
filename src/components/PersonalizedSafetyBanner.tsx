import React from "react";
import { ShieldAlert, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { StatusBanner, ConflictsSummary } from "../services/api";

interface PersonalizedSafetyBannerProps {
  banner?: StatusBanner;
  overallStatus?: string;
  conflictsSummary?: ConflictsSummary;
  activeProfileName: string;
}

export const PersonalizedSafetyBanner: React.FC<PersonalizedSafetyBannerProps> = ({
  banner,
  overallStatus,
  conflictsSummary,
  activeProfileName,
}) => {
  if (!banner) return null;

  const getIcon = () => {
    switch (overallStatus) {
      case "NOT_SAFE":
        return <ShieldAlert className="w-8 h-8 text-rose-400 shrink-0" />;
      case "DIETARY_CONFLICT":
        return <AlertTriangle className="w-8 h-8 text-amber-400 shrink-0" />;
      case "INSUFFICIENT_INFO":
        return <HelpCircle className="w-8 h-8 text-slate-400 shrink-0" />;
      case "SAFE_FOR_PROFILE":
      default:
        return <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />;
    }
  };

  return (
    <div
      className={`p-6 rounded-3xl border ${banner.bg_class} backdrop-blur-md shadow-xl transition-all space-y-4 text-left`}
    >
      <div className="flex items-start gap-4">
        {getIcon()}
        <div className="flex-1">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${banner.text_class}`}>
              {banner.header}
            </h2>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-900/60 border border-slate-700/50 text-slate-300">
              Evaluated for: {activeProfileName}
            </span>
          </div>

          <p className="text-sm font-medium text-slate-200 mt-2 leading-relaxed">{banner.subtext}</p>
        </div>
      </div>

      {/* Conflicts Breakdown list if conflicts exist */}
      {conflictsSummary &&
        (conflictsSummary.allergy_conflicts.length > 0 ||
          conflictsSummary.diet_conflicts.length > 0 ||
          conflictsSummary.avoid_list_conflicts.length > 0) && (
          <div className="pt-4 border-t border-slate-700/40 grid sm:grid-cols-3 gap-3 text-xs">
            {conflictsSummary.allergy_conflicts.map((a, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200">
                <span className="font-bold block">🔴 Allergy Conflict</span>
                <span>{a.ingredient}</span> ({a.allergy} • {a.severity})
              </div>
            ))}

            {conflictsSummary.diet_conflicts.map((d, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200">
                <span className="font-bold block">🟠 Diet Plan Conflict</span>
                <span>{d.ingredient}</span> ({d.diet})
              </div>
            ))}

            {conflictsSummary.avoid_list_conflicts.map((av, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200">
                <span className="font-bold block">🟠 Custom Avoid List</span>
                <span>{av.ingredient}</span> (Matches "{av.food}")
              </div>
            ))}
          </div>
        )}
    </div>
  );
};
