"use client";

import React, { useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

interface VoiceButtonProps {
  onTranscript?: (text: string) => void;
}

export function VoiceButton({ onTranscript }: VoiceButtonProps) {
  const [isRecording, setIsRecording] = useState(false);

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      // Simulate voice capture transcript in Hindi/English
      setTimeout(() => {
        setIsRecording(false);
        onTranscript?.("मुंबई मंडी में 500 किलो प्याज का क्या रेट चल रहा है?");
      }, 2500);
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={toggleRecording}
        className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${
          isRecording
            ? "bg-red-600 text-white animate-pulse shadow-md ring-4 ring-red-400/40"
            : "text-slate-600 dark:text-slate-300 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-slate-800"
        }`}
        title={isRecording ? "Listening... (Speaking)" : "Voice Query Input"}
      >
        {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
      </button>

      {isRecording && (
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-xs animate-bounce">
          Listening... (बोलिए)
        </span>
      )}
    </div>
  );
}
