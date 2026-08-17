import React from 'react';
import { Sparkles, ShieldCheck, CheckCircle } from 'lucide-react';

interface SummaryCardProps {
  summary: string;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ summary }) => {
  return (
    <div className="w-full bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl text-left relative overflow-hidden">
      
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            AI EXECUTIVE SAFETY SUMMARY
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-extrabold text-white">
          Product Ingredient Overview
        </h3>

        <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal pt-1">
          {summary}
        </p>

        <div className="pt-4 border-t border-emerald-800/60 flex items-center gap-2 text-xs text-emerald-300 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Verified against 40+ structured ingredient vector profiles using RAG search.</span>
        </div>
      </div>
    </div>
  );
};
