import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, ShieldCheck } from "lucide-react";
import { useOnboarding } from "../context/OnboardingContext";

export const Completion: React.FC = () => {
  const { resetOnboarding } = useOnboarding();
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    // Start countdown interval
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);

    // Redirect timeout
    const timeout = setTimeout(() => {
      resetOnboarding(); // Clean up state
      window.location.href = "https://jackie-jeans.vercel.app/";
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col items-center justify-center overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-[90px]" />
      </div>

      <div className="max-w-md w-full px-6 text-center space-y-6">
        
        {/* Animated Check Ring */}
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20
            }}
            className="relative h-28 w-28 flex items-center justify-center rounded-full bg-emerald-500/15 dark:bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="h-20 w-20 flex items-center justify-center rounded-full bg-emerald-500 text-white dark:text-zinc-950 shadow-md"
            >
              <Check className="h-10 w-10 stroke-[3.5]" />
            </motion.div>
            
            {/* Pulsing ring outer border */}
            <span className="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping opacity-75" />
          </motion.div>
        </div>

        {/* Messaging details */}
        <div className="space-y-2">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-extrabold tracking-tight"
          >
            Your fit profile is ready.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-zinc-500 dark:text-zinc-400 text-sm sm:text-base px-4"
          >
            Jackie has calculated your optimal waist, hip, waistband, and thigh clearances. Sizing has been sent to our shop.
          </motion.p>
        </div>

        {/* Redirect timer badge */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 text-xs text-zinc-500 dark:text-zinc-400 font-semibold"
        >
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>Redirecting to Jackie Jeans in <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">{countdown}</span> seconds</span>
        </motion.div>

        {/* Fine print accessibility trigger */}
        <div className="text-[10px] text-zinc-400 dark:text-zinc-600 pt-6">
          If you are not automatically redirected, please click <a href="https://jackie-jeans.vercel.app/" className="underline font-semibold hover:text-primary">here</a>.
        </div>
      </div>
    </div>
  );
};
export default Completion;
