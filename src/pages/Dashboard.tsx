import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getHistory, HistoryItem } from "../services/api";
import {
  ShieldAlert,
  Sparkles,
  Utensils,
  History,
  SlidersHorizontal,
  ArrowRight,
  AlertTriangle,
  CheckCircle,
  Plus,
} from "lucide-react";

export const Dashboard: React.FC = () => {
  const { user, profile, activeProfileName, demoUserId, setDemoUser } = useAuth();
  const [recentScans, setRecentScans] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  useEffect(() => {
    async function fetchScans() {
      if (user) {
        setLoadingHistory(true);
        try {
          const list = await getHistory();
          setRecentScans(list.slice(0, 5));
        } catch (e) {
          console.error("Failed to load scan history:", e);
        } finally {
          setLoadingHistory(false);
        }
      }
    }
    fetchScans();
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/80 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Personalized Food Safety Hub
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome, {user ? user.name : "FoodGuard User"}
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Active Evaluation Profile:{" "}
              <span className="text-emerald-400 font-semibold">{activeProfileName}</span>
            </p>
          </div>

          <Link
            to="/scan"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            <span>Scan Food Label Now</span>
          </Link>
        </div>
      </div>

      {/* Demo Multi-User Switcher Alert */}
      <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-300">Test Multi-User Safety Engine</div>
            <div className="text-xs text-slate-400">
              Toggle between User 1 (Allergic) & User 2 (Standard) to see instant profile personalization on the same label.
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setDemoUser(1)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
              demoUserId === 1
                ? "bg-rose-500/20 border-rose-500 text-rose-300"
                : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"
            }`}
          >
            User 1 (Allergic)
          </button>
          <button
            onClick={() => setDemoUser(2)}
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

      {/* Profile Overview Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Card 1: Saved Allergies */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-rose-400 font-bold">
                <ShieldAlert className="w-5 h-5" />
                <span>Saved Allergies</span>
              </div>
              <Link to="/profile" className="text-xs text-slate-400 hover:text-emerald-400">
                Edit
              </Link>
            </div>

            <div className="space-y-2">
              {profile && profile.allergies.length > 0 ? (
                profile.allergies.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl text-xs border border-slate-700/50"
                  >
                    <span className="font-semibold text-white">{a.allergy_name}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        a.severity === "Severe"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : a.severity === "Moderate"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                      }`}
                    >
                      {a.severity}
                    </span>
                  </div>
                ))
              ) : demoUserId === 1 ? (
                <>
                  <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl text-xs border border-slate-700/50">
                    <span className="font-semibold text-white">Peanut</span>
                    <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Severe
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl text-xs border border-slate-700/50">
                    <span className="font-semibold text-white">Milk</span>
                    <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      Severe
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-slate-800/60 rounded-xl text-xs border border-slate-700/50">
                    <span className="font-semibold text-white">Soy</span>
                    <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Moderate
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-slate-500 italic py-2">No saved allergies recorded for this profile.</p>
              )}
            </div>
          </div>

          <Link
            to="/profile"
            className="mt-4 pt-4 border-t border-slate-800/80 text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Manage Allergies
          </Link>
        </div>

        {/* Card 2: Active Diet Plan */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-emerald-400 font-bold">
                <Utensils className="w-5 h-5" />
                <span>Active Diet Plan</span>
              </div>
              <Link to="/profile" className="text-xs text-slate-400 hover:text-emerald-400">
                Edit
              </Link>
            </div>

            <div className="space-y-2">
              {profile && profile.diets.length > 0 ? (
                profile.diets.map((d, i) => (
                  <div key={i} className="p-3 bg-slate-800/60 rounded-xl text-xs font-semibold text-white border border-slate-700/50 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{d.diet_name}</span>
                  </div>
                ))
              ) : demoUserId === 1 ? (
                <div className="p-3 bg-slate-800/60 rounded-xl text-xs font-semibold text-white border border-slate-700/50 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Vegan</span>
                </div>
              ) : (
                <div className="p-3 bg-slate-800/60 rounded-xl text-xs font-semibold text-white border border-slate-700/50 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Balanced Diet</span>
                </div>
              )}
            </div>
          </div>

          <Link
            to="/profile"
            className="mt-4 pt-4 border-t border-slate-800/80 text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
          >
            Change Diet Plan <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Card 3: Custom Foods to Avoid */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold">
                <AlertTriangle className="w-5 h-5" />
                <span>Custom Avoid List</span>
              </div>
              <Link to="/profile" className="text-xs text-slate-400 hover:text-emerald-400">
                Edit
              </Link>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {profile && profile.food_preferences.length > 0 ? (
                profile.food_preferences.map((p, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium"
                  >
                    {p.food_name}
                  </span>
                ))
              ) : demoUserId === 1 ? (
                <>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium">
                    Palm Oil
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium">
                    High Fructose Corn Syrup
                  </span>
                </>
              ) : (
                <p className="text-xs text-slate-500 italic py-2">No custom ingredients added to avoid list.</p>
              )}
            </div>
          </div>

          <Link
            to="/profile"
            className="mt-4 pt-4 border-t border-slate-800/80 text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Avoid Food
          </Link>
        </div>
      </div>

      {/* Recent Scans Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5 text-white font-bold">
            <History className="w-5 h-5 text-emerald-400" />
            <span>Recent Food Label Scans</span>
          </div>
          <Link to="/history" className="text-xs text-emerald-400 hover:underline font-semibold flex items-center gap-1">
            View All Scan History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingHistory ? (
          <div className="py-8 text-center text-xs text-slate-500">Loading recent scan records...</div>
        ) : recentScans.length > 0 ? (
          <div className="divide-y divide-slate-800">
            {recentScans.map((scan) => (
              <div key={scan.id} className="py-3.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-200">
                    {scan.ingredients_detected?.slice(0, 4).join(", ") || "Food Label Scan"}...
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(scan.created_at).toLocaleDateString()} • {scan.ingredients_detected?.length || 0} ingredients
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                    scan.overall_result === "NOT_SAFE"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : scan.overall_result === "DIETARY_CONFLICT"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {scan.overall_result === "NOT_SAFE"
                    ? "🔴 Not Safe"
                    : scan.overall_result === "DIETARY_CONFLICT"
                    ? "🟠 Dietary Conflict"
                    : "🟢 Safe for Profile"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 text-xs space-y-3">
            <p>No saved scans found in your history.</p>
            <Link
              to="/scan"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
            >
              Scan Your First Food Label
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
