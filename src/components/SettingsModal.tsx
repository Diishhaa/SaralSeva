import React, { useState, useEffect } from 'react';
import { X, Trash2, Key, Sliders, Shield } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { openaiKey, sarvamKey, demoMode, setApiKeys, toggleDemoMode, clearMemory } = useAppStore();
  const [localOpenAIKey, setLocalOpenAIKey] = useState(openaiKey);
  const [localSarvamKey, setLocalSarvamKey] = useState(sarvamKey);
  const [localDemoMode, setLocalDemoMode] = useState(demoMode);

  useEffect(() => {
    if (isOpen) {
      setLocalOpenAIKey(openaiKey);
      setLocalSarvamKey(sarvamKey);
      setLocalDemoMode(demoMode);
    }
  }, [isOpen, openaiKey, sarvamKey, demoMode]);

  if (!isOpen) return null;

  const handleSave = () => {
    setApiKeys(localOpenAIKey.trim(), localSarvamKey.trim());
    if (localDemoMode !== demoMode) {
      toggleDemoMode();
    }
    onClose();
  };

  const handleClear = () => {
    if (window.confirm('क्या आप अपनी सभी सेव की गई जानकारी को मिटाना चाहते हैं? This will clear all local memory.')) {
      clearMemory();
      setLocalOpenAIKey('');
      setLocalSarvamKey('');
      setLocalDemoMode(true);
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div 
        className="w-full max-w-lg bg-slate-900 border-2 border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-850 px-6 py-4.5 bg-slate-950">
          <div className="flex items-center gap-2">
            <Sliders className="text-blue-500" size={22} />
            <h2 id="settings-title" className="text-xl font-extrabold text-white">
              सेटिंग्स पैनल / Settings
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white rounded-full p-2 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="पैनल बंद करें / Close Settings"
          >
            <X size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[70vh]">
          
          {/* OpenAI Key */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-300 flex items-center gap-1.5" htmlFor="openai-key">
              <Key size={16} className="text-blue-400" />
              <span>OpenAI API Key (स्मार्ट AI के लिए)</span>
            </label>
            <input
              type="password"
              id="openai-key"
              value={localOpenAIKey}
              onChange={(e) => setLocalOpenAIKey(e.target.value)}
              placeholder="sk-..."
              className="bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-700 focus:outline-none transition-colors"
            />
          </div>

          {/* Sarvam Key */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-slate-300 flex items-center gap-1.5" htmlFor="sarvam-key">
              <Key size={16} className="text-blue-400" />
              <span>Sarvam AI API Key (प्राकृतिक आवाज़ के लिए)</span>
            </label>
            <input
              type="password"
              id="sarvam-key"
              value={localSarvamKey}
              onChange={(e) => setLocalSarvamKey(e.target.value)}
              placeholder="Enter Sarvam AI Subscription Key"
              className="bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-white placeholder:text-slate-700 focus:outline-none transition-colors"
            />
          </div>

          {/* Demo Mode Toggle */}
          <div className="flex items-center justify-between bg-slate-950 border border-slate-850 p-4 rounded-2xl">
            <div className="flex items-start gap-3">
              <Shield className="text-blue-400 mt-0.5" size={20} />
              <div>
                <span className="font-bold text-white text-base block">डेमो मोड / Demo Mode</span>
                <span className="text-xs text-slate-400 font-semibold block">बिना चाबी के परीक्षण करने के लिए</span>
              </div>
            </div>
            <button
              onClick={() => setLocalDemoMode(!localDemoMode)}
              className={`w-14 h-8.5 rounded-full p-1 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                localDemoMode ? 'bg-blue-600' : 'bg-slate-800'
              }`}
              aria-label="डेमो मोड चालू/बंद करें"
            >
              <div 
                className={`w-6.5 h-6.5 rounded-full bg-white transition-all shadow-md ${
                  localDemoMode ? 'translate-x-5.5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Clear Cache Button */}
          <button
            onClick={handleClear}
            className="flex items-center justify-center gap-2 bg-red-650/15 border border-red-500/20 text-red-400 font-bold py-3.5 px-4 rounded-xl hover:bg-red-600 hover:text-white transition-all min-h-[48px]"
            aria-label="सारी जानकारी साफ करें / Clear Memory"
          >
            <Trash2 size={18} />
            <span>मेमोरी साफ करें / Clear Memory</span>
          </button>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-850 px-6 py-4 bg-slate-950">
          <button 
            onClick={onClose} 
            className="px-5 py-3 border border-slate-800 hover:bg-slate-900 rounded-xl text-slate-300 font-bold transition-all min-h-[48px]"
          >
            रद्द करें / Cancel
          </button>
          <button 
            onClick={handleSave} 
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-extrabold transition-all shadow-[0_4px_12px_rgba(59,130,246,0.2)] min-h-[48px]"
          >
            सुरक्षित करें / Save
          </button>
        </div>

      </div>
    </div>
  );
};
export default SettingsModal;
