import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2, Loader2, Circle } from 'lucide-react';
import { motion } from 'motion/react';

interface LoadingOverlayProps {
  isVisible: boolean;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ isVisible }) => {
  const [step, setStep] = useState<number>(0);

  useEffect(() => {
    if (!isVisible) {
      setStep(0);
      return;
    }

    const timer1 = setTimeout(() => setStep(1), 800);
    const timer2 = setTimeout(() => setStep(2), 2000);
    const timer3 = setTimeout(() => setStep(3), 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  const stepsList = [
    'Processing image & enhancing contrast',
    'Extracting ingredient text with OCR',
    'Searching FAISS vector database',
    'Generating AI explanation & risk badges',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 border border-emerald-100 shadow-2xl text-center space-y-6"
      >
        {/* Animated Icon Header */}
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-75" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
        </div>

        <div>
          <h3 className="text-xl font-extrabold text-slate-900">
            Analyzing your food label...
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Running multi-layer OCR, RAG vector retrieval, and LLM classification
          </p>
        </div>

        {/* Steps Progress List */}
        <div className="space-y-3.5 text-left bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
          {stepsList.map((stepText, idx) => {
            const isCompleted = step > idx;
            const isCurrent = step === idx;

            return (
              <div key={idx} className="flex items-center gap-3 text-xs sm:text-sm font-medium">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-5 h-5 text-teal-600 animate-spin shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                )}

                <span
                  className={
                    isCompleted
                      ? 'text-emerald-950 font-semibold line-through decoration-emerald-500/50'
                      : isCurrent
                      ? 'text-teal-900 font-bold'
                      : 'text-slate-400'
                  }
                >
                  {stepText}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
