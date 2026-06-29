import { useEffect, useRef, useState, useCallback } from "react";

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setIsSupported(true);
      
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Terminate existing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Pick a high-quality natural sounding English voice
    const availableVoices = window.speechSynthesis.getVoices();
    const targetVoice = 
      availableVoices.find(v => v.lang === "en-US" && v.name.includes("Google")) ||
      availableVoices.find(v => v.lang === "en-US" && v.name.includes("Natural")) ||
      availableVoices.find(v => v.lang.startsWith("en") && v.name.includes("Samantha")) ||
      availableVoices.find(v => v.lang.startsWith("en-US")) ||
      availableVoices.find(v => v.lang.startsWith("en")) ||
      availableVoices[0];

    if (targetVoice) {
      utterance.voice = targetVoice;
    }

    utterance.rate = 1.05; // Slightly faster for natural rhythm
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      // Don't log normal cancellations as errors
      if (e.error !== "interrupted") {
        console.error("SpeechSynthesis error", e);
      }
      setIsSpeaking(false);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  const cancel = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return {
    speak,
    cancel,
    isSpeaking,
    isSupported,
    voices
  };
}
