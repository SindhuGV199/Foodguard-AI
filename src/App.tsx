import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { AuthModal } from "./components/AuthModals";
import { OnboardingModal } from "./components/OnboardingModal";
import { Home } from "./pages/Home";
import { Dashboard } from "./pages/Dashboard";
import { ScanPage } from "./pages/Scan";
import { HistoryPage } from "./pages/HistoryPage";
import { ProfilePage } from "./pages/ProfilePage";

export default function App() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const handleOpenAuth = (mode: "login" | "register") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
          <Navbar
            onOpenAuth={handleOpenAuth}
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/scan" element={<ScanPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Routes>
          </main>

          <footer className="bg-slate-900 border-t border-slate-800 py-8 text-center text-xs text-slate-400 mt-12">
            <div className="max-w-7xl mx-auto px-4 space-y-2">
              <p className="font-semibold text-slate-200">
                FoodGuard AI – AI Food Ingredient Risk Checker & Safety Engine
              </p>
              <p className="max-w-2xl mx-auto text-slate-500">
                Powered by React, Vite, SQLite Database, FAISS RAG Vector Retrieval, and Gemini AI. For educational use only. Always verify product packaging.
              </p>
            </div>
          </footer>

          {/* Modals */}
          <AuthModal
            isOpen={authModalOpen}
            initialMode={authMode}
            onClose={() => setAuthModalOpen(false)}
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />

          <OnboardingModal
            isOpen={onboardingOpen}
            onClose={() => setOnboardingOpen(false)}
            onComplete={() => {
              setOnboardingOpen(false);
              window.location.href = "/dashboard";
            }}
          />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
