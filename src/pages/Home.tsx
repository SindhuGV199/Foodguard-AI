import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";
import { UploadCard } from "../components/UploadCard";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { PersonalizedSafetyBanner } from "../components/PersonalizedSafetyBanner";
import { SummaryCard } from "../components/SummaryCard";
import { AllergenCard } from "../components/AllergenCard";
import { StatisticsCard } from "../components/StatisticsCard";
import { IngredientCard } from "../components/IngredientCard";
import { IngredientTable } from "../components/IngredientTable";
import { ExtractedTextAccordion } from "../components/ExtractedTextAccordion";
import { Disclaimer } from "../components/Disclaimer";
import { analyzeLabelImage, AnalyzeResponse } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { RefreshCw, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Users } from "lucide-react";
import { motion } from "motion/react";

export const Home: React.FC = () => {
  const { demoUserId, setDemoUser, activeProfileName } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scrollToUpload = () => {
    const el = document.getElementById("upload-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById("how-it-works");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAnalyze = async (file?: File, base64Data?: string, sampleText?: string) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await analyzeLabelImage(file, base64Data, sampleText, demoUserId || undefined);
      setAnalysisResult(result);

      setTimeout(() => {
        const resultsEl = document.getElementById("results-dashboard");
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setErrorMessage(err.message || "Failed to analyze label image. Please try again with a clearer image.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAnalysisResult(null);
    setErrorMessage(null);
    scrollToUpload();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased flex flex-col">
      {/* Loading Overlay */}
      <LoadingOverlay isVisible={isLoading} />

      {/* Main Container */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero onScanClick={scrollToUpload} onHowItWorksClick={scrollToHowItWorks} />

        {/* How It Works Section */}
        <HowItWorks />

        {/* Scanner Container */}
        <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Test Profile Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Active Test Profile for Safety Evaluation</div>
                <div className="text-xs text-slate-400">
                  Current Profile: <span className="text-emerald-400 font-bold">{activeProfileName}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setDemoUser(1);
                  if (analysisResult) handleAnalyze(undefined, undefined, analysisResult.extracted_text);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  demoUserId === 1
                    ? "bg-rose-500/20 border-rose-500 text-rose-300"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                User 1 (Allergic)
              </button>
              <button
                onClick={() => {
                  setDemoUser(2);
                  if (analysisResult) handleAnalyze(undefined, undefined, analysisResult.extracted_text);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                  demoUserId === 2
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                    : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
                }`}
              >
                User 2 (Standard)
              </button>
            </div>
          </div>

          <Disclaimer />

          {/* Upload Card */}
          <UploadCard onAnalyze={handleAnalyze} isLoading={isLoading} />

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-medium">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* Results Dashboard Section */}
          {analysisResult && analysisResult.success && (
            <motion.div
              id="results-dashboard"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="pt-8 space-y-8 border-t border-slate-800"
            >
              {/* Reset Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 text-white p-6 rounded-3xl shadow-xl">
                <div>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ANALYSIS COMPLETE
                  </span>
                  <h2 className="text-2xl font-extrabold text-white mt-1">
                    Ingredient Label Analysis Report
                  </h2>
                </div>

                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Scan Another Label</span>
                </button>
              </div>

              {/* Personalized Safety Banner */}
              <PersonalizedSafetyBanner
                banner={analysisResult.status_banner}
                overallStatus={analysisResult.overall_status}
                conflictsSummary={analysisResult.conflicts_summary}
                activeProfileName={activeProfileName}
              />

              {/* Statistics Overview */}
              <StatisticsCard statistics={analysisResult.statistics} />

              {/* Major Allergen Warning Card */}
              <AllergenCard analysis={analysisResult.analysis} />

              {/* Executive Summary Card */}
              <SummaryCard summary={analysisResult.summary} />

              {/* Responsive Two-Column Layout */}
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      Detailed Ingredient Analysis Cards
                    </h3>
                    <span className="text-xs font-medium text-slate-400">
                      Showing {analysisResult.analysis.length} Items
                    </span>
                  </div>

                  <div className="grid gap-4">
                    {analysisResult.analysis.map((item, idx) => (
                      <IngredientCard key={idx} item={item} />
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                  <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 shadow-lg space-y-4 text-left">
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      Risk Level Distribution
                    </h4>

                    <div className="space-y-2 text-xs">
                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
                        <span className="font-bold text-rose-300">🔴 Major Allergens</span>
                        <span className="font-mono font-bold text-rose-200 bg-rose-500/30 px-2.5 py-0.5 rounded-full">
                          {analysisResult.statistics.allergens}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                        <span className="font-bold text-amber-300">🟠 Potential Concerns</span>
                        <span className="font-mono font-bold text-amber-200 bg-amber-500/30 px-2.5 py-0.5 rounded-full">
                          {analysisResult.statistics.potential_concerns}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-between">
                        <span className="font-bold text-yellow-300">🟡 Dietary Restrictions</span>
                        <span className="font-mono font-bold text-yellow-200 bg-yellow-500/30 px-2.5 py-0.5 rounded-full">
                          {analysisResult.statistics.dietary_restrictions}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                        <span className="font-bold text-emerald-300">🟢 Informational / Safe</span>
                        <span className="font-mono font-bold text-emerald-200 bg-emerald-500/30 px-2.5 py-0.5 rounded-full">
                          {analysisResult.statistics.informational}
                        </span>
                      </div>
                    </div>
                  </div>

                  <ExtractedTextAccordion extractedText={analysisResult.extracted_text} />
                </div>
              </div>

              <IngredientTable analysis={analysisResult.analysis} />
            </motion.div>
          )}
        </section>
      </main>
    </div>
  );
};
