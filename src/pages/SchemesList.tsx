import React from 'react';
import { ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SchemeCard } from '../components/SchemeCard';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Waveform } from '../components/Waveform';

export const SchemesList: React.FC = () => {
  const { matchedSchemes, navigateTo, resetEligibilityFlow, resetPmKisanForm, resetAyushmanForm } = useAppStore();
  const { voiceStatus, handleMicToggle, processSpeech } = useVoiceAssistant();

  const handleApplyScheme = (schemeId: string) => {
    if (schemeId === 'pm-kisan') {
      resetPmKisanForm();
      navigateTo('pm-kisan-form');
    } else if (schemeId === 'ayushman-bharat') {
      resetAyushmanForm();
      navigateTo('ayushman-form');
    } else {
      alert(`यह योजना डेमो मोड में उपलब्ध नहीं है। PM Kisan या Ayushman Bharat चुनें।`);
    }
  };

  const handleRestart = () => {
    resetEligibilityFlow();
    navigateTo('home');
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-5xl mx-auto w-full px-4 py-6" role="main">
      
      {/* Navigation Headers */}
      <div className="flex justify-between items-center">
        <button
          onClick={handleRestart}
          className="flex items-center gap-2 text-slate-400 hover:text-white font-bold py-2 px-3 rounded-xl hover:bg-slate-900 transition-colors min-h-[48px]"
          aria-label="होम स्क्रीन पर वापस जाएं / Back to Home"
        >
          <ArrowLeft size={20} />
          <span>होम / Home</span>
        </button>
        
        <button
          onClick={() => {
            resetEligibilityFlow();
            navigateTo('eligibility-questions');
          }}
          className="bg-blue-600/10 border border-blue-500/30 text-blue-400 font-bold px-4 py-2.5 rounded-xl hover:bg-blue-600 hover:text-white transition-all min-h-[48px] focus:ring-4 focus:ring-blue-500/50"
          aria-label="पुनः जांचें / Test Eligibility Again"
        >
          <span>फिर से जांचें / Start Over</span>
        </button>
      </div>

      {/* Main Results Title */}
      <div className="text-center py-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-2">
          <Sparkles size={16} className="text-emerald-400" />
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
            योग्यता सूची / Qualified Schemes
          </span>
        </div>
        <h2 className="text-2xl md:text-4xl font-black text-white leading-tight">
          आपके लिए उपयुक्त सरकारी योजनाएं
        </h2>
        <p className="text-slate-400 font-medium mt-1">
          नीचे दिए गए विवरणों को सुनें या आवेदन पत्र की जांच करें।
        </p>
      </div>

      {/* Voice Instruction Box */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-5 shadow-lg">
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-lg font-bold text-white flex items-center justify-center md:justify-start gap-2">
            <span>🗣️ बोलकर चुनें / Voice Activation</span>
          </h3>
          <p className="text-sm text-slate-400 font-medium mt-1 leading-normal">
            माइक दबाकर बोलें: <strong className="text-blue-400 font-bold">"पीएम किसान"</strong> या <strong className="text-blue-400 font-bold">"आयुष्मान"</strong> सीधे जांच शुरू करने के लिए।
          </p>
        </div>
        
        <div className="flex items-center gap-4 shrink-0">
          <MicrophoneButton 
            isListening={voiceStatus === 'listening'} 
            status={voiceStatus} 
            onClick={handleMicToggle}
            size={70}
          />
          <Waveform status={voiceStatus} />
        </div>
      </div>

      {/* Schemes Cards Grid */}
      {matchedSchemes.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-4">
          <AlertCircle size={48} className="text-amber-500 animate-pulse" />
          <div>
            <h3 className="text-xl font-bold text-white">कोई योजना मेल नहीं खाई</h3>
            <p className="text-slate-400 text-sm mt-1 max-w-sm">
              क्षमा करें, आपकी दर्ज की गई जानकारी के आधार पर कोई योजना नहीं मिली। कृपया आय या भूमि की जानकारी सुधार कर फिर से प्रयास करें।
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" role="list">
          {matchedSchemes.map((scheme) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              onApply={handleApplyScheme}
            />
          ))}
        </div>
      )}

    </div>
  );
};
export default SchemesList;
