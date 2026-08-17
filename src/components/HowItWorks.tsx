import React from 'react';
import { Upload, ScanText, Database, CheckCircle2 } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Upload',
      description: 'Upload a clear photo of the ingredient label from any packaged food product.',
      icon: Upload,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    },
    {
      number: '02',
      title: 'Extract',
      description: 'AI extracts and normalizes the raw ingredient text using optical character recognition.',
      icon: ScanText,
      color: 'bg-teal-50 text-teal-600 border-teal-200',
    },
    {
      number: '03',
      title: 'Analyze',
      description: 'FAISS vector search queries 40+ trusted ingredient safety knowledge profiles.',
      icon: Database,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    },
    {
      number: '04',
      title: 'Understand',
      description: 'Get a simple, clear explanation of allergens, preservatives, and dietary restrictions.',
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-24 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto space-y-3 mb-16">
          <span className="text-xs font-bold text-emerald-600 tracking-widest uppercase bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            TRANSPARENT AI PIPELINE
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How FoodGuard AI Works
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Our multi-stage OCR, RAG vector retrieval, and LLM analysis engine turns complex chemical labels into clear, easy-to-understand health insights.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-slate-50/70 rounded-2xl p-6 border border-slate-200/80 hover:border-emerald-300 hover:shadow-lg transition-all text-left relative group"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-3xl font-black text-slate-300 font-mono group-hover:text-emerald-500 transition-colors">
                    {step.number}
                  </span>
                  <div className={`p-3 rounded-xl border ${step.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {step.title}
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>

                {/* Connecting Line between cards on desktop */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-slate-200 z-10 pointer-events-none" />
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
