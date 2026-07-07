import React from 'react';
import { ArrowLeft, Check, X, ShieldCheck, User, Globe, AlertCircle, RefreshCw } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Waveform } from '../components/Waveform';
import { STATES_LIST } from '../data/schemes';

export const AyushmanForm: React.FC = () => {
  const { ayushmanForm, updateAyushmanForm, navigateTo, submitAyushman, resetAyushmanForm } = useAppStore();
  const { voiceStatus, handleMicToggle, speak, listen } = useVoiceAssistant();

  const handleBack = () => {
    resetAyushmanForm();
    navigateTo('home');
  };

  const handleStateChange = (stateName: string) => {
    updateAyushmanForm({ state: stateName });
    speak(`${stateName} राज्य चुना गया है। कृपया अपना राशन कार्ड नंबर बोलें।`, () => listen());
  };

  const handleManualInput = (val: string) => {
    updateAyushmanForm({ rationCard: val.replace(/\D/g, '') });
  };

  const handleConfirmSubmit = () => {
    updateAyushmanForm({ step: 'submitting' });
    speak('ठीक है, आयुष्मान भारत रिकॉर्ड की जांच की जा रही है। थोड़ा इंतज़ार करें।');
    setTimeout(() => {
      submitAyushman();
    }, 1500);
  };

  const handleRejectConfirm = () => {
    updateAyushmanForm({ rationCard: '', step: 'filling' });
    speak('कोई बात नहीं। अपना राशन कार्ड नंबर फिर से बोलें।', () => {
      listen();
    });
  };

  const handleRepeatDetails = () => {
    const spaced = ayushmanForm.rationCard.split('').join(' ');
    const textToSpeak = `आवेदक का नाम: ${ayushmanForm.name}। राज्य: ${ayushmanForm.state}। राशन कार्ड नंबर: ${spaced}। क्या यह जानकारी सही है? हाँ या नहीं बोलें।`;
    speak(textToSpeak, () => {
      listen();
    });
  };

  const getMaskedCard = () => {
    const val = ayushmanForm.rationCard;
    if (val.length >= 4) {
      return `${val.slice(0, 4)}-XXXX-XXXX`;
    }
    return '1023-XXXX-XXXX';
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-2xl mx-auto w-full px-4 py-6" role="main">
      
      {/* Back button */}
      <button
        onClick={handleBack}
        className="self-start flex items-center gap-2 text-slate-400 hover:text-white font-bold py-2 px-3 rounded-xl hover:bg-slate-900 transition-colors min-h-[48px]"
        aria-label="पीछे जाएं / Go Back"
      >
        <ArrowLeft size={20} />
        <span>वापस / Back</span>
      </button>

      {/* Govt Brand Topbar - PMJAY orange theme */}
      <header className="bg-orange-950 border border-orange-900 rounded-3xl p-5 flex items-center gap-4 shadow-md">
        <div className="w-14 h-14 bg-orange-600 rounded-2xl flex items-center justify-center font-black text-white text-2xl shrink-0">
          PMJ
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-white leading-tight">
            Ayushman Bharat - PM-JAY
          </h2>
          <p className="text-orange-400 font-bold text-xs uppercase tracking-wider">
            राष्ट्रीय स्वास्थ्य प्राधिकरण / National Health Authority
          </p>
        </div>
      </header>

      {/* Dynamic step view */}
      {ayushmanForm.step === 'filling' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-5 backdrop-blur-md">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xl font-bold text-orange-400 leading-tight">
              क्या मैं पात्र हूँ? / Am I Eligible?
            </h3>
            <p className="text-slate-400 text-xs font-semibold mt-0.5">
              अपना राज्य चुनें और राशन कार्ड नंबर बोलें / Choose state & enter Ration Card:
            </p>
          </div>

          {/* State Selector Dropdown */}
          <div className="flex flex-col gap-2">
            <label htmlFor="state-select" className="text-sm font-bold text-slate-300">
              राज्य / Select State:
            </label>
            <select
              id="state-select"
              value={ayushmanForm.state}
              onChange={(e) => handleStateChange(e.target.value)}
              className="bg-slate-950 border-2 border-slate-800 focus:border-orange-500 rounded-2xl px-4 py-3.5 text-lg text-white font-bold focus:outline-none transition-colors"
              aria-label="अपना राज्य चुनें"
            >
              {STATES_LIST.map((st) => (
                <option key={st.code} value={st.name}>
                  {st.hindiName} / {st.name}
                </option>
              ))}
            </select>
          </div>

          {/* Input field display */}
          <div className="flex flex-col gap-2">
            <label htmlFor="ration-input" className="text-sm font-bold text-slate-300">
              राशन कार्ड नंबर / Ration Card Number:
            </label>
            <input
              id="ration-input"
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
              value={ayushmanForm.rationCard}
              onChange={(e) => handleManualInput(e.target.value)}
              placeholder="Enter Ration Card Number (e.g. 12 digits)"
              className="bg-slate-950 border-2 border-slate-800 focus:border-orange-500 rounded-2xl px-5 py-4 text-xl text-white font-mono placeholder:text-slate-700 focus:outline-none transition-colors"
              aria-label="राशन कार्ड नंबर दर्ज करें"
            />
          </div>

          {/* Guidelines Voice hint */}
          <div className="bg-orange-500/5 border border-orange-500/10 p-3 rounded-2xl flex items-center gap-2">
            <AlertCircle size={18} className="text-orange-400" />
            <p className="text-xs text-slate-400 font-semibold leading-normal">
              सीधे माइक बटन दबाकर अपना राशन कार्ड नंबर बोलें। कीबोर्ड की आवश्यकता नहीं है।
            </p>
          </div>

          {/* Manual Submit fallback */}
          {ayushmanForm.rationCard.length >= 8 && (
            <button
              onClick={() => updateAyushmanForm({ step: 'confirming' })}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-2xl text-lg focus:ring-4 focus:ring-orange-500/50 transition-colors"
            >
              आगे बढ़ें / Proceed
            </button>
          )}
        </div>
      )}

      {/* Confirmation View (Layer 3) */}
      {ayushmanForm.step === 'confirming' && (
        <div className="bg-slate-900/60 border-2 border-orange-500/30 rounded-3xl p-6 shadow-xl flex flex-col gap-5 backdrop-blur-md animate-pulse-slow">
          <div className="text-center pb-2 border-b border-slate-800">
            <div className="w-14 h-14 bg-orange-500/10 border border-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <ShieldCheck size={28} className="text-orange-500" />
            </div>
            <h3 className="text-xl font-bold text-white">पुष्टि करें / Verify Details</h3>
            <p className="text-slate-400 text-xs font-semibold mt-0.5">
              कृपया सुनिश्चित करें कि यह जानकारी सही है:
            </p>
          </div>

          {/* Verified card items */}
          <div className="space-y-3">
            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <User size={24} className="text-slate-400" />
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase block">लाभार्थी का नाम / Beneficiary Name</span>
                <span className="text-lg font-bold text-slate-200">{ayushmanForm.name}</span>
              </div>
            </div>
            
            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <div className="font-bold text-slate-400 text-sm select-none">ID</div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase block">राशन कार्ड नंबर / Ration Card Number</span>
                <span className="text-lg font-mono font-bold text-slate-200">{getMaskedCard()}</span>
              </div>
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <Globe size={24} className="text-slate-400" />
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase block">राज्य / State</span>
                <span className="text-lg font-bold text-slate-200">{ayushmanForm.state}</span>
              </div>
            </div>
          </div>

          {/* Confirm Actions */}
          <div className="grid grid-cols-2 gap-3 mt-2">
            <button
              onClick={handleConfirmSubmit}
              className="flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-4 px-6 rounded-2xl text-lg focus:ring-4 focus:ring-orange-500/50"
              aria-label="पुष्टि करें और जमा करें"
            >
              <Check size={20} />
              <span>हाँ, सही है / Confirm</span>
            </button>
            
            <button
              onClick={handleRejectConfirm}
              className="flex items-center justify-center gap-2 bg-slate-850 hover:bg-red-600 border border-slate-800 hover:border-red-500 text-white font-extrabold py-4 px-6 rounded-2xl text-lg focus:ring-4 focus:ring-red-500/50"
              aria-label="बदलें"
            >
              <X size={20} />
              <span>गलत है / Edit</span>
            </button>
          </div>

          {/* Repeat Details button */}
          <button
            onClick={handleRepeatDetails}
            className="flex items-center justify-center gap-2 py-3 border border-slate-800 rounded-xl bg-slate-950/30 hover:bg-slate-900 text-slate-400 hover:text-white font-bold"
            aria-label="जानकारी दोबारा सुनें"
          >
            <RefreshCw size={16} />
            <span>दोबारा सुनें / Repeat Voice</span>
          </button>
        </div>
      )}

      {/* Submitting step loader */}
      {ayushmanForm.step === 'submitting' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 shadow-xl text-center flex flex-col items-center justify-center gap-4">
          <svg className="animate-spin h-10 w-10 text-orange-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <div>
            <h3 className="text-xl font-bold text-white">खोज जारी है... / Searching...</h3>
            <p className="text-slate-400 text-sm mt-1">
              आयुष्मान भारत डेटाबेस से पात्रता रिकॉर्ड का मिलान किया जा रहा है।
            </p>
          </div>
        </div>
      )}

      {/* Mic box */}
      {ayushmanForm.step !== 'submitting' && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex flex-col items-center justify-center shadow-lg">
          <MicrophoneButton 
            isListening={voiceStatus === 'listening'} 
            status={voiceStatus} 
            onClick={handleMicToggle}
            size={80}
          />
          <div className="mt-3">
            <Waveform status={voiceStatus} />
          </div>
        </div>
      )}

    </div>
  );
};
export default AyushmanForm;
