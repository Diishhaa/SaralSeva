import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Volume2, Home, BarChart2, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Waveform } from '../components/Waveform';

export const ResultView: React.FC = () => {
  const { submissions, lastSubmissionId, navigateTo, voiceSpeed } = useAppStore();
  const { voiceStatus, handleMicToggle, speak, listen } = useVoiceAssistant();
  const [showStatusDetails, setShowStatusDetails] = useState(false);

  // Find current submission
  const currentSub = submissions.find(s => s.id === lastSubmissionId) || submissions[0];

  useEffect(() => {
    if (currentSub) {
      const isPmKisan = currentSub.schemeId === 'pm-kisan';
      const detailMsg = isPmKisan 
        ? `${currentSub.applicantName} जी, आपके पीएम किसान खाता की तीसरी किस्त का भुगतान पंद्रह मार्च दो हज़ार छब्बीस को दो हज़ार रुपये आपके बैंक खाते में जमा कर दिया गया है। आपका रसीद नंबर ${currentSub.referenceNumber} है।`
        : `${currentSub.applicantName} जी, आप आयुष्मान भारत मुफ्त इलाज योजना के लिए पात्र हैं। आपका कार्ड सक्रिय है और कार्ड नंबर है ${currentSub.referenceNumber}।`;
      
      const promptText = `${detailMsg} क्या आप होम स्क्रीन पर वापस जाना चाहते हैं? हाँ या नहीं बोलें।`;
      
      speak(promptText, () => {
        listen();
      });
    }
  }, [currentSub, speak, listen]);

  const handleReadDetails = () => {
    if (!currentSub) return;
    const isPmKisan = currentSub.schemeId === 'pm-kisan';
    const detailMsg = isPmKisan 
      ? `पीएम किसान सम्मान निधि। नाम: ${currentSub.applicantName}। गाँव: ${currentSub.village || 'चांदपुर'}। रसीद नंबर: ${currentSub.referenceNumber}। स्थिति: दो हज़ार रुपये सफलतापूर्वक क्रेडिट हो चुके हैं।`
      : `आयुष्मान भारत स्वास्थ्य कार्ड। नाम: ${currentSub.applicantName}। कार्ड नंबर: ${currentSub.referenceNumber}। स्थिति: सक्रिय और पात्र।`;
    speak(detailMsg);
  };

  const handleBackToHome = () => {
    navigateTo('home');
  };

  if (!currentSub) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-slate-400">कोई डेटा उपलब्ध नहीं है / No results found</p>
        <button onClick={handleBackToHome} className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-xl">
          वापस होम / Go Home
        </button>
      </div>
    );
  }

  const isPmKisan = currentSub.schemeId === 'pm-kisan';

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-xl mx-auto w-full px-4 py-6" role="main">
      
      {/* Success Card container */}
      <div className="bg-slate-900/60 border-2 border-emerald-500/30 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center backdrop-blur-md relative overflow-hidden">
        
        {/* Glow */}
        <div className="absolute top-0 inset-x-0 h-24 bg-emerald-500/5 blur-xl pointer-events-none" />

        {/* Checkmark bubble */}
        <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 size={48} className="text-emerald-400 animate-bounce" />
        </div>

        <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
          जांच सफलतापूर्वक संपन्न हुई!
        </h2>
        <p className="text-emerald-400 font-bold text-base mt-1">
          Query Completed Successfully
        </p>

        {/* Reference details */}
        <div className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl p-5 my-5 text-left">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
            योजना का नाम / Scheme Name
          </span>
          <span className="text-xl font-extrabold text-white block">
            {currentSub.schemeName}
          </span>
          
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-900 pt-4">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                आवेदक / Applicant
              </span>
              <span className="font-bold text-slate-300">
                {currentSub.applicantName}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                तिथि / Date
              </span>
              <span className="font-mono text-sm text-slate-400 font-semibold">
                {currentSub.date}
              </span>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-900 pt-4">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
              रिफरेंस नंबर / Reference ID
            </span>
            <span className="font-mono text-2xl font-black text-blue-400 select-all block mt-0.5 tracking-wider">
              {currentSub.referenceNumber}
            </span>
          </div>
        </div>

        {/* Voice Playback Details Button */}
        <div className="w-full flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleReadDetails}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600/15 border border-blue-500/30 text-blue-400 font-extrabold py-3.5 px-4 rounded-xl hover:bg-blue-600 hover:text-white transition-all min-h-[48px]"
            aria-label="परिणाम का विवरण फिर से सुनें"
          >
            <Volume2 size={20} />
            <span>विवरण सुनें / Play Voice</span>
          </button>
          
          <button
            onClick={() => setShowStatusDetails(!showStatusDetails)}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 border border-slate-700 text-white font-extrabold py-3.5 px-4 rounded-xl hover:bg-slate-700 transition-all min-h-[48px]"
            aria-label="ट्रैक स्टेटस"
          >
            <BarChart2 size={20} className="text-emerald-400" />
            <span>ट्रैक स्टेटस / Track Status</span>
          </button>
        </div>

        {/* Simulative Track Details */}
        {showStatusDetails && (
          <div className="w-full bg-slate-950/40 border border-emerald-500/20 rounded-2xl p-4 mt-4 text-left animate-fade-in">
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <ShieldCheck size={14} />
              <span>सरकारी डेटाबेस से ताज़ा जानकारी / Live Tracking details</span>
            </h4>
            <p className="text-slate-300 text-base leading-normal font-semibold">
              {isPmKisan 
                ? 'पीएम किसान योजना की तीसरी किस्त (₹2,000) आपके आर्यावर्त ग्रामीण बैंक खाते (बैंक खाता नंबर: XXXX-XXXX-9874) में 15 मार्च 2026 को भेज दी गई है। भुगतान पूरी तरह से सफल रहा है।'
                : 'परिवार पहचान पत्र (BH-2024-58972134) के अनुसार, आपका राशन कार्ड आयुष्मान स्वास्थ्य योजना के तहत सक्रिय है। आपको सरकारी और मान्यता प्राप्त अस्पतालों में ₹5 लाख तक का सालाना मुफ्त कैशलेस इलाज मिलेगा।'}
            </p>
          </div>
        )}
      </div>

      {/* Mic Box asking if they want to exit */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-5 flex flex-col items-center justify-center shadow-lg">
        <p className="text-slate-300 font-bold text-center text-sm uppercase tracking-wider mb-2">
          वापस जाने के लिए "हाँ" बोलें / Say "Yes" to go back
        </p>
        <MicrophoneButton 
          isListening={voiceStatus === 'listening'} 
          status={voiceStatus} 
          onClick={handleMicToggle}
          size={70}
        />
        <div className="mt-3">
          <Waveform status={voiceStatus} />
        </div>
      </div>

    </div>
  );
};
export default ResultView;
