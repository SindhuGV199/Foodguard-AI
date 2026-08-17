import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const Disclaimer: React.FC = () => {
  return (
    <div className="w-full bg-amber-50/90 border border-amber-200/80 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div className="flex items-start gap-3.5">
        <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="text-xs sm:text-sm text-amber-900/90 leading-relaxed">
          <span className="font-semibold text-amber-950 block mb-0.5">Important Health Notice & Disclaimer:</span>
          This tool is for informational purposes only and is not medical advice. Always check the product packaging and consult a qualified healthcare professional for allergy, medical, or severe dietary concerns.
        </div>
      </div>
    </div>
  );
};
