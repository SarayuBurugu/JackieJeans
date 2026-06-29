import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Edit2, Sparkles, User, HelpCircle, Save, ArrowLeft } from "lucide-react";
import { useOnboarding } from "../context/OnboardingContext";
import {
  HEIGHTS,
  WAISTS,
  HIPS,
  WAIST_FITS,
  WAISTBAND_POSITIONS,
  THIGH_FITS,
  FIT_FRUSTRATIONS,
  BRAND_SIZES
} from "../utils/constants";

export const Review: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateData } = useOnboarding();
  const { data } = state;

  // Track which field is currently being edited inline
  const [editingField, setEditingField] = useState<string | null>(null);

  // Confidence Estimator Algorithm
  const confidenceScore = useMemo(() => {
    let score = 40; // Base baseline score
    if (data.height) score += 10;
    if (data.weight) score += 10; // weight is optional
    if (data.waist) score += 10;
    if (data.hip) score += 10;
    if (data.waistFit) score += 5;
    if (data.waistbandPosition) score += 5;
    if (data.thighFit) score += 5;
    
    const brandsCount = (data.previousBrands || []).length;
    if (brandsCount > 0) score += 5;
    
    // Check if brand sizes are provided
    const sizesCount = data.brandSizes ? Object.keys(data.brandSizes).length : 0;
    if (sizesCount > 0 && sizesCount === brandsCount) {
      score += 10;
    } else if (sizesCount > 0) {
      score += 5;
    }

    if (data.fitFrustration) score += 3;

    return Math.min(score, 98); // Max 98%
  }, [data]);

  const handleEditToggle = (field: string) => {
    if (editingField === field) {
      setEditingField(null);
    } else {
      setEditingField(field);
    }
  };

  const handleSaveField = () => {
    setEditingField(null);
  };

  // Helper selectors rendering inline
  const renderInlineSelector = (field: string) => {
    switch (field) {
      case "height":
        return (
          <div className="flex gap-2 items-center mt-2">
            <select
              value={data.height || ""}
              onChange={(e) => updateData({ height: e.target.value })}
              className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary appearance-none"
            >
              {HEIGHTS.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
            <button
              onClick={handleSaveField}
              className="p-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 transition-colors"
            >
              <Save className="h-4 w-4" />
            </button>
          </div>
        );
      case "weight":
        return (
          <div className="flex gap-2 items-center mt-2">
            <input
              type="number"
              value={data.weight || ""}
              placeholder="lbs (optional)"
              onChange={(e) => updateData({ weight: e.target.value ? parseInt(e.target.value, 10) : null })}
              className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary"
            />
            <button
              onClick={handleSaveField}
              className="p-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 transition-colors"
            >
              <Save className="h-4 w-4" />
            </button>
          </div>
        );
      case "waist":
        return (
          <div className="flex gap-2 items-center mt-2">
            <select
              value={data.waist || ""}
              onChange={(e) => updateData({ waist: e.target.value })}
              className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary"
            >
              {WAISTS.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
            <button
              onClick={handleSaveField}
              className="p-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 transition-colors"
            >
              <Save className="h-4 w-4" />
            </button>
          </div>
        );
      case "hip":
        return (
          <div className="flex gap-2 items-center mt-2">
            <select
              value={data.hip || ""}
              onChange={(e) => updateData({ hip: e.target.value })}
              className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary"
            >
              {HIPS.map((hp) => (
                <option key={hp} value={hp}>{hp}</option>
              ))}
            </select>
            <button
              onClick={handleSaveField}
              className="p-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 transition-colors"
            >
              <Save className="h-4 w-4" />
            </button>
          </div>
        );
      case "waistFit":
        return (
          <div className="flex flex-col gap-1.5 mt-2">
            {WAIST_FITS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  updateData({ waistFit: opt.value as any });
                  handleSaveField();
                }}
                className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                  data.waistFit === opt.value
                    ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400 font-semibold"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      case "waistbandPosition":
        return (
          <div className="flex flex-col gap-1.5 mt-2">
            {WAISTBAND_POSITIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  updateData({ waistbandPosition: opt.value as any });
                  handleSaveField();
                }}
                className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                  data.waistbandPosition === opt.value
                    ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400 font-semibold"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      case "thighFit":
        return (
          <div className="flex flex-col gap-1.5 mt-2">
            {THIGH_FITS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  updateData({ thighFit: opt.value as any });
                  handleSaveField();
                }}
                className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                  data.thighFit === opt.value
                    ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400 font-semibold"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      case "fitFrustration":
        return (
          <div className="flex flex-col gap-1.5 mt-2">
            {FIT_FRUSTRATIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  updateData({ fitFrustration: opt.value as any });
                  handleSaveField();
                }}
                className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                  data.fitFrustration === opt.value
                    ? "border-blue-500 bg-blue-500/5 text-blue-600 dark:text-blue-400 font-semibold"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      default:
        // Handle brand size edit dynamically
        if (field.startsWith("size-")) {
          const brand = field.replace("size-", "");
          return (
            <div className="flex gap-2 items-center mt-2">
              <select
                value={data.brandSizes?.[brand] || ""}
                onChange={(e) => {
                  const sizes = { ...data.brandSizes };
                  sizes[brand] = e.target.value;
                  updateData({ brandSizes: sizes });
                }}
                className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary"
              >
                {BRAND_SIZES.map((sz) => (
                  <option key={sz} value={sz}>{sz}</option>
                ))}
              </select>
              <button
                onClick={handleSaveField}
                className="p-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-800 transition-colors"
              >
                <Save className="h-4 w-4" />
              </button>
            </div>
          );
        }
        return null;
    }
  };

  const handleConfirmProfile = () => {
    // Navigate to completion success view
    navigate("/completion");
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col justify-between overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-20 w-full bg-background/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-900 px-6 py-4 flex items-center justify-between">
        <button
          onClick={() => navigate(state.flow === "voice" ? "/voice" : "/quiz")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold transition-colors focus:ring-2 focus:ring-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <span className="font-bold text-base tracking-tight">Review Profile</span>
        <div className="w-18" /> {/* Placeholder spacing */}
      </header>

      {/* Main Review Section */}
      <main className="flex-1 max-w-xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        
        {/* Confidence Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-gradient-to-br from-blue-600/10 to-indigo-600/10 dark:from-blue-500/5 dark:to-indigo-500/5 rounded-3xl p-6 border border-blue-500/20 dark:border-blue-500/10 overflow-hidden"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500/15 text-blue-600 dark:text-blue-400 rounded-2xl flex-shrink-0 animate-pulse">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
                <span>Fit Confidence Score</span>
                <span className="text-blue-600 dark:text-blue-400 text-2xl font-black">{confidenceScore}%</span>
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
                {confidenceScore >= 90
                  ? "Outstanding! We have detailed waist, hip, and comparative size brand metrics to calibrate your fit profile."
                  : confidenceScore >= 75
                  ? "Great accuracy. Adding optional weight inputs or brand sizing details can boost precision to 98%."
                  : "Basic parameters set. We highly recommend filling out all fields for a perfect smart fit match."}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Measurements List Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/60 shadow-lg rounded-3xl p-6 backdrop-blur-md space-y-4"
        >
          <h3 className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-900 pb-2.5 flex items-center gap-2">
            <User className="h-5 w-5 text-zinc-400" />
            <span>Body & Fit Credentials</span>
          </h3>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {/* Height Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Height</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.height || "Not Set"}</span>
                  <button
                    onClick={() => handleEditToggle("height")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "height" && renderInlineSelector("height")}
              </AnimatePresence>
            </div>

            {/* Weight Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Weight</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.weight ? `${data.weight} lbs` : "Skipped"}</span>
                  <button
                    onClick={() => handleEditToggle("weight")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "weight" && renderInlineSelector("weight")}
              </AnimatePresence>
            </div>

            {/* Waist Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Waist Size</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.waist || "Not Set"}</span>
                  <button
                    onClick={() => handleEditToggle("waist")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "waist" && renderInlineSelector("waist")}
              </AnimatePresence>
            </div>

            {/* Hip Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Hip Size</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.hip || "Not Set"}</span>
                  <button
                    onClick={() => handleEditToggle("hip")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "hip" && renderInlineSelector("hip")}
              </AnimatePresence>
            </div>

            {/* Waist Fit Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Waist Fit preference</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.waistFit || "Not Set"}</span>
                  <button
                    onClick={() => handleEditToggle("waistFit")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "waistFit" && renderInlineSelector("waistFit")}
              </AnimatePresence>
            </div>

            {/* Waistband Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Waistband Position</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.waistbandPosition || "Not Set"}</span>
                  <button
                    onClick={() => handleEditToggle("waistbandPosition")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "waistbandPosition" && renderInlineSelector("waistbandPosition")}
              </AnimatePresence>
            </div>

            {/* Thigh Fit Row */}
            <div className="py-3 flex flex-col">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Thigh Fit</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{data.thighFit || "Not Set"}</span>
                  <button
                    onClick={() => handleEditToggle("thighFit")}
                    className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <AnimatePresence>
                {editingField === "thighFit" && renderInlineSelector("thighFit")}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Brands & Sizing Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/60 shadow-lg rounded-3xl p-6 backdrop-blur-md space-y-4"
        >
          <h3 className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-900 pb-2.5 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span>Denim Brand Sizing References</span>
          </h3>

          {data.previousBrands && data.previousBrands.length > 0 ? (
            <div className="space-y-3.5">
              <div className="flex flex-wrap gap-1.5">
                {data.previousBrands.map((b) => (
                  <span key={b} className="px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800">
                    {b}
                  </span>
                ))}
              </div>
              
              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 space-y-2">
                <span className="text-xs font-bold text-zinc-400 block uppercase tracking-wider mb-2">Sizes per brand</span>
                {data.previousBrands.map((brand) => {
                  const size = data.brandSizes?.[brand];
                  return (
                    <div key={brand} className="flex flex-col py-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400">Size worn in {brand}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400">{size || "Not Recorded"}</span>
                          <button
                            onClick={() => handleEditToggle(`size-${brand}`)}
                            className="p-1 rounded bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <AnimatePresence>
                        {editingField === `size-${brand}` && renderInlineSelector(`size-${brand}`)}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-zinc-400 text-xs py-2">No brand references registered yet.</p>
          )}
        </motion.div>

        {/* Fit Frustrations Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/60 shadow-lg rounded-3xl p-6 backdrop-blur-md space-y-4 animate-fade-in"
        >
          <h3 className="text-lg font-bold border-b border-zinc-100 dark:border-zinc-900 pb-2.5 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-pink-500" />
            <span>Fit Frustrations</span>
          </h3>

          <div className="flex flex-col py-1.5">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Main Frustration</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-pink-600 dark:text-pink-400">
                  {data.fitFrustration === "Other" && data.otherFrustrationText
                    ? `Other: ${data.otherFrustrationText}`
                    : data.fitFrustration || "Not Set"}
                </span>
                <button
                  onClick={() => handleEditToggle("fitFrustration")}
                  className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <AnimatePresence>
              {editingField === "fitFrustration" && renderInlineSelector("fitFrustration")}
            </AnimatePresence>
          </div>
        </motion.div>

      </main>

      {/* Persistent Bottom Stepper Controller */}
      <footer className="w-full bg-zinc-50 dark:bg-zinc-900/30 px-6 py-5 border-t border-zinc-100 dark:border-zinc-900 sticky bottom-0">
        <div className="max-w-xl mx-auto">
          <button
            onClick={handleConfirmProfile}
            className="w-full h-13 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-bold text-sm sm:text-base rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg hover:shadow-zinc-950/20 dark:hover:shadow-white/10"
          >
            <Check className="h-5 w-5 stroke-[2.5]" />
            <span>Confirm & Generate Fit Profile</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
export default Review;
