import React, { useState } from 'react';
import { IngredientAnalysisItem } from '../services/api';
import { RiskBadge } from './RiskBadge';
import { ChevronDown, ChevronUp, Database, HelpCircle, Info, Sparkles } from 'lucide-react';

interface IngredientCardProps {
  item: IngredientAnalysisItem;
}

export const IngredientCard: React.FC<IngredientCardProps> = ({ item }) => {
  const [showRAGContext, setShowRAGContext] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-300 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between">
      
      {/* Top Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="text-lg font-extrabold text-slate-900 tracking-tight">
              {item.ingredient}
            </h4>
            {item.matched_ingredient && item.matched_ingredient.toLowerCase() !== item.ingredient.toLowerCase() && (
              <span className="text-xs font-medium text-slate-500">
                Matched vector: <strong className="text-slate-700">{item.matched_ingredient}</strong>
              </span>
            )}
          </div>

          <RiskBadge status={item.status} size="sm" />
        </div>

        {/* Category Pill */}
        <div className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
          Category: {item.category || 'General Ingredient'}
        </div>

        {/* Details Grid */}
        <div className="space-y-2.5 pt-2 text-xs sm:text-sm">
          
          {/* What it is */}
          <div>
            <span className="font-bold text-slate-900 block mb-0.5">What it is:</span>
            <p className="text-slate-600 leading-relaxed">{item.description}</p>
          </div>

          {/* Why it is used */}
          <div>
            <span className="font-bold text-slate-900 block mb-0.5">Why it is used:</span>
            <p className="text-slate-600 leading-relaxed">{item.common_use}</p>
          </div>

          {/* Why you may want to know / Potential concern */}
          {item.potential_concern && item.potential_concern !== 'None identified' && (
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <span className="font-bold text-amber-950 block mb-0.5">Why you may want to know about it:</span>
              <p className="text-amber-900/90 leading-relaxed">{item.potential_concern}</p>
            </div>
          )}

          {/* AI Explanation Box */}
          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100 space-y-1">
            <span className="font-bold text-emerald-950 text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              AI Explanation
            </span>
            <p className="text-emerald-900 text-xs sm:text-sm leading-relaxed">
              {item.ai_explanation}
            </p>
          </div>

        </div>
      </div>

      {/* RAG Context Collapsible Footer */}
      {item.retrieved_context && item.retrieved_context.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={() => setShowRAGContext(!showRAGContext)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Retrieved from knowledge base</span>
            {showRAGContext ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showRAGContext && (
            <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700 leading-relaxed space-y-1">
              {item.retrieved_context.map((ctx, idx) => (
                <p key={idx}>{ctx}</p>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
