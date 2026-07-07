import React from 'react';
import { Mic, MicOff } from 'lucide-react';

interface MicrophoneButtonProps {
  isListening: boolean;
  status: 'listening' | 'speaking' | 'processing' | 'idle';
  onClick: () => void;
  size?: number;
}

export const MicrophoneButton: React.FC<MicrophoneButtonProps> = ({
  isListening,
  status,
  onClick,
  size = 110,
}) => {
  const isRecording = status === 'listening' || isListening;

  // Visual cues based on assistant status
  const getButtonStyles = () => {
    if (isRecording) {
      return 'bg-red-600 hover:bg-red-700 text-white shadow-[0_0_30px_rgba(239,68,68,0.6)] border-red-500 scale-105';
    }
    if (status === 'speaking') {
      return 'bg-blue-600 hover:bg-blue-700 text-white shadow-[0_0_30px_rgba(37,99,235,0.5)] border-blue-400';
    }
    if (status === 'processing') {
      return 'bg-amber-600 text-white shadow-[0_0_20px_rgba(217,119,6,0.4)] border-amber-500 animate-pulse';
    }
    return 'bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] border-blue-500';
  };

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Container with pulsing halos */}
      <div className="relative flex items-center justify-center p-6">
        {isRecording && (
          <>
            <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-20 animate-ping" />
            <span className="absolute inline-flex h-3/4 w-3/4 rounded-full bg-red-400 opacity-30 animate-pulse" />
          </>
        )}
        {status === 'speaking' && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-15 animate-pulse" />
        )}

        {/* Microphone Button */}
        <button
          onClick={onClick}
          className={`relative z-10 flex items-center justify-center rounded-full border-2 transition-all duration-300 ${getButtonStyles()}`}
          style={{ width: `${size}px`, height: `${size}px` }}
          aria-label={isRecording ? 'आवाज सुनना बंद करें / Stop Listening' : 'बोलने के लिए दबाएं / Tap to speak'}
          aria-pressed={isRecording}
        >
          {isRecording ? (
            <Mic size={size * 0.45} className="animate-pulse" />
          ) : (
            <MicOff size={size * 0.45} className="opacity-90" />
          )}
        </button>
      </div>

      {/* Spoken instructions */}
      <div className="mt-2 text-center">
        {isRecording ? (
          <p className="text-red-400 font-bold text-lg animate-pulse">
            बोलिए, मैं सुन रही हूँ... / Speak, I am listening...
          </p>
        ) : status === 'speaking' ? (
          <p className="text-blue-400 font-bold text-lg">
            मैं बोल रही हूँ... / Assistant is speaking...
          </p>
        ) : status === 'processing' ? (
          <p className="text-amber-400 font-bold text-lg">
            सोच रही हूँ... / Processing...
          </p>
        ) : (
          <p className="text-slate-300 font-bold text-xl">
            दबाएं और बोलें / Tap to Speak
          </p>
        )}
      </div>
    </div>
  );
};
export default MicrophoneButton;
