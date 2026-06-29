import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mic, ArrowRight, ClipboardList, Clock, Sparkles } from "lucide-react";
import { useOnboarding } from "../context/OnboardingContext";
import { ThemeToggle } from "../components/ThemeToggle";

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { setFlow, resetOnboarding } = useOnboarding();

  const handleStartFlow = (flowType: "manual" | "voice") => {
    resetOnboarding();
    setFlow(flowType);
    if (flowType === "manual") {
      navigate("/quiz");
    } else {
      navigate("/voice");
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-background text-foreground">
      {/* Premium Background Blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none opacity-40 dark:opacity-60">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 40, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-400/20 dark:bg-blue-600/10 blur-[80px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            x: [0, -50, 0],
            y: [0, 40, 0],
          }}
          transition={{
            duration: 16,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-purple-400/20 dark:bg-purple-600/10 blur-[90px]"
        />
      </div>

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          {/* Logo Tag */}
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-black text-lg tracking-tighter shadow-md glow-primary">
            J
          </div>
          <span className="font-bold text-xl tracking-tight font-display">
            JACKIE<span className="font-light text-zinc-500">JEANS</span>
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto px-6 text-center z-10 py-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 backdrop-blur-md mb-6"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
          <span className="text-zinc-600 dark:text-zinc-300">Smart Fit Engine v2.0</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-none mb-6 max-w-3xl"
        >
          Find Your <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 dark:from-blue-400 dark:via-indigo-300 dark:to-purple-400 bg-clip-text text-transparent">
            Perfect Fit
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-zinc-600 dark:text-zinc-400 text-lg sm:text-xl max-w-2xl mb-8 leading-relaxed"
        >
          Say goodbye to size guessing and waist gaps. Let our advanced fitting system determine your exact dimensions in minutes.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-10"
        >
          <button
            onClick={() => handleStartFlow("manual")}
            className="group relative flex items-center justify-center gap-2 w-full sm:w-56 h-13 px-6 rounded-2xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-medium transition-all duration-300 hover:shadow-lg hover:shadow-zinc-950/15 dark:hover:shadow-white/10 hover:scale-[1.02] active:scale-[0.98] focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <ClipboardList className="h-4.5 w-4.5" />
            <span>Start Manual Quiz</span>
            <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            onClick={() => handleStartFlow("voice")}
            className="group flex items-center justify-center gap-2 w-full sm:w-56 h-13 px-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium transition-all duration-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:scale-[1.02] active:scale-[0.98] focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <Mic className="h-4.5 w-4.5 text-blue-500 animate-pulse" />
            <span>AI Voice Stylist</span>
            <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100/50 dark:bg-zinc-900/30 px-3.5 py-1.5 rounded-full"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Estimated completion time: 2 minutes</span>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 text-xs text-zinc-400 dark:text-zinc-600 border-t border-zinc-100 dark:border-zinc-900 z-10">
        &copy; {new Date().getFullYear()} Jackie Jeans. Built for Smart Fit Onboarding.
      </footer>
    </div>
  );
};
export default Landing;
