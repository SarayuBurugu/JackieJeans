import React, { useEffect, useRef } from "react";

interface VoiceWaveProps {
  mode: "listening" | "speaking" | "thinking" | "idle";
}

export const VoiceWave: React.FC<VoiceWaveProps> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (mode === "listening") {
      const initAudio = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamRef.current = stream;
          
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const audioCtx = new AudioContextClass();
            audioContextRef.current = audioCtx;

            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 64;
            analyserRef.current = analyser;

            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);
          }
        } catch (err) {
          console.warn("Could not access microphone for live analysis, using simulated wave", err);
        }
      };
      initAudio();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let phase = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      
      let color = "9 9 11"; // light base
      if (isDark) {
        if (mode === "listening") {
          color = "59 130 246"; // blue
        } else if (mode === "speaking") {
          color = "168 85 247"; // purple
        } else if (mode === "thinking") {
          color = "236 72 153"; // pink
        } else {
          color = "255 255 255"; // white
        }
      } else {
        if (mode === "listening") {
          color = "37 99 235";
        } else if (mode === "speaking") {
          color = "147 51,234";
        } else if (mode === "thinking") {
          color = "219 39 119";
        } else {
          color = "9 9 11";
        }
      }

      ctx.lineCap = "round";

      if (mode === "idle") {
        ctx.strokeStyle = `rgba(${color}, 0.25)`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, height / 2);
        ctx.lineTo(width - 10, height / 2);
        ctx.stroke();
      } else if (mode === "thinking") {
        ctx.lineWidth = 3;
        ctx.strokeStyle = `rgba(${color}, 0.85)`;
        ctx.beginPath();
        for (let i = 0; i < width; i++) {
          const ratio = i / width;
          const amp = Math.sin(Date.now() / 120) * 8 + 10;
          const y = height / 2 + Math.sin(ratio * Math.PI * 5 + phase) * amp;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
        phase += 0.12;
      } else if (mode === "listening" && analyserRef.current) {
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const volumeFactor = Math.min(average / 90.0, 2.5); // normalization limit

        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.lineWidth = w === 0 ? 3 : 1.5;
          ctx.strokeStyle = `rgba(${color}, ${w === 0 ? "0.85" : w === 1 ? "0.45" : "0.2"})`;
          
          for (let i = 0; i < width; i++) {
            const ratio = i / width;
            const envelope = Math.sin(ratio * Math.PI);
            const frequency = 4 + w * 2.5;
            const amp = (6 + volumeFactor * 22) * envelope;
            const y = height / 2 + Math.sin(ratio * Math.PI * frequency + phase * (w * 0.4 + 1)) * amp;
            
            if (i === 0) ctx.moveTo(i, y);
            else ctx.lineTo(i, y);
          }
          ctx.stroke();
        }
        phase += 0.08;
      } else {
        const speed = mode === "speaking" ? 0.11 : 0.05;
        const ampBase = mode === "speaking" ? 18 : 8;

        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          ctx.lineWidth = w === 0 ? 3 : 1.5;
          ctx.strokeStyle = `rgba(${color}, ${w === 0 ? "0.85" : w === 1 ? "0.45" : "0.2"})`;
          
          for (let i = 0; i < width; i++) {
            const ratio = i / width;
            const envelope = Math.sin(ratio * Math.PI);
            const frequency = 4 + w * 2;
            const noise = Math.sin(Date.now() / 250) * 3;
            const amp = (ampBase + noise) * envelope;
            const y = height / 2 + Math.sin(ratio * Math.PI * frequency + phase * (w * 0.5 + 1)) * amp;
            
            if (i === 0) ctx.moveTo(i, y);
            else ctx.lineTo(i, y);
          }
          ctx.stroke();
        }
        phase += speed;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [mode]);

  return (
    <div className="relative w-full max-w-sm h-36 flex items-center justify-center mx-auto my-4 bg-zinc-500/5 dark:bg-zinc-800/10 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 backdrop-blur-sm overflow-hidden glow-primary">
      <canvas
        ref={canvasRef}
        width={350}
        height={120}
        className="w-full h-full block"
      />
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 dark:bg-zinc-950/60 border border-zinc-200/50 dark:border-zinc-800/50 backdrop-blur-md">
        <span className={`h-1.5 w-1.5 rounded-full ${
          mode === "listening" ? "bg-blue-500 animate-pulse" :
          mode === "speaking" ? "bg-purple-500 animate-bounce" :
          mode === "thinking" ? "bg-pink-500 animate-ping" :
          "bg-zinc-400"
        }`} />
        <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
          {mode === "listening" ? "Listening" :
           mode === "speaking" ? "Jackie Speaking" :
           mode === "thinking" ? "Thinking" :
           "Standby"}
        </span>
      </div>
    </div>
  );
};
