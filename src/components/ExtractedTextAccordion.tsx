import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileText, Copy, Check } from 'lucide-react';

interface ExtractedTextAccordionProps {
  extractedText: string;
}

export const ExtractedTextAccordion: React.FC<ExtractedTextAccordionProps> = ({ extractedText }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between bg-slate-50/50 hover:bg-slate-100/60 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-slate-500" />
          <span className="text-sm font-bold text-slate-800">
            View original extracted OCR text
          </span>
        </div>

        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>

      {isOpen && (
        <div className="p-6 bg-slate-900 text-slate-200 font-mono text-xs leading-relaxed space-y-3 relative">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-[10px] uppercase font-bold text-slate-400">RAW OCR TEXT OUTPUT</span>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <p className="whitespace-pre-wrap font-mono text-emerald-300/90">
            {extractedText || 'No OCR text extracted.'}
          </p>
        </div>
      )}
    </div>
  );
};
