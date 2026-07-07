import React from 'react';
import { Play, Calendar, CheckCircle2, AlertCircle, Clock, Volume2 } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { speakText } from '../services/voiceService';

export const RecentActivity: React.FC = () => {
  const { submissions, voiceSpeed, soundEnabled } = useAppStore();

  const handleReadNumber = (schemeName: string, refNum: string) => {
    // Split characters with spaces to force clear read out of digits/letters
    const spacedDigits = refNum.split('').join(' ');
    const textToSpeak = `${schemeName} का रिफरेंस नंबर है: ${spacedDigits}.`;
    
    speakText(textToSpeak, {
      rate: voiceSpeed,
      onStart: () => {},
      onEnd: () => {},
    });
  };

  if (submissions.length === 0) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 text-center">
        <p className="text-slate-400 font-medium">कोई पिछला रिकॉर्ड नहीं है / No recent activity found</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <h3 className="text-xl font-bold text-slate-100 mb-4 flex items-center gap-2">
        <span>🕒 पिछला इतिहास / Recent Activity</span>
      </h3>

      <div className="space-y-4">
        {submissions.map((sub) => {
          const isCredited = sub.status === 'Credited';
          const isPending = sub.status === 'Pending';
          
          return (
            <div 
              key={sub.id} 
              className="bg-slate-900/80 border border-slate-800 hover:border-slate-700/80 rounded-xl p-4 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              role="listitem"
            >
              {/* Left Column: Scheme & Ref */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-white">{sub.schemeName}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                    isCredited 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : isPending 
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}>
                    {isCredited ? <CheckCircle2 size={12} /> : isPending ? <Clock size={12} /> : <AlertCircle size={12} />}
                    {isCredited ? 'सफल / Credited' : isPending ? 'प्रक्रिया में / Pending' : sub.status}
                  </span>
                </div>
                
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
                  <span className="font-mono text-slate-300 select-all font-semibold">
                    रिफरेंस: {sub.referenceNumber}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={13} />
                    {sub.date}
                  </span>
                  <span>आवेदक: {sub.applicantName}</span>
                </div>

                {sub.details && (
                  <p className="mt-1 text-sm text-slate-400 bg-slate-950/40 px-2 py-1 rounded border border-slate-900 inline-block">
                    {sub.details}
                  </p>
                )}
              </div>

              {/* Right Column: Audio Listen Call-to-Action */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleReadNumber(sub.schemeName, sub.referenceNumber)}
                  className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600/10 border border-blue-500/30 text-blue-400 font-bold px-4 py-3 rounded-xl hover:bg-blue-600/20 hover:text-white transition-all min-h-[48px] focus:ring-4 focus:ring-blue-500/50"
                  aria-label={`रिफरेंस नंबर सुनें ${sub.schemeName}`}
                >
                  <Volume2 size={18} />
                  <span>नंबर सुनें / Listen Number</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
export default RecentActivity;
