import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getHistory, deleteHistory, getHistoryDetail, HistoryItem } from "../services/api";
import { PersonalizedSafetyBanner } from "../components/PersonalizedSafetyBanner";
import { IngredientTable } from "../components/IngredientTable";
import { History, Trash2, Eye, Filter, Calendar, X, Sparkles, CheckCircle, ShieldAlert, AlertTriangle } from "lucide-react";

export const HistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedScan, setSelectedScan] = useState<HistoryItem | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  const fetchHistoryData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getHistory();
      setHistoryList(data);
    } catch (e) {
      console.error("Failed to load history:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, [user]);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this scan from your history?")) {
      try {
        await deleteHistory(id);
        setHistoryList(historyList.filter((item) => item.id !== id));
        if (selectedScan?.id === id) setSelectedScan(null);
      } catch (err) {
        console.error("Failed to delete history item:", err);
      }
    }
  };

  const handleOpenDetail = async (id: number) => {
    setLoadingDetail(true);
    try {
      const detail = await getHistoryDetail(id);
      setSelectedScan(detail);
    } catch (e) {
      console.error("Failed to load scan details:", e);
    } finally {
      setLoadingDetail(false);
    }
  };

  const filteredList = historyList.filter((item) => {
    if (filter === "ALL") return true;
    return item.overall_result === filter;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <History className="w-3.5 h-3.5" /> Food Label Scan History
          </div>
          <h1 className="text-3xl font-extrabold text-white">Your Past Food Label Scans</h1>
          <p className="text-slate-400 text-sm mt-1">
            Review past safety evaluations, extracted ingredients, and allergen alerts.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "ALL" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            All ({historyList.length})
          </button>
          <button
            onClick={() => setFilter("NOT_SAFE")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "NOT_SAFE" ? "bg-rose-500 text-white font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            🔴 Not Safe
          </button>
          <button
            onClick={() => setFilter("DIETARY_CONFLICT")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "DIETARY_CONFLICT" ? "bg-amber-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            🟠 Dietary Conflict
          </button>
          <button
            onClick={() => setFilter("SAFE_FOR_PROFILE")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === "SAFE_FOR_PROFILE" ? "bg-emerald-500 text-slate-950 font-bold" : "text-slate-400 hover:text-white"
            }`}
          >
            🟢 Safe
          </button>
        </div>
      </div>

      {!user ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <History className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-xl font-bold text-white">Sign In to Save & View Scan History</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Log in or create a FoodGuard AI account to automatically store and track all your packaged food scans across devices.
          </p>
        </div>
      ) : loading ? (
        <div className="py-16 text-center text-slate-500 text-sm">Loading your scan history...</div>
      ) : filteredList.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <History className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-xl font-bold text-white">No Scan Records Found</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            No past scans match your selected filter criteria. Scan a food product label to add records to your database.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((scan) => (
            <div
              key={scan.id}
              onClick={() => handleOpenDetail(scan.id)}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-lg hover:shadow-2xl transition-all cursor-pointer group flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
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

                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(scan.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-white text-sm line-clamp-2">
                    {scan.ingredients_detected?.slice(0, 5).join(", ") || "Food Label Scan"}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    {scan.ingredients_detected?.length || 0} parsed ingredients
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                <span className="text-emerald-400 font-semibold flex items-center gap-1 group-hover:underline">
                  <Eye className="w-3.5 h-3.5" /> View Full Analysis
                </span>

                <button
                  onClick={(e) => handleDelete(scan.id, e)}
                  className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                  title="Delete scan record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal Overlay */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full my-8 p-6 sm:p-8 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setSelectedScan(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Historic Scan Record • #{selectedScan.id}
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">
                Scan Analysis Report ({new Date(selectedScan.created_at).toLocaleString()})
              </h2>
            </div>

            {selectedScan.analysis?.status_banner && (
              <PersonalizedSafetyBanner
                banner={selectedScan.analysis.status_banner}
                overallStatus={selectedScan.overall_result}
                conflictsSummary={selectedScan.analysis.conflicts_summary}
                activeProfileName={user ? user.name : "Saved Profile"}
              />
            )}

            {selectedScan.analysis?.summary && (
              <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
                  Executive AI Summary
                </h4>
                <p className="text-sm text-slate-200 leading-relaxed">{selectedScan.analysis.summary}</p>
              </div>
            )}

            {selectedScan.analysis?.analysis && (
              <IngredientTable analysis={selectedScan.analysis.analysis} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
