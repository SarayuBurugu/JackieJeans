import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Mic, MicOff, Send, HelpCircle } from "lucide-react";
import { useOnboarding } from "../context/OnboardingContext";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis";
import { VoiceWave } from "../components/VoiceWave";
import { ThemeToggle } from "../components/ThemeToggle";
import {
  parseSpokenHeight,
  parseSpokenNumber,
  isSkipRequested,
  parseDenimBrands,
  parseWaistFit,
  parseWaistband,
  parseThighFit,
  parseFrustration,
  parseBrandSize
} from "../utils/nlp";

interface ChatMessage {
  sender: "jackie" | "user";
  text: string;
}

export const VoiceQuiz: React.FC = () => {
  const navigate = useNavigate();
  const { state, updateData, addTranscript } = useOnboarding();
  const { data } = state;

  const [mode, setMode] = useState<"listening" | "speaking" | "thinking" | "idle">("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typedInput, setTypedInput] = useState("");
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // References to keep state for callback execution
  const currentIdxRef = useRef(0);
  currentIdxRef.current = currentQuestionIdx;
  
  const voiceEnabledRef = useRef(true);
  voiceEnabledRef.current = voiceEnabled;

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Speech Hooks
  const speechSynth = useSpeechSynthesis();

  const handleSpeechResult = (result: string, isFinal: boolean) => {
    if (isFinal) {
      handleUserAnswer(result);
    }
  };

  const handleSpeechEnd = () => {
    // If we were listening and got no final result, return to standby or check if we should restart
    if (mode === "listening") {
      setMode("idle");
    }
  };

  const handleSpeechError = (err: string) => {
    console.warn("Speech recognition error:", err);
    // If mic permission blocked, alert and disable voice toggle
    if (err === "not-allowed") {
      setVoiceEnabled(false);
      addMessage("jackie", "It looks like microphone access was denied. No worries, you can type your answers below!");
      speechSynth.speak("It looks like microphone access was denied. You can type your answers below.");
    }
    setMode("idle");
  };

  const speechRecog = useSpeechRecognition({
    onResult: handleSpeechResult,
    onEnd: handleSpeechEnd,
    onError: handleSpeechError
  });

  // Base question sequence
  const baseQuestions = useMemo(() => [
    {
      id: "height",
      prompt: "Hi! I'm Jackie, your personal denim stylist. I'll help you find jeans that actually fit. Let's start with your height. What is your height? For example, you can say, five foot ten.",
      spokenPrompt: "Hi! I'm Jackie, your personal denim stylist. I'll help you find jeans that actually fit. Let's start with your height. What is your height?",
      errorMessage: "I didn't catch a height I could understand. Could you please say something like, five foot six, or six feet one?",
      field: "height",
      parser: parseSpokenHeight,
      confirmMessage: (val: string) => `Perfect! Height recorded as ${val}.`
    },
    {
      id: "weight",
      prompt: "Got it. Next, what is your weight in pounds? You can also say 'skip' to skip this question.",
      spokenPrompt: "What is your weight in pounds? Or say, skip.",
      errorMessage: "I couldn't understand that weight. Please say a number in pounds, or tell me to 'skip' if you'd like to skip this.",
      field: "weight",
      parser: (text: string) => {
        if (isSkipRequested(text)) return "skip";
        return parseSpokenNumber(text);
      },
      confirmMessage: (val: any) => val === "skip" ? "No problem, skipping weight." : `Excellent, weight saved as ${val} pounds.`
    },
    {
      id: "waist",
      prompt: "Now, what is your waist size in inches? Usually this is between 24 and 52.",
      spokenPrompt: "What is your waist size in inches?",
      errorMessage: "I didn't catch a waist size between 24 and 52. Could you say that size again?",
      field: "waist",
      parser: (text: string) => {
        const n = parseSpokenNumber(text);
        if (n && n >= 24 && n <= 52) return `${n}"`;
        return null;
      },
      confirmMessage: (val: string) => `Waist recorded as ${val}.`
    },
    {
      id: "hip",
      prompt: "And what is your hip size in inches? Generally between 32 and 60.",
      spokenPrompt: "What is your hip size in inches?",
      errorMessage: "I didn't recognize a hip size between 32 and 60. Could you repeat that for me?",
      field: "hip",
      parser: (text: string) => {
        const n = parseSpokenNumber(text);
        if (n && n >= 32 && n <= 60) return `${n}"`;
        return null;
      },
      confirmMessage: (val: string) => `Hip recorded as ${val}.`
    },
    {
      id: "waistFit",
      prompt: "How do you prefer your waist fit? You can choose Snug, Slightly Relaxed, or Relaxed.",
      spokenPrompt: "How do you prefer your waist fit? Snug, Slightly Relaxed, or Relaxed?",
      errorMessage: "Please say Snug, Slightly Relaxed, or Relaxed.",
      field: "waistFit",
      parser: parseWaistFit,
      confirmMessage: (val: string) => `Recorded your preference as ${val} fit.`
    },
    {
      id: "waistbandPosition",
      prompt: "Where do you prefer your waistband to sit? High Rise, Mid Rise, or Low Rise?",
      spokenPrompt: "Where do you prefer your waistband to sit? High Rise, Mid Rise, or Low Rise?",
      errorMessage: "Please say High Rise, Mid Rise, or Low Rise.",
      field: "waistbandPosition",
      parser: parseWaistband,
      confirmMessage: (val: string) => `Recorded rise position as ${val}.`
    },
    {
      id: "thighFit",
      prompt: "How do you like your jeans to fit around your thighs? Fitted, Relaxed, or Loose?",
      spokenPrompt: "How do you like your jeans to fit around your thighs? Fitted, Relaxed, or Loose?",
      errorMessage: "Please select Fitted, Relaxed, or Loose.",
      field: "thighFit",
      parser: parseThighFit,
      confirmMessage: (val: string) => `Got it, thigh fit set to ${val}.`
    },
    {
      id: "previousBrands",
      prompt: "Which denim brands do you currently wear? Name popular brands like Levi's, Wrangler, Zara, H&M, or Gap. You can name multiple.",
      spokenPrompt: "Which denim brands do you currently wear? For example: Levi's, Wrangler, Zara, or H&M.",
      errorMessage: "I couldn't identify any brand names. Could you list one or two brands you wear, like Levi's or Zara?",
      field: "previousBrands",
      parser: (text: string) => {
        const brands = parseDenimBrands(text);
        return brands.length > 0 ? brands : null;
      },
      confirmMessage: (val: string[]) => `Great! I've noted down ${val.join(" and ")}.`
    }
  ], []);

  // Question Queue (Base questions + dynamically injected brand sizing questions + frustration question)
  const [questions, setQuestions] = useState<any[]>(baseQuestions);

  // Helper to add chat bubble
  const addMessage = (sender: "jackie" | "user", text: string) => {
    setMessages((prev) => [...prev, { sender, text }]);
    addTranscript(sender, text);
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initial trigger
  useEffect(() => {
    // Welcome the user
    const firstQ = baseQuestions[0];
    addMessage("jackie", "Hi! I'm Jackie, your personal denim stylist. I'll help you find jeans that actually fit.");
    
    // Tiny delay before asking first question prompt
    setTimeout(() => {
      askQuestion(firstQ.prompt, firstQ.spokenPrompt);
    }, 800);

    return () => {
      speechSynth.cancel();
      speechRecog.cancelListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ask question vocal/text handler
  const askQuestion = (textPrompt: string, speechPrompt: string) => {
    addMessage("jackie", textPrompt);
    
    if (voiceEnabledRef.current && speechSynth.isSupported) {
      setMode("speaking");
      speechSynth.speak(speechPrompt, () => {
        // Start listening once speaking completes
        setMode("listening");
        speechRecog.startListening();
      });
    } else {
      setMode("idle");
    }
  };

  // Process user answer
  const handleUserAnswer = (text: string) => {
    if (!text.trim()) return;

    addMessage("user", text);
    setMode("thinking");
    speechRecog.cancelListening();
    speechSynth.cancel();

    // Give thinking visual feedback
    setTimeout(() => {
      const q = questions[currentIdxRef.current];
      const parsedValue = q.parser(text);

      if (parsedValue !== null && parsedValue !== undefined) {
        // Answer is valid!
        // Save answer to global context
        if (q.field.startsWith("brandSizes-")) {
          const brand = q.field.replace("brandSizes-", "");
          const sizes = { ...data.brandSizes };
          sizes[brand] = parsedValue;
          updateData({ brandSizes: sizes });
        } else {
          updateData({ [q.field]: parsedValue });
        }

        const confMsg = q.confirmMessage(parsedValue);

        // If we just completed "previousBrands", we dynamically inject brand sizes & frustration questions!
        if (q.id === "previousBrands") {
          const selectedBrands = parsedValue as string[];
          const dynamicQs: any[] = [];
          
          // Inject sizing questions for each brand
          selectedBrands.forEach((brand) => {
            dynamicQs.push({
              id: `brandSize-${brand}`,
              prompt: `What size do you wear in ${brand}? Standard sizes are numbers like thirty, or letters like medium.`,
              spokenPrompt: `What size do you wear in ${brand}?`,
              errorMessage: `I couldn't hear a valid size for ${brand}. Could you say it again?`,
              field: `brandSizes-${brand}`,
              parser: parseBrandSize,
              confirmMessage: (val: string) => `Got it, size ${val} for ${brand}.`
            });
          });

          // Inject final frustration question
          dynamicQs.push({
            id: "fitFrustration",
            prompt: "Finally, what is your biggest fit frustration? Is it Waist Gap, Hip Tightness, Wrong Length, Rise Issues, or Thigh Too Tight?",
            spokenPrompt: "Finally, what is your biggest fit frustration? Waist Gap, Hip Tightness, Wrong Length, Rise Issues, or Thigh Too Tight?",
            errorMessage: "Please say one of the frustrations, such as Waist Gap, Hip Tightness, or Wrong Length.",
            field: "fitFrustration",
            parser: parseFrustration,
            confirmMessage: (val: string) => `Got it, frustration recorded as ${val}.`
          });

          const updatedQuestions = [
            ...questions.slice(0, currentIdxRef.current + 1),
            ...dynamicQs
          ];
          setQuestions(updatedQuestions);

          // Prompt next question
          const nextIdx = currentIdxRef.current + 1;
          setCurrentQuestionIdx(nextIdx);
          const nextQ = updatedQuestions[nextIdx];
          
          const fullResponse = `${confMsg} ${nextQ.prompt}`;
          const fullSpoken = `${confMsg} ${nextQ.spokenPrompt}`;
          askQuestion(fullResponse, fullSpoken);
        } else {
          // Check if we are at the end of the questionnaire
          const nextIdx = currentIdxRef.current + 1;
          if (nextIdx < questions.length) {
            setCurrentQuestionIdx(nextIdx);
            const nextQ = questions[nextIdx];
            
            const fullResponse = `${confMsg} ${nextQ.prompt}`;
            const fullSpoken = `${confMsg} ${nextQ.spokenPrompt}`;
            askQuestion(fullResponse, fullSpoken);
          } else {
            // End of questionnaire, speak final summary and take to review screen!
            setMode("speaking");
            const summarySpeech = `Perfect! I've created your fit profile. Let's do a quick review of your details now.`;
            addMessage("jackie", summarySpeech);
            speechSynth.speak(summarySpeech, () => {
              navigate("/review");
            });
          }
        }
      } else {
        // Answer is invalid, repeat prompt politely
        setMode("speaking");
        addMessage("jackie", q.errorMessage);
        speechSynth.speak(q.errorMessage, () => {
          setMode("listening");
          speechRecog.startListening();
        });
      }
    }, 800);
  };

  // User manual typed send trigger
  const handleTypedSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedInput.trim()) return;
    const val = typedInput;
    setTypedInput("");
    handleUserAnswer(val);
  };

  // Toggle voice recognition listening manually
  const toggleListening = () => {
    if (mode === "listening") {
      speechRecog.stopListening();
      setMode("idle");
    } else {
      setMode("listening");
      speechRecog.startListening();
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col justify-between overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-20 w-full bg-background/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-900 px-6 py-4 flex items-center justify-between">
        <button
          onClick={() => {
            speechSynth.cancel();
            speechRecog.cancelListening();
            navigate("/");
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold transition-colors focus:ring-2 focus:ring-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Exit Flow</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Voice Input Toggle Button */}
          <button
            onClick={() => {
              const nextState = !voiceEnabled;
              setVoiceEnabled(nextState);
              if (!nextState) {
                speechSynth.cancel();
                speechRecog.cancelListening();
                setMode("idle");
              } else {
                // Restart listening/speaking on current question
                const q = questions[currentQuestionIdx];
                askQuestion(q.prompt, q.spokenPrompt);
              }
            }}
            className={`p-2 rounded-xl border transition-all ${
              voiceEnabled
                ? "border-blue-500 bg-blue-500/10 text-blue-500 hover:bg-blue-500/20"
                : "border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            }`}
            title={voiceEnabled ? "Mute Jackie Voice" : "Enable Jackie Voice"}
            aria-label={voiceEnabled ? "Mute voice assistant" : "Enable voice assistant"}
          >
            {voiceEnabled ? <Mic className="h-4.5 w-4.5" /> : <MicOff className="h-4.5 w-4.5" />}
          </button>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Stylist Area */}
      <main className="flex-1 max-w-xl w-full mx-auto px-6 py-6 flex flex-col justify-between">
        
        {/* Chat Caption Log */}
        <div className="flex-1 overflow-y-auto mb-4 min-h-[160px] max-h-[300px] border border-zinc-100 dark:border-zinc-900 rounded-2xl bg-zinc-50/50 dark:bg-zinc-950/20 p-4 space-y-4">
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm border ${
                  msg.sender === "user"
                    ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-transparent"
                    : "bg-white dark:bg-zinc-900/60 text-zinc-800 dark:text-zinc-200 border-zinc-200/80 dark:border-zinc-800"
                }`}
              >
                {msg.text}
              </div>
            </motion.div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Jackie voice visualizer & listening bubble */}
        <div className="flex flex-col items-center justify-center my-2">
          <VoiceWave mode={mode} />
          
          {/* Live speech recognition caption transcript */}
          <div className="h-8 text-center text-xs sm:text-sm text-zinc-400 max-w-xs mt-1 truncate">
            {mode === "listening" && speechRecog.transcript && (
              <span>" {speechRecog.transcript} "</span>
            )}
            {mode === "listening" && !speechRecog.transcript && (
              <span className="text-blue-500 animate-pulse font-medium">Listening for your answer...</span>
            )}
            {mode === "speaking" && (
              <span className="text-purple-500 animate-pulse font-medium">Jackie speaking...</span>
            )}
            {mode === "thinking" && (
              <span className="text-pink-500 animate-pulse font-medium">Analyzing fit criteria...</span>
            )}
            {mode === "idle" && (
              <span className="text-zinc-500 font-medium">Standby mode</span>
            )}
          </div>
        </div>

        {/* Text / Action fallbacks */}
        <div className="space-y-4">
          {/* Interactive voice recognition capture toggle */}
          {voiceEnabled && (
            <div className="flex justify-center">
              <button
                onClick={toggleListening}
                className={`flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold shadow-md transition-all ${
                  mode === "listening"
                    ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                    : "bg-blue-500 hover:bg-blue-600 text-white"
                }`}
              >
                <Mic className="h-4 w-4" />
                <span>{mode === "listening" ? "Stop Listening" : "Tap to Speak"}</span>
              </button>
            </div>
          )}

          {/* Typing fallback form */}
          <form onSubmit={handleTypedSend} className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Or type your response here..."
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              className="flex-1 h-12 px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-primary shadow-sm"
              disabled={mode === "thinking" || mode === "speaking"}
            />
            <button
              type="submit"
              disabled={!typedInput.trim() || mode === "thinking" || mode === "speaking"}
              className="h-12 w-12 flex items-center justify-center rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 disabled:bg-zinc-100 dark:disabled:bg-zinc-800 disabled:text-zinc-400 transition-colors focus:ring-2 focus:ring-primary shadow-sm"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          {/* Quick tips */}
          <div className="flex items-start gap-1.5 p-3 rounded-xl border border-zinc-200/50 dark:border-zinc-800/40 bg-zinc-50/50 dark:bg-zinc-900/30 text-[11px] text-zinc-500 dark:text-zinc-400 leading-normal">
            <HelpCircle className="h-3.5 w-3.5 mt-0.5 text-zinc-400 flex-shrink-0" />
            <div>
              <span className="font-semibold">Jackie Stylist Tips:</span> If the browser speech recognizer fails, check microphone permissions or type your answer in the text box. Sizing questions adapt dynamically to your selected brands.
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};
export default VoiceQuiz;
