import React from 'react';
import { Eye, EyeOff, Volume2, VolumeX, Type, Languages, Trash2, Sliders } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const AccessibilityBar: React.FC = () => {
  const {
    highContrast,
    soundEnabled,
    language,
    voiceSpeed,
    toggleHighContrast,
    toggleSound,
    setLanguage,
    setVoiceSpeed,
    clearMemory
  } = useAppStore();

  const handleLanguageToggle = () => {
    if (language === 'hi') {
      setLanguage('en');
    } else if (language === 'en') {
      setLanguage('hi-EN');
    } else {
      setLanguage('hi');
    }
  };

  const handleSpeedToggle = () => {
    if (voiceSpeed === 0.75) {
      setVoiceSpeed(0.85); // Standard slow
    } else if (voiceSpeed === 0.85) {
      setVoiceSpeed(1.0);  // Normal
    } else {
      setVoiceSpeed(0.75); // Extra slow
    }
  };

  const handleTextScaleToggle = () => {
    const currentScale = document.documentElement.style.fontSize;
    if (!currentScale || currentScale === '18px') {
      document.documentElement.style.fontSize = '22px'; // A+ Large
    } else if (currentScale === '22px') {
      document.documentElement.style.fontSize = '26px'; // A++ Extra Large
    } else {
      document.documentElement.style.fontSize = '18px'; // Reset/Standard
    }
  };

  const getLanguageLabel = () => {
    if (language === 'hi') return 'हिन्दी (Hindi)';
    if (language === 'en') return 'English';
    return 'Hinglish (हिन्दी-EN)';
  };

  const getSpeedLabel = () => {
    if (voiceSpeed === 0.75) return 'बहुत धीमा / Very Slow';
    if (voiceSpeed === 0.85) return 'धीमा / Slow';
    return 'सामान्य / Normal';
  };

  return (
    <div className="w-full bg-slate-900 border-y border-slate-800 p-4 shadow-inner" role="region" aria-label="Accessibility Settings">
      <div className="max-w-6xl mx-auto flex flex-wrap gap-4 items-center justify-between">
        
        {/* Title */}
        <div className="flex items-center gap-2">
          <Sliders className="text-blue-400" size={20} />
          <span className="font-bold text-sm text-slate-300 uppercase tracking-wider">
            सहायता विकल्प / Access Settings
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-3 items-center">
          
          {/* Contrast Button */}
          <button
            onClick={toggleHighContrast}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-semibold text-base min-h-[48px] transition-colors focus:ring-4 focus:ring-blue-500/50 ${
              highContrast
                ? 'bg-yellow-400 border-yellow-500 text-black hover:bg-yellow-500'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
            aria-label={highContrast ? 'उच्च कंट्रास्ट बंद करें / Disable High Contrast' : 'उच्च कंट्रास्ट चालू करें / Enable High Contrast'}
          >
            {highContrast ? <EyeOff size={20} /> : <Eye size={20} />}
            <span>कंट्रास्ट / Contrast</span>
          </button>

          {/* Sound Mute Button */}
          <button
            onClick={toggleSound}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-semibold text-base min-h-[48px] transition-colors focus:ring-4 focus:ring-blue-500/50 ${
              soundEnabled
                ? 'bg-blue-600 border-blue-500 text-white hover:bg-blue-700'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
            }`}
            aria-label={soundEnabled ? 'आवाज़ बंद करें / Mute Voice Output' : 'आवाज़ चालू करें / Unmute Voice Output'}
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            <span>{soundEnabled ? 'आवाज़ चालू / Voice ON' : 'आवाज़ बंद / Voice OFF'}</span>
          </button>

          {/* Font Size Button */}
          <button
            onClick={handleTextScaleToggle}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white font-semibold text-base min-h-[48px] hover:bg-slate-700 focus:ring-4 focus:ring-blue-500/50"
            aria-label="लिखावट का आकार बदलें / Change Text Size"
          >
            <Type size={20} />
            <span>अक्षर आकार / Text Size</span>
          </button>

          {/* Voice Speed Toggle */}
          <button
            onClick={handleSpeedToggle}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white font-semibold text-base min-h-[48px] hover:bg-slate-700 focus:ring-4 focus:ring-blue-500/50"
            aria-label="बोलने की गति बदलें / Change Speaking Speed"
          >
            <span>गति: {getSpeedLabel()}</span>
          </button>

          {/* Language Toggle */}
          <button
            onClick={handleLanguageToggle}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-blue-600 bg-slate-800 text-white font-semibold text-base min-h-[48px] hover:bg-slate-700 focus:ring-4 focus:ring-blue-500/50"
            aria-label="भाषा बदलें / Change Language"
          >
            <Languages size={20} className="text-blue-400" />
            <span>{getLanguageLabel()}</span>
          </button>

          {/* Clear Cache Button */}
          <button
            onClick={() => {
              if (window.confirm('क्या आप अपनी सभी सेव की गई जानकारी को मिटाना चाहते हैं? This will clear all local memory.')) {
                clearMemory();
              }
            }}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-red-900 bg-red-950/40 text-red-300 font-semibold text-base min-h-[48px] hover:bg-red-900 hover:text-white transition-colors focus:ring-4 focus:ring-red-500/50"
            aria-label="मेमोरी साफ करें / Clear Memory"
          >
            <Trash2 size={18} />
            <span>मेमोरी साफ़ / Clear Data</span>
          </button>

        </div>

      </div>
    </div>
  );
};
export default AccessibilityBar;
