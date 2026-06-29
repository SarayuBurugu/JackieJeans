import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronRight, Check, Search } from "lucide-react";
import { useOnboarding } from "../context/OnboardingContext";
import {
  HEIGHTS,
  WAISTS,
  HIPS,
  WAIST_FITS,
  WAISTBAND_POSITIONS,
  THIGH_FITS,
  DENIM_BRANDS,
  BRAND_SIZES,
  FIT_FRUSTRATIONS
} from "../utils/constants";

export const ManualQuiz: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateData } = useOnboarding();
  const { data } = state;

  const [brandSearch, setBrandSearch] = useState("");
  const [frustrationText, setFrustrationText] = useState(data.otherFrustrationText || "");

  // Define static steps
  const baseSteps = useMemo(() => [
    "height",
    "weight",
    "waist",
    "hip",
    "waistFit",
    "waistbandPosition",
    "thighFit",
    "previousBrands"
  ], []);

  // Compute dynamic active steps (including brand size steps)
  const steps = useMemo(() => {
    const list = [...baseSteps];
    const selectedBrands = data.previousBrands || [];
    selectedBrands.forEach((_, idx) => {
      list.push(`brandSize-${idx}`);
    });
    list.push("fitFrustration");
    return list;
  }, [baseSteps, data.previousBrands]);

  // Track current step index (1-based to display user progress easily)
  const [currentStepIdx, setCurrentStepIdx] = useState(1);
  const currentStepKey = steps[currentStepIdx - 1];

  const totalSteps = steps.length;
  const progressPercent = Math.round(((currentStepIdx - 1) / totalSteps) * 100);

  // Direction of motion transition
  const [slideDirection, setSlideDirection] = useState<"forward" | "backward">("forward");

  // Navigation handlers
  const handleBack = () => {
    if (currentStepIdx > 1) {
      setSlideDirection("backward");
      setCurrentStepIdx(currentStepIdx - 1);
    } else {
      navigate("/");
    }
  };

  const handleNext = () => {
    if (currentStepIdx < totalSteps) {
      setSlideDirection("forward");
      setCurrentStepIdx(currentStepIdx + 1);
    } else {
      // Save optional frustration text if "Other" was selected
      if (data.fitFrustration === "Other") {
        updateData({ otherFrustrationText: frustrationText });
      }
      navigate("/review");
    }
  };

  const selectOption = (key: string, value: any, autoAdvance = false) => {
    updateData({ [key]: value });
    if (autoAdvance) {
      setTimeout(() => {
        handleNext();
      }, 250);
    }
  };

  const handleBrandToggle = (brand: string) => {
    const prev = data.previousBrands || [];
    let updated: string[];
    if (prev.includes(brand)) {
      updated = prev.filter((b) => b !== brand);
      // Also clean up any size entries
      const sizes = { ...data.brandSizes };
      delete sizes[brand];
      updateData({ brandSizes: sizes });
    } else {
      updated = [...prev, brand];
    }
    updateData({ previousBrands: updated });
  };

  const handleBrandSizeSelect = (brandName: string, size: string) => {
    const sizes = { ...data.brandSizes };
    sizes[brandName] = size;
    selectOption("brandSizes", sizes, true);
  };

  // Filtered list of brands for step 8
  const filteredBrands = useMemo(() => {
    return DENIM_BRANDS.filter((brand) =>
      brand.toLowerCase().includes(brandSearch.toLowerCase())
    );
  }, [brandSearch]);

  // Framer Motion animation setup
  const slideVariants: any = {
    enter: (dir: "forward" | "backward") => ({
      x: dir === "forward" ? 80 : -80,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.35, ease: "easeOut" }
    },
    exit: (dir: "forward" | "backward") => ({
      x: dir === "forward" ? -80 : 80,
      opacity: 0,
      transition: { duration: 0.3, ease: "easeIn" }
    })
  };

  // Helper validation for steps to show/hide "Continue" buttons
  const isStepValid = useMemo(() => {
    if (!currentStepKey) return false;

    if (currentStepKey === "height") return !!data.height;
    if (currentStepKey === "weight") return true; // Weight is optional
    if (currentStepKey === "waist") return !!data.waist;
    if (currentStepKey === "hip") return !!data.hip;
    if (currentStepKey === "waistFit") return !!data.waistFit;
    if (currentStepKey === "waistbandPosition") return !!data.waistbandPosition;
    if (currentStepKey === "thighFit") return !!data.thighFit;
    if (currentStepKey === "previousBrands") return (data.previousBrands || []).length > 0;
    if (currentStepKey.startsWith("brandSize-")) {
      const idx = parseInt(currentStepKey.split("-")[1], 10);
      const brand = (data.previousBrands || [])[idx];
      return !!(data.brandSizes && data.brandSizes[brand]);
    }
    if (currentStepKey === "fitFrustration") {
      if (data.fitFrustration === "Other") {
        return frustrationText.trim().length > 0;
      }
      return !!data.fitFrustration;
    }
    return false;
  }, [currentStepKey, data, frustrationText]);

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col justify-between overflow-x-hidden">
      {/* Floating Card Header & Progress Bar */}
      <div className="sticky top-0 z-20 w-full bg-background/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-900 px-6 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={handleBack}
            className="flex items-center justify-center p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors focus:ring-2 focus:ring-primary"
            aria-label="Go back to previous step"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          
          <div className="flex-1">
            <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 font-semibold mb-1.5">
              <span>Smart Fit Progress</span>
              <span>{progressPercent}% Complete</span>
            </div>
            {/* Glowing progress container */}
            <div className="h-2 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-sm"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Questionnaire Card */}
      <main className="flex-1 max-w-xl w-full mx-auto px-6 py-8 flex flex-col justify-center">
        <AnimatePresence mode="wait" custom={slideDirection}>
          <motion.div
            key={currentStepKey}
            custom={slideDirection}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full bg-white dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/60 shadow-xl dark:shadow-zinc-950/20 rounded-3xl p-6 sm:p-8 backdrop-blur-md"
          >
            {/* Render questions conditionally */}
            {currentStepKey === "height" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 1 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">How tall are you?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Height is crucial to determine the inseam length of your jeans.</p>
                <div className="relative">
                  <select
                    value={data.height || ""}
                    onChange={(e) => selectOption("height", e.target.value)}
                    className="w-full h-13 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-base focus:ring-2 focus:ring-primary appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select your height</option>
                    {HEIGHTS.map((height) => (
                      <option key={height} value={height}>{height}</option>
                    ))}
                  </select>
                  <div className="absolute top-1/2 right-4 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-zinc-500" />
                </div>
              </div>
            )}

            {currentStepKey === "weight" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 2 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">What is your weight?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Optional. Helps our AI predict volume and proportions accurately.</p>
                <div className="flex gap-3">
                  <input
                    type="number"
                    placeholder="Enter weight in lbs"
                    value={data.weight || ""}
                    onChange={(e) => selectOption("weight", e.target.value ? parseInt(e.target.value, 10) : null)}
                    className="flex-1 h-13 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-base focus:ring-2 focus:ring-primary"
                    min="60"
                    max="400"
                  />
                  <button
                    onClick={() => selectOption("weight", null, true)}
                    className="px-6 h-13 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-medium text-sm transition-all focus:ring-2 focus:ring-primary"
                  >
                    Skip
                  </button>
                </div>
              </div>
            )}

            {currentStepKey === "waist" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 3 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">What is your waist size?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Select your usual waist measurement in inches.</p>
                <div className="relative">
                  <select
                    value={data.waist || ""}
                    onChange={(e) => selectOption("waist", e.target.value)}
                    className="w-full h-13 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-base focus:ring-2 focus:ring-primary appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select waist size</option>
                    {WAISTS.map((waist) => (
                      <option key={waist} value={waist}>{waist}</option>
                    ))}
                  </select>
                  <div className="absolute top-1/2 right-4 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-zinc-500" />
                </div>
              </div>
            )}

            {currentStepKey === "hip" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 4 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">What is your hip size?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Measure around the fullest part of your hips.</p>
                <div className="relative">
                  <select
                    value={data.hip || ""}
                    onChange={(e) => selectOption("hip", e.target.value)}
                    className="w-full h-13 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-base focus:ring-2 focus:ring-primary appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select hip size</option>
                    {HIPS.map((hip) => (
                      <option key={hip} value={hip}>{hip}</option>
                    ))}
                  </select>
                  <div className="absolute top-1/2 right-4 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-zinc-500" />
                </div>
              </div>
            )}

            {currentStepKey === "waistFit" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 5 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">How do you like your waist fit?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Choose how snug the waist area of your jeans should feel.</p>
                <div className="grid gap-3">
                  {WAIST_FITS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => selectOption("waistFit", opt.value, true)}
                      className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                        data.waistFit === opt.value
                          ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10"
                          : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <span className="font-semibold text-base flex items-center justify-between">
                        {opt.label}
                        {data.waistFit === opt.value && <Check className="h-4 w-4 text-blue-500" />}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{opt.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStepKey === "waistbandPosition" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 6 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">Where should the waistband sit?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">This determines the Rise of your ideal denim fit.</p>
                <div className="grid gap-3">
                  {WAISTBAND_POSITIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => selectOption("waistbandPosition", opt.value, true)}
                      className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                        data.waistbandPosition === opt.value
                          ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10"
                          : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <span className="font-semibold text-base flex items-center justify-between">
                        {opt.label}
                        {data.waistbandPosition === opt.value && <Check className="h-4 w-4 text-blue-500" />}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{opt.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStepKey === "thighFit" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 7 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">How do you prefer the thigh fit?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Determines loose, skinny, or tapered fit characteristics.</p>
                <div className="grid gap-3">
                  {THIGH_FITS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => selectOption("thighFit", opt.value, true)}
                      className={`flex flex-col text-left p-4 rounded-xl border transition-all ${
                        data.thighFit === opt.value
                          ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10"
                          : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <span className="font-semibold text-base flex items-center justify-between">
                        {opt.label}
                        {data.thighFit === opt.value && <Check className="h-4 w-4 text-blue-500" />}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{opt.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentStepKey === "previousBrands" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Question 8 of 8+</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">Previous Denim Brands</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-5">Select one or more brands you already wear. We use this to compare sizing dynamics.</p>
                
                {/* Brand Search Bar */}
                <div className="relative mb-5">
                  <Search className="absolute top-1/2 left-3 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search 20+ major denim brands..."
                    value={brandSearch}
                    onChange={(e) => setBrandSearch(e.target.value)}
                    className="w-full h-11 pl-9 pr-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-1">
                  {filteredBrands.map((brand) => {
                    const isSelected = (data.previousBrands || []).includes(brand);
                    return (
                      <button
                        key={brand}
                        onClick={() => handleBrandToggle(brand)}
                        className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm border transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-transparent font-medium"
                            : "bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600"
                        }`}
                      >
                        <span>{brand}</span>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </button>
                    );
                  })}
                  {filteredBrands.length === 0 && (
                    <div className="text-center w-full py-6 text-xs text-zinc-400">No brands found. Try searching for another name.</div>
                  )}
                </div>
              </div>
            )}

            {currentStepKey?.startsWith("brandSize-") && (() => {
              const idx = parseInt(currentStepKey.split("-")[1], 10);
              const brand = (data.previousBrands || [])[idx];
              const selectedSize = data.brandSizes ? data.brandSizes[brand] : undefined;

              return (
                <div>
                  <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Brand Reference {idx + 1} of {(data.previousBrands || []).length}</span>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-2">What size do you wear in {brand}?</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">This helps us translate fits across sizing charts.</p>
                  
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-1">
                    {BRAND_SIZES.map((size) => (
                      <button
                        key={size}
                        onClick={() => handleBrandSizeSelect(brand, size)}
                        className={`h-11 rounded-xl text-sm border font-medium transition-all ${
                          selectedSize === size
                            ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10 font-bold text-blue-600 dark:text-blue-400"
                            : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {currentStepKey === "fitFrustration" && (
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-500 font-bold mb-1 block">Final Question</span>
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">Biggest Fit Frustration?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-5">Select what bugs you the most when shopping for denim.</p>
                
                <div className="grid gap-2 mb-4 max-h-56 overflow-y-auto pr-1">
                  {FIT_FRUSTRATIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        updateData({ fitFrustration: opt.value as any });
                        // If not "Other", we don't block auto-advance
                        if (opt.value !== "Other") {
                          selectOption("fitFrustration", opt.value, true);
                        }
                      }}
                      className={`flex flex-col text-left p-3.5 rounded-xl border transition-all ${
                        data.fitFrustration === opt.value
                          ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10"
                          : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <span className="font-semibold text-sm flex items-center justify-between">
                        {opt.label}
                        {data.fitFrustration === opt.value && <Check className="h-4 w-4 text-blue-500" />}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">{opt.description}</span>
                    </button>
                  ))}
                </div>

                {data.fitFrustration === "Other" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-3"
                  >
                    <textarea
                      placeholder="Please specify your fit frustration in a few words..."
                      value={frustrationText}
                      onChange={(e) => setFrustrationText(e.target.value)}
                      className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary h-20 resize-none"
                    />
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Bottom Stepper Controller */}
      <footer className="w-full bg-zinc-50 dark:bg-zinc-900/30 px-6 py-5 border-t border-zinc-100 dark:border-zinc-900">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <button
            onClick={handleBack}
            className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors focus:ring-2 focus:ring-primary"
          >
            Back
          </button>
          
          <button
            onClick={handleNext}
            disabled={!isStepValid}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-1.5 transition-all ${
              isStepValid
                ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
            }`}
          >
            <span>Continue</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
};
export default ManualQuiz;
