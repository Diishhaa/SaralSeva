import React from 'react';

interface WaveformProps {
  status: 'listening' | 'speaking' | 'processing' | 'idle';
}

export const Waveform: React.FC<WaveformProps> = ({ status }) => {
  if (status === 'idle') return null;

  const barCount = 12;
  const bars = Array.from({ length: barCount }, (_, i) => i);

  // Height and animation details based on state
  const getAnimationClass = () => {
    switch (status) {
      case 'listening':
        return 'animate-bounce';
      case 'speaking':
        return 'animate-pulse';
      case 'processing':
        return 'animate-spin';
      default:
        return '';
    }
  };

  return (
    <div 
      className="flex items-center justify-center gap-1.5 h-12 py-2 px-4 rounded-full bg-slate-900/60 border border-slate-700/50 backdrop-blur-md"
      aria-hidden="true"
    >
      {status === 'processing' ? (
        <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm">
          <svg className="animate-spin h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>समझ रहा हूँ... / Thinking...</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 h-6">
          {bars.map((bar) => {
            // Random initial heights for a natural look
            const delay = (bar * 0.1).toFixed(1);
            const height = 15 + Math.sin(bar) * 10;
            const barBg = status === 'listening' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.5)]';

            return (
              <span
                key={bar}
                className={`w-1 rounded-full ${barBg}`}
                style={{
                  height: `${height}px`,
                  animation: status !== 'idle' ? `wave-pulse 1.2s ease-in-out infinite alternate` : 'none',
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
