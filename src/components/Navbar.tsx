import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Salad, Sparkles, User, LogOut, Users, ShieldAlert, History, LayoutDashboard, SlidersHorizontal } from "lucide-react";

interface NavbarProps {
  onOpenAuth: (mode: "login" | "register") => void;
  onOpenOnboarding: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onOpenOnboarding }) => {
  const { user, demoUserId, setDemoUser, logout, activeProfileName } = useAuth();
  const location = useLocation();
  const [showDemoDropdown, setShowDemoDropdown] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-950/10 bg-slate-900/90 backdrop-blur-md text-slate-100 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/20">
            <Salad className="w-5 h-5 font-bold" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              FoodGuard <span className="text-emerald-400 font-extrabold">AI</span>
            </span>
            <p className="text-[10px] font-medium text-emerald-400 tracking-wider uppercase hidden sm:block">
              AI Food Ingredient Risk Checker
            </p>
          </div>
        </Link>

        {/* Center: Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            to="/"
            className={`transition-colors ${isActive("/") ? "text-emerald-400 font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            Home
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 transition-colors ${isActive("/dashboard") ? "text-emerald-400 font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/scan"
            className={`flex items-center gap-1.5 transition-colors ${isActive("/scan") ? "text-emerald-400 font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Scan Label</span>
          </Link>

          <Link
            to="/history"
            className={`flex items-center gap-1.5 transition-colors ${isActive("/history") ? "text-emerald-400 font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            <History className="w-4 h-4" />
            <span>Scan History</span>
          </Link>

          <Link
            to="/profile"
            className={`flex items-center gap-1.5 transition-colors ${isActive("/profile") ? "text-emerald-400 font-semibold" : "text-slate-300 hover:text-white"}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>My Profile</span>
          </Link>
        </nav>

        {/* Right Controls: Demo Switcher & Auth */}
        <div className="flex items-center gap-3">
          {/* Multi-User Profile Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowDemoDropdown(!showDemoDropdown)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-all"
              title="Switch demo profile to test personalized AI safety rules"
            >
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              <span className="max-w-[140px] truncate hidden sm:inline">{activeProfileName}</span>
            </button>

            {showDemoDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 py-2 border-b border-slate-800">
                  Switch Test Profile
                </div>

                <button
                  onClick={() => {
                    setDemoUser(1);
                    setShowDemoDropdown(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                    demoUserId === 1 ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "hover:bg-slate-800 text-slate-300"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">User 1: Alex Rivera</div>
                    <div className="text-[10px] text-slate-400">Allergies: Peanut, Milk, Soy • Vegan</div>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">Allergic</span>
                </button>

                <button
                  onClick={() => {
                    setDemoUser(2);
                    setShowDemoDropdown(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex items-center justify-between mt-1 ${
                    demoUserId === 2 ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "hover:bg-slate-800 text-slate-300"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-white">User 2: Jordan Lee</div>
                    <div className="text-[10px] text-slate-400">No saved allergies • Balanced Diet</div>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Standard</span>
                </button>

                {user && (
                  <button
                    onClick={() => {
                      setDemoUser(null);
                      setShowDemoDropdown(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex items-center justify-between mt-1 ${
                      demoUserId === null ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "hover:bg-slate-800 text-slate-300"
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-white">Logged-in: {user.name}</div>
                      <div className="text-[10px] text-slate-400">Custom saved profile</div>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* User Sign In / Profile */}
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={logout}
                className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth("login")}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth("register")}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
