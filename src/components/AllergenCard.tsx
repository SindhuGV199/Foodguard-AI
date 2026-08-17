import React from 'react';
import { IngredientAnalysisItem } from '../services/api';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

interface AllergenCardProps {
  analysis: IngredientAnalysisItem[];
}

export const AllergenCard: React.FC<AllergenCardProps> = ({ analysis }) => {
  const allergens = analysis.filter((a) => a.status === 'Allergen');

  if (allergens.length === 0) {
    return null;
  }

  // Helper emoji map for major food allergens
  const getAllergenEmoji = (name: string): string => {
    const lower = name.toLowerCase();
    if (lower.includes('wheat') || lower.includes('gluten')) return '🌾';
    if (lower.includes('milk') || lower.includes('dairy') || lower.includes('casein') || lower.includes('whey')) return '🥛';
    if (lower.includes('soy') || lower.includes('lecithin')) return '🌱';
    if (lower.includes('peanut')) return '🥜';
    if (lower.includes('nut') || lower.includes('almond') || lower.includes('cashew')) return '🌰';
    if (lower.includes('egg') || lower.includes('albumin')) return '🥚';
    if (lower.includes('fish')) return '🐟';
    if (lower.includes('shellfish') || lower.includes('shrimp') || lower.includes('crab')) return '🦐';
    if (lower.includes('sesame')) return '🪹';
    return '⚠️';
  };

  return (
    <div className="w-full bg-red-50/90 border border-red-200/90 rounded-3xl p-6 shadow-sm text-left">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-red-100 text-red-700 shrink-0">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-red-950 flex items-center gap-2">
            ALLERGEN ALERT DETECTED
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-red-200 text-red-900">
              {allergens.length} Major Allergen{allergens.length > 1 ? 's' : ''}
            </span>
          </h3>
          <p className="text-xs text-red-800">
            The following ingredients contain major food allergens recognized by international health authorities.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
        {allergens.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-white border border-red-200 shadow-2xs flex items-start gap-3"
          >
            <span className="text-2xl shrink-0">{getAllergenEmoji(item.ingredient)}</span>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 truncate">
                {item.ingredient}
              </h4>
              <p className="text-xs text-red-700 font-semibold">
                Category: {item.category}
              </p>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                {item.potential_concern || item.ai_explanation}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
