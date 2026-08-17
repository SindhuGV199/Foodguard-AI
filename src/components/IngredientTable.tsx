import React, { useState } from 'react';
import { IngredientAnalysisItem } from '../services/api';
import { RiskBadge } from './RiskBadge';
import { Search, Filter } from 'lucide-react';

interface IngredientTableProps {
  analysis: IngredientAnalysisItem[];
}

export const IngredientTable: React.FC<IngredientTableProps> = ({ analysis }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<string>('All');

  const filtered = analysis.filter((item) => {
    // Search filter
    const matchesSearch =
      item.ingredient.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.ai_explanation.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    // Category Tab filter
    if (activeTab === 'All') return true;
    if (activeTab === 'Allergens') return item.status === 'Allergen';
    if (activeTab === 'Concerns') return item.status === 'Potential Concern';
    if (activeTab === 'Dietary') return item.status === 'Dietary Restriction';
    if (activeTab === 'Info')
      return item.status === 'Ingredient Information' || item.status === 'No Specific Concern Identified';

    return true;
  });

  const tabs = [
    { id: 'All', label: 'All Items', count: analysis.length },
    { id: 'Allergens', label: '🔴 Allergens', count: analysis.filter((a) => a.status === 'Allergen').length },
    { id: 'Concerns', label: '🟠 Concerns', count: analysis.filter((a) => a.status === 'Potential Concern').length },
    { id: 'Dietary', label: '🟡 Dietary', count: analysis.filter((a) => a.status === 'Dietary Restriction').length },
    {
      id: 'Info',
      label: '🔵 Informational',
      count: analysis.filter(
        (a) => a.status === 'Ingredient Information' || a.status === 'No Specific Concern Identified'
      ).length,
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-left space-y-6">
      
      {/* Top Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Complete Ingredient Breakdown
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Full tabular list of all scanned ingredients with risk badges and RAG explanations.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search ingredients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === tab.id ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4">Ingredient Name</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">AI Safety Explanation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {filtered.length > 0 ? (
              filtered.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {item.ingredient}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {item.category || 'General Ingredient'}
                  </td>
                  <td className="py-3.5 px-4">
                    <RiskBadge status={item.status} size="sm" />
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 leading-relaxed max-w-md">
                    {item.ai_explanation}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400 text-xs">
                  No ingredients found matching your search filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
