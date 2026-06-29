import React, { createContext, useContext, useState, useEffect } from "react";
import type { OnboardingState, OnboardingData, OnboardingFlowType } from "../types";

interface OnboardingContextProps {
  state: OnboardingState;
  setFlow: (flow: OnboardingFlowType) => void;
  setStep: (step: number) => void;
  updateData: (data: Partial<OnboardingData>) => void;
  addTranscript: (sender: "jackie" | "user", text: string) => void;
  resetOnboarding: () => void;
}

const LOCAL_STORAGE_KEY = "jackie_jeans_onboarding_state_v1";

const defaultState: OnboardingState = {
  flow: null,
  currentStep: 0,
  data: {},
  voiceTranscript: []
};

const OnboardingContext = createContext<OnboardingContextProps | undefined>(undefined);

export const OnboardingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<OnboardingState>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load onboarding state", e);
    }
    return defaultState;
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setFlow = (flow: OnboardingFlowType) => {
    setState((prev) => ({
      ...prev,
      flow,
      currentStep: flow === "manual" ? 1 : 0
    }));
  };

  const setStep = (currentStep: number) => {
    setState((prev) => ({ ...prev, currentStep }));
  };

  const updateData = (newData: Partial<OnboardingData>) => {
    setState((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        ...newData
      }
    }));
  };

  const addTranscript = (sender: "jackie" | "user", text: string) => {
    setState((prev) => ({
      ...prev,
      voiceTranscript: [...prev.voiceTranscript, { sender, text }]
    }));
  };

  const resetOnboarding = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setState(defaultState);
  };

  return (
    <OnboardingContext.Provider value={{ state, setFlow, setStep, updateData, addTranscript, resetOnboarding }}>
      {children}
    </OnboardingContext.Provider>
  );
};

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboarding must be used within an OnboardingProvider");
  }
  return context;
};
