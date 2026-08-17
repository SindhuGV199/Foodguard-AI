import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getProfile,
  updateProfileAge,
  addAllergy,
  removeAllergy,
  addDiet,
  removeDiet,
  addFoodPreference,
  removeFoodPreference,
  FullProfile,
  AvailableOptions,
} from "../services/api";
import { SlidersHorizontal, ShieldAlert, Utensils, AlertTriangle, Plus, Trash2, CheckCircle, Save, User as UserIcon } from "lucide-react";

export const ProfilePage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [profileData, setProfileData] = useState<FullProfile | null>(null);
  const [availableOptions, setAvailableOptions] = useState<AvailableOptions | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [ageInput, setAgeInput] = useState<number | string>("");

  // Form states
  const [selectedAllergyId, setSelectedAllergyId] = useState<string>("");
  const [customAllergyName, setCustomAllergyName] = useState<string>("");
  const [allergySeverity, setAllergySeverity] = useState<"Mild" | "Moderate" | "Severe">("Moderate");

  const [selectedDietId, setSelectedDietId] = useState<string>("");

  const [avoidInput, setAvoidInput] = useState<string>("");

  const loadData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await getProfile();
      setProfileData(res.profile);
      setAvailableOptions(res.available_options);
      if (res.profile.age) setAgeInput(res.profile.age);
    } catch (e) {
      console.error("Failed to load profile:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleUpdateAge = async () => {
    try {
      await updateProfileAge(Number(ageInput));
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to update age:", e);
    }
  };

  const handleAddAllergy = async () => {
    if (!selectedAllergyId && !customAllergyName.trim()) return;
    try {
      await addAllergy(
        selectedAllergyId ? Number(selectedAllergyId) : undefined,
        customAllergyName.trim() || undefined,
        allergySeverity
      );
      setSelectedAllergyId("");
      setCustomAllergyName("");
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to add allergy:", e);
    }
  };

  const handleRemoveAllergy = async (userAllergyId: number) => {
    try {
      await removeAllergy(userAllergyId);
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to remove allergy:", e);
    }
  };

  const handleAddDiet = async () => {
    if (!selectedDietId) return;
    try {
      await addDiet(Number(selectedDietId));
      setSelectedDietId("");
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to add diet:", e);
    }
  };

  const handleRemoveDiet = async (userDietId: number) => {
    try {
      await removeDiet(userDietId);
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to remove diet:", e);
    }
  };

  const handleAddAvoid = async () => {
    if (!avoidInput.trim()) return;
    try {
      await addFoodPreference(avoidInput.trim(), "AVOID");
      setAvoidInput("");
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to add food preference:", e);
    }
  };

  const handleRemoveAvoid = async (id: number) => {
    try {
      await removeFoodPreference(id);
      await loadData();
      await refreshProfile();
    } catch (e) {
      console.error("Failed to remove food preference:", e);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-8 max-w-4xl mx-auto flex items-center justify-center">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <UserIcon className="w-12 h-12 text-slate-600 mx-auto" />
          <h2 className="text-2xl font-bold text-white">Sign In to Manage Your Profile</h2>
          <p className="text-slate-400 text-sm">
            Save your allergies, severities, diet plans, and ingredients to avoid across all scans.
          </p>
        </div>
      </div>
    );
  }

  if (loading || !profileData) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-8 flex items-center justify-center text-sm text-slate-500">
        Loading personalized profile settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <SlidersHorizontal className="w-3.5 h-3.5" /> Profile Settings
        </div>
        <h1 className="text-3xl font-extrabold text-white">{profileData.name}'s Food Safety Profile</h1>
        <p className="text-slate-400 text-sm mt-1">{profileData.email} • Personal FoodGuard Rules</p>
      </div>

      {/* Basic Info Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-emerald-400" /> Basic Demographics
        </h3>

        <div className="flex items-center gap-4 max-w-xs">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1">Age</label>
            <input
              type="number"
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              placeholder="e.g. 28"
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            onClick={handleUpdateAge}
            className="mt-5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
        </div>
      </div>

      {/* Allergies Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-rose-400 font-bold text-lg">
            <ShieldAlert className="w-6 h-6" />
            <span>Saved Allergies & Severity Levels</span>
          </div>
        </div>

        {/* Add Allergy Controls */}
        <div className="grid sm:grid-cols-12 gap-3 bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-400 mb-1">Select Allergy</label>
            <select
              value={selectedAllergyId}
              onChange={(e) => {
                setSelectedAllergyId(e.target.value);
                setCustomAllergyName("");
              }}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
            >
              <option value="">-- Choose from Master List --</option>
              {availableOptions?.allergies.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.category})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1">Or Custom Allergy</label>
            <input
              type="text"
              value={customAllergyName}
              onChange={(e) => {
                setCustomAllergyName(e.target.value);
                setSelectedAllergyId("");
              }}
              placeholder="e.g. Sulfites, Mustard"
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-400 mb-1">Severity</label>
            <div className="flex gap-2">
              <select
                value={allergySeverity}
                onChange={(e) => setAllergySeverity(e.target.value as any)}
                className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-2 py-2 text-xs focus:outline-none focus:border-emerald-500"
              >
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>

              <button
                onClick={handleAddAllergy}
                className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Existing User Allergies List */}
        <div className="space-y-2">
          {profileData.user_allergies_detail.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-2">No saved allergies in your profile.</p>
          ) : (
            profileData.user_allergies_detail.map((ua) => (
              <div
                key={ua.user_allergy_id}
                className="flex items-center justify-between p-3 bg-slate-800/60 rounded-xl border border-slate-700/50 text-xs"
              >
                <div>
                  <span className="font-bold text-white text-sm">{ua.name}</span>
                  <span className="text-slate-400 ml-2">({ua.category})</span>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded font-bold ${
                      ua.severity === "Severe"
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        : ua.severity === "Moderate"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                    }`}
                  >
                    {ua.severity}
                  </span>

                  <button
                    onClick={() => handleRemoveAllergy(ua.user_allergy_id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Diet Plan Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
        <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-lg">
          <Utensils className="w-6 h-6" />
          <span>Active Diet Plans</span>
        </div>

        <div className="flex gap-2">
          <select
            value={selectedDietId}
            onChange={(e) => setSelectedDietId(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
          >
            <option value="">-- Choose Diet Plan --</option>
            {availableOptions?.diet_plans.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.description})
              </option>
            ))}
          </select>

          <button
            onClick={handleAddDiet}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Diet
          </button>
        </div>

        <div className="space-y-2">
          {profileData.user_diets_detail.map((ud) => (
            <div
              key={ud.user_diet_id}
              className="flex items-center justify-between p-3 bg-slate-800/60 rounded-xl border border-slate-700/50 text-xs"
            >
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-white">{ud.name}</span>
                <span className="text-slate-400">({ud.description})</span>
              </div>

              <button
                onClick={() => handleRemoveDiet(ud.user_diet_id)}
                className="text-slate-500 hover:text-rose-400 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Avoid List Manager */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-6">
        <div className="flex items-center gap-2.5 text-amber-400 font-bold text-lg">
          <AlertTriangle className="w-6 h-6" />
          <span>Custom Foods & Ingredients to Avoid</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={avoidInput}
            onChange={(e) => setAvoidInput(e.target.value)}
            placeholder="e.g. Palm Oil, Titanium Dioxide, MSG"
            className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500"
          />
          <button
            onClick={handleAddAvoid}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Ingredient
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {profileData.food_preferences_detail.map((fp) => (
            <span
              key={fp.id}
              className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2"
            >
              {fp.food_name}
              <button onClick={() => handleRemoveAvoid(fp.id)} className="hover:text-white">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
