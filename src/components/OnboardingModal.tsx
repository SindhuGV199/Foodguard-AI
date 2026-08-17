import React, { useState } from "react";
import { addAllergy, addDiet, addFoodPreference } from "../services/api";
import { Shield, AlertTriangle, Utensils, CheckCircle, ArrowRight, X } from "lucide-react";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose, onComplete }) => {
  const [step, setStep] = useState<number>(1);
  const [allergies, setAllergies] = useState<{ name: string; severity: "Mild" | "Moderate" | "Severe" }[]>([]);
  const [selectedDiet, setSelectedDiet] = useState<string>("Balanced Diet");
  const [avoidFoods, setAvoidFoods] = useState<string[]>([]);
  const [customAvoidInput, setCustomAvoidInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const defaultAllergyList = [
    "Peanut", "Milk", "Soy", "Egg", "Wheat", "Gluten", "Tree Nuts", "Fish", "Shellfish", "Sesame", "Almond", "Cashew"
  ];

  const defaultDietList = [
    "Balanced Diet", "Vegan", "Vegetarian", "Gluten Free", "Dairy Free", "Keto", "Low Sugar", "High Protein"
  ];

  const toggleAllergy = (name: string) => {
    if (allergies.some((a) => a.name === name)) {
      setAllergies(allergies.filter((a) => a.name !== name));
    } else {
      setAllergies([...allergies, { name, severity: "Moderate" }]);
    }
  };

  const setSeverity = (name: string, severity: "Mild" | "Moderate" | "Severe") => {
    setAllergies(allergies.map((a) => (a.name === name ? { ...a, severity } : a)));
  };

  const addAvoidFood = () => {
    if (customAvoidInput.trim() && !avoidFoods.includes(customAvoidInput.trim())) {
      setAvoidFoods([...avoidFoods, customAvoidInput.trim()]);
      setCustomAvoidInput("");
    }
  };

  const removeAvoidFood = (food: string) => {
    setAvoidFoods(avoidFoods.filter((f) => f !== food));
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      // Save allergies
      for (const a of allergies) {
        await addAllergy(undefined, a.name, a.severity);
      }
      // Save diet
      if (selectedDiet) {
        await addDiet(undefined, selectedDiet);
      }
      // Save avoid foods
      for (const food of avoidFoods) {
        await addFoodPreference(food, "AVOID");
      }
      onComplete();
    } catch (e) {
      console.error("Failed to complete onboarding:", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-100 animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Personal Profile Setup • Step {step} of 3
            </span>
            <span className="text-xs text-slate-400">FoodGuard AI Engine</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Allergies */}
        {step === 1 && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Select Your Saved Allergies</h3>
                <p className="text-sm text-slate-400">
                  FoodGuard AI will prioritize matching these ingredients and warn you with high urgency.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-6 max-h-60 overflow-y-auto pr-1">
              {defaultAllergyList.map((name) => {
                const selected = allergies.find((a) => a.name === name);
                return (
                  <div
                    key={name}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? "bg-rose-500/20 border-rose-500/50 text-white"
                        : "bg-slate-800/50 border-slate-700/60 text-slate-300 hover:bg-slate-800"
                    }`}
                    onClick={() => toggleAllergy(name)}
                  >
                    <div className="flex items-center justify-between font-medium text-sm">
                      <span>{name}</span>
                      {selected && <CheckCircle className="w-4 h-4 text-rose-400" />}
                    </div>

                    {selected && (
                      <div className="mt-2 flex gap-1" onClick={(e) => e.stopPropagation()}>
                        {(["Mild", "Moderate", "Severe"] as const).map((sev) => (
                          <button
                            key={sev}
                            onClick={() => setSeverity(name, sev)}
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold transition-colors ${
                              selected.severity === sev
                                ? sev === "Severe"
                                  ? "bg-rose-600 text-white"
                                  : sev === "Moderate"
                                  ? "bg-amber-600 text-white"
                                  : "bg-yellow-600 text-white"
                                : "bg-slate-700 text-slate-400 hover:text-slate-200"
                            }`}
                          >
                            {sev}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                onClick={() => setStep(2)}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all"
              >
                Next: Diet Preferences <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Diet Plan */}
        {step === 2 && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                <Utensils className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Choose Primary Diet Plan</h3>
                <p className="text-sm text-slate-400">
                  Select your dietary style to automatically flag conflicting ingredients.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 my-6">
              {defaultDietList.map((diet) => (
                <div
                  key={diet}
                  onClick={() => setSelectedDiet(diet)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    selectedDiet === diet
                      ? "bg-emerald-500/20 border-emerald-500 text-white"
                      : "bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span className="font-semibold text-sm">{diet}</span>
                  {selectedDiet === diet && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setStep(1)}
                className="text-slate-400 hover:text-white px-4 py-2 font-medium text-sm"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all"
              >
                Next: Avoid List <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Avoid List */}
        {step === 3 && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Specific Ingredients to Avoid</h3>
                <p className="text-sm text-slate-400">
                  Add specific ingredients like Palm Oil, MSG, High Fructose Corn Syrup, or Artificial Dyes.
                </p>
              </div>
            </div>

            <div className="my-6">
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={customAvoidInput}
                  onChange={(e) => setCustomAvoidInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addAvoidFood()}
                  placeholder="e.g. Palm Oil, BHT, Sodium Benzoate..."
                  className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={addAvoidFood}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                {avoidFoods.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No custom avoid ingredients added yet.</p>
                ) : (
                  avoidFoods.map((food) => (
                    <span
                      key={food}
                      className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                    >
                      {food}
                      <button onClick={() => removeAvoidFood(food)} className="hover:text-white">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setStep(2)}
                className="text-slate-400 hover:text-white px-4 py-2 font-medium text-sm"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                disabled={isSubmitting}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-8 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                {isSubmitting ? "Saving Profile..." : "Save & Start Scanning"} <CheckCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
