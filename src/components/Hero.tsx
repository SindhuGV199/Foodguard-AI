import React from 'react';
import { Sparkles, ShieldCheck, ArrowRight, Scan, Search, FileText } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onScanClick: () => void;
  onHowItWorksClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onScanClick, onHowItWorksClick }) => {
  return (
    <section className="relative overflow-hidden py-12 sm:py-20 lg:py-24 bg-gradient-to-b from-emerald-50/60 via-emerald-50/20 to-white">
      {/* Background Subtle Mesh / Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-emerald-200/20 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 text-left space-y-6">
            
            {/* Small Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-semibold tracking-wide uppercase shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>AI-POWERED FOOD SAFETY</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Understand What's <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
                Really Inside Your Food.
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Scan an ingredient label and let AI identify allergens, dietary concerns, and unfamiliar chemical additives in seconds with RAG vector search.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onScanClick}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base shadow-lg shadow-emerald-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Scan className="w-5 h-5" />
                <span>Scan Food Label</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>

              <button
                onClick={onHowItWorksClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base border border-slate-200 shadow-xs transition-all hover:border-slate-300 cursor-pointer"
              >
                <span>How It Works</span>
              </button>
            </div>

            {/* Trust Markers */}
            <div className="pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-6 text-xs text-slate-5-0 font-medium text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>40+ Verified Ingredient Vectors</span>
              </div>
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-teal-600" />
                <span>FAISS RAG Knowledge Retrieval</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Instant Allergen & Risk Alert</span>
              </div>
            </div>

          </div>

          {/* Right Visual Illustration Column */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative mx-auto max-w-md"
            >
              {/* Glass Card Backdrop */}
              <div className="bg-white/90 rounded-3xl p-6 border border-emerald-100 shadow-2xl shadow-emerald-950/10 backdrop-blur-xl relative overflow-hidden">
                
                {/* Simulated Food Label Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">OCR SCANNER READY</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-md">
                    FOODGUARD AI
                  </span>
                </div>

                {/* Simulated Scanned Food Package Card */}
                <div className="bg-slate-900 rounded-2xl p-5 text-white space-y-4 shadow-inner relative overflow-hidden">
                  
                  {/* Laser Scan Line effect */}
                  <motion.div
                    animate={{ y: [0, 160, 0] }}
                    transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                    className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399]"
                  />

                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                    NUTRITION & INGREDIENTS
                  </div>

                  <p className="text-xs font-mono text-slate-300 leading-relaxed opacity-90">
                    INGREDIENTS: Enriched Wheat Flour, Sugar, Palm Oil, <span className="bg-red-500/30 text-red-300 font-bold px-1 rounded border border-red-500/50">Milk Solids</span>, <span className="bg-red-500/30 text-red-300 font-bold px-1 rounded border border-red-500/50">Soy Lecithin</span>, <span className="bg-amber-500/30 text-amber-200 font-bold px-1 rounded border border-amber-500/50">Sodium Benzoate</span>, Citric Acid, <span className="bg-amber-500/30 text-amber-200 font-bold px-1 rounded border border-amber-500/50">Red 40</span>.
                  </p>

                  {/* AI Floating Badges */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-red-500/20 text-red-300 border border-red-500/40 px-2.5 py-1 rounded-lg">
                      🔴 Milk & Soy Allergen
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-lg">
                      🟠 Preservative Alert
                    </span>
                  </div>
                </div>

                {/* AI RAG Live Analysis Box */}
                <div className="mt-4 bg-emerald-50/80 rounded-2xl p-4 border border-emerald-200/80 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      RAG Vector Match
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      98.4% Confidence
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900/80">
                    Retrieved safety profile for <strong className="text-emerald-950">Sodium Benzoate</strong>: Synthetic preservative requiring caution when combined with Vitamin C.
                  </p>
                </div>

              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};
