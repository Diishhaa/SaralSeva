import React from 'react';
import { ArrowLeft, Check, X, ShieldCheck, User, MapPin, AlertCircle, RefreshCw } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Waveform } from '../components/Waveform';
import { speakText } from '../services/voiceService';

export const PMKisanForm: React.FC = () => {
  const { pmKisanForm, updatePmKisanForm, navigateTo, submitPmKisan, resetPmKisanForm, voiceSpeed } = useAppStore();
  const { voiceStatus, handleMicToggle, speak, listen } = useVoiceAssistant();

  const handleBack = () => {
    resetPmKisanForm();
    navigateTo('home');
  };

  const handleIdTypeChange = (type: 'Aadhaar' | 'Mobile' | 'Registration') => {
    updatePmKisanForm({ idType: type, idValue: '' });
    if (type === 'Aadhaar') {
      speak('कृपया बारह अंकों का आधार नंबर बोलें।', () => listen());
    } else if (type === 'Mobile') {
      speak('कृपया दस अंकों का मोबाइल नंबर बोलें।', () => listen());
    } else {
      speak('अपना रजिस्ट्रेशन नंबर बोलें।', () => listen());
    }
  };

  const handleManualInput = (val: string) => {
    updatePmKisanForm({ idValue: val.replace(/\D/g, '') });
  };

  const handleConfirmSubmit = () => {
    updatePmKisanForm({ step: 'submitting' });
    speak('ठीक है, आवेदन जमा किया जा रहा है। थोड़ा इंतज़ार करें।');
    setTimeout(() => {
      submitPmKisan();
    }, 1500);
  };

  const handleRejectConfirm = () => {
    updatePmKisanForm({ idValue: '', step: 'filling' });
    speak('कोई बात नहीं। अपना आधार नंबर फिर से बोलें।', () => {
      listen();
    });
  };

  const handleRepeatDetails = () => {
    const spaced = pmKisanForm.idValue.split('').join(' ');
    const textToSpeak = `आवेदक का नाम: ${pmKisanForm.name}। गाँव: ${pmKisanForm.village}। आधार नंबर: ${spaced}। क्या यह जानकारी सही है? हाँ या नहीं बोलें।`;
    speak(textToSpeak, () => {
      listen();
    });
  };

  const getMaskedId = () => {
    const val = pmKisanForm.idValue;
    if (val.length >= 4) {
      return `XXXX-XXXX-${val.slice(-4)}`;
    }
    return 'XXXX-XXXX-1234';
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

      {/* Govt Brand Topbar */}
      <header className="bg-emerald-950 border border-emerald-800 rounded-3xl p-5 flex items-center gap-4 shadow-md">
        <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center font-black text-white text-2xl shrink-0">
          PMK
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-white leading-tight">
            PM-KISAN Samman Nidhi
          </h2>
          <p className="text-emerald-400 font-bold text-xs uppercase tracking-wider">
            कृषि एवं किसान कल्याण मंत्रालय / Dept of Agriculture & Farmers Welfare
          </p>
        </div>
      </header>

      {/* Dynamic step view */}
      {pmKisanForm.step === 'filling' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-5 backdrop-blur-md">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xl font-bold text-white leading-tight">
              लाभार्थी स्थिति चेक / Beneficiary Status
            </h3>
            <p className="text-slate-400 text-xs font-semibold mt-0.5">
              अपनी पहचान आईडी चुनकर बोलें या लिखें / Choose your ID type below:
            </p>
          </div>

          {/* Radio ID Selection */}
          <div className="grid grid-cols-3 gap-2">
            {(['Aadhaar', 'Mobile', 'Registration'] as const).map((type) => (
              <button
                key={type}
                onClick={() => handleIdTypeChange(type)}
                className={`py-3 px-2 rounded-xl border font-bold text-sm transition-all focus:ring-2 focus:ring-blue-500/50 ${
                  pmKisanForm.idType === type
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-850 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
                aria-label={`${type} चयन करें`}
              >
                {type === 'Aadhaar' ? 'आधार / Aadhaar' : type === 'Mobile' ? 'मोबाइल / Mobile' : 'पंजीकरण / Reg ID'}
              </button>
            ))}
          </div>

          {/* Input field display */}
          <div className="flex flex-col gap-2">
            <label htmlFor="id-value-input" className="text-sm font-bold text-slate-300">
              दर्ज नंबर / Enter {pmKisanForm.idType} Number:
            </label>
            <input
              id="id-value-input"
              type="text"
              pattern="[0-9]*"
              inputMode="numeric"
              value={pmKisanForm.idValue}
              onChange={(e) => handleManualInput(e.target.value)}
              placeholder={`Enter ${pmKisanForm.idType} Number (e.g. 12 digits)`}
              className="bg-slate-950 border-2 border-slate-800 focus:border-blue-500 rounded-2xl px-5 py-4 text-xl text-white font-mono placeholder:text-slate-700 focus:outline-none transition-colors"
              aria-label={`${pmKisanForm.idType} नंबर दर्ज करें`}
            />
          </div>

          {/* Guidelines Voice hint */}
          <div className="bg-blue-500/5 border border-blue-500/10 p-3 rounded-2xl flex items-center gap-2">
            <AlertCircle size={18} className="text-blue-400" />
            <p className="text-xs text-slate-400 font-semibold leading-normal">
              बिना कीबोर्ड के भी, सीधे माइक चालू करके अपना नंबर बोलें।
            </p>
          </div>

          {/* Manual Submit fallback */}
          {pmKisanForm.idValue.length >= 10 && (
            <button
              onClick={() => updatePmKisanForm({ step: 'confirming' })}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl text-lg focus:ring-4 focus:ring-emerald-500/50 transition-colors"
            >
              आगे बढ़ें / Proceed
            </button>
          )}
        </div>
      )}

      {/* Confirmation View (Layer 3) */}
      {pmKisanForm.step === 'confirming' && (
        <div className="bg-slate-900/60 border-2 border-amber-500/30 rounded-3xl p-6 shadow-xl flex flex-col gap-5 backdrop-blur-md animate-pulse-slow">
          <div className="text-center pb-2 border-b border-slate-800">
            <div className="w-14 h-14 bg-amber-500/10 border border-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <ShieldCheck size={28} className="text-amber-500" />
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
                <span className="text-xs text-slate-500 font-bold uppercase block">आवेदक का नाम / Name</span>
                <span className="text-lg font-bold text-slate-200">{pmKisanForm.name}</span>
              </div>
            </div>
            
            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <div className="font-bold text-slate-400 text-sm select-none">ID</div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase block">आधार नंबर / Masked Aadhaar</span>
                <span className="text-lg font-mono font-bold text-slate-200">{getMaskedId()}</span>
              </div>
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
              <MapPin size={24} className="text-slate-400" />
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase block">गाँव / Village</span>
                <span className="text-lg font-bold text-slate-200">{pmKisanForm.village}</span>
              </div>
            </div>
          </div>

          {/* Confirm Actions */}
          <div className="grid grid-cols-2 gap-3 mt-2">
            <button
              onClick={handleConfirmSubmit}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 px-6 rounded-2xl text-lg focus:ring-4 focus:ring-emerald-500/50"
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
      {pmKisanForm.step === 'submitting' && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 shadow-xl text-center flex flex-col items-center justify-center gap-4">
          <svg className="animate-spin h-10 w-10 text-emerald-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <div>
            <h3 className="text-xl font-bold text-white">प्रक्रिया जारी है... / Submitting...</h3>
            <p className="text-slate-400 text-sm mt-1">
              सरकारी सर्वर से आपका डेटा प्राप्त किया जा रहा है।
            </p>
          </div>
        </div>
      )}

      {/* Mic box */}
      {pmKisanForm.step !== 'submitting' && (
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
export default PMKisanForm;
