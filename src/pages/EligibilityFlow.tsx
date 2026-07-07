import React from 'react';
import { ArrowLeft, Check, X, ShieldQuestion } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Waveform } from '../components/Waveform';

export const EligibilityFlow: React.FC = () => {
  const { currentQuestionIndex, eligibilityAnswers, setEligibilityAnswer, setQuestionIndex, navigateTo } = useAppStore();
  const { voiceStatus, handleMicToggle, processSpeech, speak, listen } = useVoiceAssistant();

  const questionsList = [
    { key: 'isFarmer', text: 'क्या आप एक किसान हैं?', hint: 'Say "Haan" (Yes) or "Nahi" (No)' },
    { key: 'ownsLand', text: 'क्या आपके पास अपनी खेती की ज़मीन है?', hint: 'Say "Haan" (Yes) or "Nahi" (No)' },
    { key: 'hasDisabled', text: 'क्या आपके परिवार में कोई दिव्यांग या विकलांग सदस्य है?', hint: 'Say "Haan" (Yes) or "Nahi" (No)' },
    { key: 'age', text: 'आपकी उम्र कितनी वर्ष है?', hint: 'Say your age in years (e.g., "Chalis" / "40")' },
    { key: 'kidsInSchool', text: 'क्या आपके बच्चे स्कूल में पढ़ाई कर रहे हैं?', hint: 'Say "Haan" (Yes) or "Nahi" (No)' },
    { key: 'incomeCategory', text: 'आपकी सालाना आय का वर्ग क्या है?', hint: 'Say "BPL" (Low income) or "APL" (High income)' }
  ];

  const currentQ = questionsList[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questionsList.length) * 100;

  const handleSelectAnswer = (value: any) => {
    // Convert to spoken text format to feed into the voice controller
    let speechValue = '';
    if (currentQ.key === 'incomeCategory') {
      speechValue = value === 'BPL' ? 'बीपीएल गरीब वर्ग' : 'एपीएल अमीर वर्ग';
    } else if (currentQ.key === 'age') {
      speechValue = `${value} साल`;
    } else {
      speechValue = value ? 'हाँ' : 'नहीं';
    }

    processSpeech(speechValue);
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      const prevIdx = currentQuestionIndex - 1;
      setQuestionIndex(prevIdx);
      // Read out the previous question
      const prevQ = questionsList[prevIdx];
      speak(prevQ.text, () => {
        listen();
      });
    } else {
      navigateTo('home');
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-2xl mx-auto w-full px-4 py-6" role="main">
      
      {/* Back navigation */}
      <button
        onClick={handleBack}
        className="self-start flex items-center gap-2 text-slate-400 hover:text-white font-bold py-2 px-3 rounded-xl hover:bg-slate-900 transition-colors min-h-[48px]"
        aria-label="पीछे जाएं / Go Back"
      >
        <ArrowLeft size={20} />
        <span>पीछे जाएं / Back</span>
      </button>

      {/* Progress Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-4 relative overflow-hidden backdrop-blur-md">
        
        {/* Progress Bar */}
        <div>
          <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            <span>प्रगति / Questionnaire Progress</span>
            <span>{currentQuestionIndex + 1} / {questionsList.length}</span>
          </div>
          <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Panel */}
        <div className="text-center py-6 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4">
            <ShieldQuestion size={36} className="text-blue-400" />
          </div>
          
          <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
            {currentQ.text}
          </h2>
          
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">
            💡 {currentQ.hint}
          </p>
        </div>

        {/* Touch Selection Fallbacks */}
        <div className="border-t border-slate-800/80 pt-6 mt-2">
          {currentQ.key === 'age' ? (
            /* Age Picker Controls */
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[25, 35, 45, 55, 65, 75].map((ageVal) => (
                <button
                  key={ageVal}
                  onClick={() => handleSelectAnswer(ageVal)}
                  className="bg-slate-800 hover:bg-blue-600 border border-slate-700 hover:border-blue-500 text-white font-extrabold px-6 py-4 rounded-2xl transition-all text-xl focus:ring-4 focus:ring-blue-500/50 min-h-[48px]"
                  aria-label={`${ageVal} वर्ष / ${ageVal} years`}
                >
                  {ageVal} वर्ष / Years
                </button>
              ))}
            </div>
          ) : currentQ.key === 'incomeCategory' ? (
            /* Income selection buttons */
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleSelectAnswer('BPL')}
                className="flex flex-col items-center justify-center bg-slate-800 hover:bg-emerald-600 border border-slate-700 hover:border-emerald-500 text-white p-5 rounded-2xl transition-all focus:ring-4 focus:ring-emerald-500/50 min-h-[48px]"
                aria-label="कम आय वर्ग / BPL"
              >
                <span className="text-2xl font-black">कम आय वर्ग</span>
                <span className="text-xs text-slate-300 font-bold mt-1">BPL (Low Income)</span>
              </button>
              <button
                onClick={() => handleSelectAnswer('APL')}
                className="flex flex-col items-center justify-center bg-slate-800 hover:bg-blue-600 border border-slate-700 hover:border-blue-500 text-white p-5 rounded-2xl transition-all focus:ring-4 focus:ring-blue-500/50 min-h-[48px]"
                aria-label="अधिक आय वर्ग / APL"
              >
                <span className="text-2xl font-black">सामान्य आय वर्ग</span>
                <span className="text-xs text-slate-300 font-bold mt-1">APL (High Income)</span>
              </button>
            </div>
          ) : (
            /* Haan / Nahi yes/no triggers */
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleSelectAnswer(true)}
                className="flex items-center justify-center gap-2 bg-slate-850 hover:bg-emerald-600 border-2 border-emerald-500/30 hover:border-emerald-400 text-white py-4.5 px-6 rounded-2xl transition-all text-2xl font-black focus:ring-4 focus:ring-emerald-500/50 min-h-[48px]"
                aria-label="हाँ / Yes"
              >
                <Check size={28} className="text-emerald-400" />
                <span>हाँ / Yes</span>
              </button>
              <button
                onClick={() => handleSelectAnswer(false)}
                className="flex items-center justify-center gap-2 bg-slate-850 hover:bg-red-600 border-2 border-red-500/30 hover:border-red-400 text-white py-4.5 px-6 rounded-2xl transition-all text-2xl font-black focus:ring-4 focus:ring-red-500/50 min-h-[48px]"
                aria-label="नहीं / No"
              >
                <X size={28} className="text-red-400" />
                <span>नहीं / No</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Mic control to reply with voice */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex flex-col items-center justify-center shadow-lg">
        <MicrophoneButton 
          isListening={voiceStatus === 'listening'} 
          status={voiceStatus} 
          onClick={handleMicToggle}
          size={90}
        />
        <div className="mt-3">
          <Waveform status={voiceStatus} />
        </div>
      </div>

    </div>
  );
};
export default EligibilityFlow;
