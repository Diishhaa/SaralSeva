import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { Home } from './pages/Home';
import { EligibilityFlow } from './pages/EligibilityFlow';
import { SchemesList } from './pages/SchemesList';
import { PMKisanForm } from './pages/PMKisanForm';
import { AyushmanForm } from './pages/AyushmanForm';
import { ResultView } from './pages/ResultView';
import { AccessibilityBar } from './components/AccessibilityBar';
import { SettingsModal } from './components/SettingsModal';
import { stopSpeaking } from './services/voiceService';
import { Settings, Volume2, VolumeX, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

// Sync component to coordinate React Router routes and Zustand state currentView
const RouteCoordinator: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentView, navigateTo, highContrast } = useAppStore();

  // 1. Sync Zustand view change to Router URL path
  useEffect(() => {
    const pathMap: Record<string, string> = {
      'home': '/',
      'eligibility-questions': '/eligibility',
      'eligible-schemes': '/schemes',
      'pm-kisan-form': '/pmkisan',
      'ayushman-form': '/ayushman',
      'result-view': '/result'
    };
    
    const targetPath = pathMap[currentView] || '/';
    if (location.pathname !== targetPath) {
      stopSpeaking(); // Cancel voice readout when navigating between views
      navigate(targetPath);
    }
  }, [currentView, navigate, location.pathname]);

  // 2. Sync Router URL path back to Zustand currentView (handles browser back/forward buttons)
  useEffect(() => {
    const viewMap: Record<string, typeof currentView> = {
      '/': 'home',
      '/eligibility': 'eligibility-questions',
      '/schemes': 'eligible-schemes',
      '/pmkisan': 'pm-kisan-form',
      '/ayushman': 'ayushman-form',
      '/result': 'result-view'
    };

    const targetView = viewMap[location.pathname] || 'home';
    if (currentView !== targetView) {
      navigateTo(targetView);
    }
  }, [location.pathname, currentView, navigateTo]);

  // Apply high contrast body class on initial load
  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrast]);

  return <>{children}</>;
};

// Animated route wrapper
const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="flex-1 flex flex-col w-full"
    >
      {children}
    </motion.div>
  );
};

export const AppContent: React.FC = () => {
  const { soundEnabled, highContrast, toggleSound, toggleHighContrast } = useAppStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white font-sans selection:bg-blue-600/30 selection:text-white">
      
      {/* Universal Header */}
      <header className="w-full bg-slate-900/80 border-b border-slate-800 backdrop-blur-md sticky top-0 z-40 px-4 py-3 shadow-md flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer select-none" onClick={() => useAppStore.getState().navigateTo('home')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-white shadow-md text-lg">
            सरल
          </div>
          <div>
            <h1 className="text-xl font-black text-white leading-tight">
              सरल सेवा <span className="text-blue-500 font-extrabold">/ SaralSeva</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">
              Government Voice Helper
            </p>
          </div>
        </div>

        {/* Global Toolbar buttons */}
        <div className="flex items-center gap-2">
          
          {/* TTS Sound Toggle */}
          <button
            onClick={() => {
              toggleSound();
              stopSpeaking();
            }}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 border ${
              soundEnabled
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 hover:bg-blue-600/20'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
            }`}
            aria-label={soundEnabled ? 'आवाज़ बंद करें / Mute Assistant' : 'आवाज़ चालू करें / Unmute Assistant'}
            title="Assistant voice"
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>

          {/* High Contrast Mode Toggle */}
          <button
            onClick={toggleHighContrast}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 border ${
              highContrast
                ? 'bg-yellow-400 border-yellow-500 text-black hover:bg-yellow-500'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
            aria-label={highContrast ? 'सामान्य रंग योजना / Disable High Contrast' : 'उच्च कंट्रास्ट रंग / Enable High Contrast'}
            title="High Contrast"
          >
            {highContrast ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>

          {/* Settings Modal Toggle */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="सेटिंग्स खोलें / Open Settings"
            title="Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Interactive Workspace */}
      <main className="flex-1 flex flex-col items-center justify-start w-full relative">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
            <Route path="/eligibility" element={<PageWrapper><EligibilityFlow /></PageWrapper>} />
            <Route path="/schemes" element={<PageWrapper><SchemesList /></PageWrapper>} />
            <Route path="/pmkisan" element={<PageWrapper><PMKisanForm /></PageWrapper>} />
            <Route path="/ayushman" element={<PageWrapper><AyushmanForm /></PageWrapper>} />
            <Route path="/result" element={<PageWrapper><ResultView /></PageWrapper>} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Bottom Layout: Accessibility Panel */}
      <AccessibilityBar />

      {/* Privacy Guard & Disclaimer Footer */}
      <footer className="w-full bg-slate-950 border-t border-slate-900 p-4 text-center text-slate-500">
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
            <ShieldAlert size={14} className="text-blue-500 shrink-0" />
            <span>🔒 आपकी सुरक्षा: आपका डेटा केवल इस डिवाइस पर स्टोर रहता है। / Data stays secure on-device.</span>
          </div>
          <p className="text-[11px] font-semibold opacity-70">
            SaralSeva Government Companion Prototype v1.0 • Designed for Low Vision & Accessibility Support
          </p>
        </div>
      </footer>

      {/* Settings Panel Overlay */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

    </div>
  );
};

export default function App() {
  return (
    <HashRouter>
      <RouteCoordinator>
        <AppContent />
      </RouteCoordinator>
    </HashRouter>
  );
}
