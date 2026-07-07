import React from 'react';
import * as Icons from 'lucide-react';
import { Scheme } from '../types';
import { useAppStore } from '../store/useAppStore';
import { speakText } from '../services/voiceService';

interface SchemeCardProps {
  scheme: Scheme;
  onApply: (schemeId: string) => void;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({ scheme, onApply }) => {
  const { voiceSpeed } = useAppStore();

  // Dynamically resolve icon component
  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    if (IconComponent) {
      return <IconComponent size={32} className="text-blue-400 group-hover:text-blue-300 transition-colors" />;
    }
    return <Icons.HelpCircle size={32} className="text-slate-400" />;
  };

  const handleLearnMore = () => {
    const speechText = `${scheme.hindiName} योजना। लाभ: ${scheme.hindiBenefit}। पात्रता: ${scheme.hindiEligibilityDesc}। ${scheme.hindiDescription}`;
    speakText(speechText, {
      rate: voiceSpeed,
    });
  };

  return (
    <div 
      className="group relative bg-slate-900/60 border-2 border-slate-800 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-300 shadow-lg flex flex-col justify-between"
      role="listitem"
    >
      <div>
        {/* Header Icon + Scheme Name */}
        <div className="flex items-start gap-4">
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/50 group-hover:border-blue-500/30 transition-all">
            {getIcon(scheme.iconName)}
          </div>
          
          <div>
            <span className="text-xs uppercase tracking-wider text-blue-400 font-bold">
              {scheme.agency}
            </span>
            <h3 className="text-xl font-extrabold text-white mt-0.5 leading-tight group-hover:text-blue-200 transition-colors">
              {scheme.hindiName}
            </h3>
            <p className="text-slate-400 font-semibold text-sm leading-snug">
              {scheme.name}
            </p>
          </div>
        </div>

        {/* Benefits Panel */}
        <div className="mt-5 p-4 rounded-xl bg-slate-950/50 border border-slate-800/60">
          <span className="text-xs text-slate-400 font-semibold uppercase block">
            योजना का लाभ / Benefits
          </span>
          <p className="text-lg font-black text-emerald-400 mt-0.5">
            {scheme.hindiBenefit}
          </p>
          <p className="text-xs text-slate-400 font-medium">
            {scheme.benefit}
          </p>
        </div>

        {/* Eligibility Criteria */}
        <div className="mt-4">
          <span className="text-xs text-slate-400 font-semibold uppercase block">
            पात्रता / Eligibility
          </span>
          <p className="text-slate-200 font-medium text-base mt-0.5">
            {scheme.hindiEligibilityDesc}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        {/* Listen Detail Button */}
        <button
          onClick={handleLearnMore}
          className="flex-1 flex items-center justify-center gap-2 bg-slate-800 border border-slate-700 text-white font-bold py-3.5 px-4 rounded-xl hover:bg-slate-700 transition-all min-h-[48px] focus:ring-4 focus:ring-slate-500/50"
          aria-label={`सुनें विवरण ${scheme.hindiName}`}
        >
          <Icons.Volume2 size={20} className="text-blue-400" />
          <span>विवरण सुनें / Detail</span>
        </button>

        {/* Apply/Check Button */}
        <button
          onClick={() => onApply(scheme.id)}
          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-[0_4px_12px_rgba(59,130,246,0.2)] min-h-[48px] focus:ring-4 focus:ring-blue-500/50"
          aria-label={`आवेदन करें ${scheme.hindiName}`}
        >
          <span>जांचें / Check Status</span>
          <Icons.ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};
export default SchemeCard;
