import { useEffect, useRef, useState, useCallback } from "react";

interface SpeechRecognitionOptions {
  onResult?: (result: string, isFinal: boolean) => void;
  onEnd?: () => void;
  onError?: (error: string) => void;
}

export function useSpeechRecognition(options: SpeechRecognitionOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  // Keep options in a ref to avoid recreating the speech recognition instance when options change
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false; // Turn-based conversations
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    rec.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = finalTranscript || interimTranscript;
      setTranscript(currentText);

      if (optionsRef.current.onResult) {
        optionsRef.current.onResult(currentText, !!finalTranscript);
      }
    };

    rec.onerror = (event: any) => {
      // Ignore 'no-speech' error to prevent jarring UI states
      if (event.error === "no-speech") {
        setIsListening(false);
        if (optionsRef.current.onEnd) {
          optionsRef.current.onEnd();
        }
        return;
      }
      setError(event.error);
      setIsListening(false);
      if (optionsRef.current.onError) {
        optionsRef.current.onError(event.error);
      }
    };

    rec.onend = () => {
      setIsListening(false);
      if (optionsRef.current.onEnd) {
        optionsRef.current.onEnd();
      }
    };

    recognitionRef.current = rec;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    setTranscript("");
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn("Recognition start failed or already active", err);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.warn("Recognition stop failed", err);
    }
  }, []);

  const cancelListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.abort();
    } catch (err) {
      console.warn("Recognition cancel failed", err);
    }
  }, []);

  const isSupported = typeof window !== "undefined" && 
    (!!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition);

  return {
    isListening,
    error,
    transcript,
    startListening,
    stopListening,
    cancelListening,
    isSupported
  };
}
