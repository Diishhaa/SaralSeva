import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { Waveform } from '../components/Waveform';
import { RecentActivity } from '../components/RecentActivity';
import { Play, Sparkles, AlertTriangle, KeyRound } from 'lucide-react';

export const Home: React.FC = () => {
  const { voiceStatus, transcript, handleMicToggle, processSpeech } = useVoiceAssistant();
  const { demoMode, openaiKey, setApiKeys } = useAppStore();
  const [showKeyInput, setShowKeyInput] = useState(!openaiKey && !demoMode);
  const [localKey, setLocalKey] = useState('');

  const examplePrompts = [
    { text: 'पीएम किसान चेक करो', desc: 'Check PM Kisan status' },
    { text: 'योजना ढूंढो', desc: 'Find eligible government schemes' },
    { text: 'आयुष्मान भारत चेक', desc: 'Check Ayushman health card eligibility' },
    { text: 'नंबर सुनाओ', desc: 'Listen to last saved reference number' }
  ];

  const handlePromptClick = (promptText: string) => {
    processSpeech(promptText);
  };

  const handleSaveKey = () => {
    if (localKey.trim()) {
      setApiKeys(localKey.trim(), '');
      setShowKeyInput(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full px-4 py-6" role="main">
      
      {/* Brand Header */}
      <div className="text-center mt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-3 animate-pulse">
          <Sparkles size={16} className="text-blue-400" />
          <span className="text-sm font-bold text-blue-400 uppercase tracking-widest">
            डिजिटल इंडिया - सरल सेवा / SaralSeva
          </span>
        </div>
        <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-none">
          सरकारी योजनाएं, अब बोलकर / Government Services by Voice
        </h2>
        <p className="text-lg text-slate-400 font-medium max-w-xl mx-auto mt-2.5">
          कम साक्षरता, बुजुर्गों और दृष्टिहीनों के लिए बनाया गया सरल बोलता सहायक।
        </p>
      </div>

      {/* Main Microphone Interaction Circle */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center shadow-2xl relative overflow-hidden backdrop-blur-md">
        
        {/* Glow behind mic */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 to-transparent pointer-events-none" />

        <MicrophoneButton 
          isListening={voiceStatus === 'listening'} 
          status={voiceStatus} 
          onClick={handleMicToggle} 
          size={120}
        />

        {/* Dynamic Waveform Visualizer */}
        <div className="mt-6 w-full max-w-xs flex justify-center">
          <Waveform status={voiceStatus} />
        </div>

        {/* Live Status Transcript hint */}
        <p className="text-xs text-slate-500 mt-3 font-semibold uppercase tracking-wider">
          {voiceStatus === 'listening' ? 'आवाज़ रिकॉर्ड हो रही है / Audio Recording' : 'माइक दबाकर बात करें / Tap microphone to talk'}
        </p>
      </div>

      {/* API Key Banner warning if not present and not in demo mode */}
      {!openaiKey && !demoMode && showKeyInput && (
        <div className="bg-amber-950/30 border border-amber-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-500 shrink-0" size={24} />
            <div>
              <p className="text-amber-200 font-bold text-sm">OpenAI API Key is missing / कुंजी गायब है</p>
              <p className="text-amber-400 text-xs mt-0.5">Please add your key to enable smart AI responses, or toggle "Demo Mode" in settings.</p>
            </div>
          </div>
          <div className="flex w-full sm:w-auto gap-2">
            <input
              type="password"
              placeholder="sk-..."
              value={localKey}
              onChange={(e) => setLocalKey(e.target.value)}
              className="flex-1 sm:w-48 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSaveKey}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-sm whitespace-nowrap"
            >
              लगाएं / Save
            </button>
          </div>
        </div>
      )}

      {/* Suggested Prompts Grid */}
      <div>
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3 text-center sm:text-left">
          💡 बोलने के लिए उदाहरण / Try Saying:
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {examplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handlePromptClick(prompt.text)}
              className="flex items-center justify-between bg-slate-900/70 hover:bg-slate-800 border-2 border-slate-800 hover:border-blue-500/30 text-left p-4 rounded-2xl transition-all duration-300 group focus:ring-4 focus:ring-blue-500/50"
              aria-label={`उदाहरण बोलें: ${prompt.text}`}
            >
              <div>
                <p className="font-extrabold text-white text-lg group-hover:text-blue-300 transition-colors">
                  "{prompt.text}"
                </p>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  {prompt.desc}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-blue-600/10 transition-colors">
                <Play size={14} className="text-blue-400 group-hover:text-white fill-blue-400 group-hover:fill-white shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Conversation Live Transcript log */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 flex flex-col gap-3 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-1">
          <h3 className="font-bold text-slate-300 text-sm uppercase tracking-wider">
            💬 बातचीत का विवरण / Live Dialogue Log
          </h3>
          <span className="text-xs text-slate-500 font-bold">
            {transcript.length} संदेश / messages
          </span>
        </div>

        <div className="space-y-4 max-h-60 overflow-y-auto pr-1 flex flex-col scrollbar-thin scrollbar-thumb-slate-800">
          {transcript.map((msg) => {
            const isUser = msg.sender === 'user';
            const isSystem = msg.sender === 'system';

            if (isSystem) {
              return (
                <div key={msg.id} className="text-center text-xs text-amber-500 bg-amber-500/5 border border-amber-500/15 py-1 px-3 rounded-lg mx-auto">
                  {msg.text}
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${
                  isUser ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <span className="text-[10px] text-slate-500 font-bold mb-0.5">
                  {isUser ? 'आप / You' : 'सरल सेवा / Assistant'} • {msg.timestamp}
                </span>
                <div
                  className={`rounded-2xl px-4 py-3 text-[17px] font-bold border transition-colors ${
                    isUser
                      ? 'bg-blue-600 border-blue-500 text-white rounded-tr-none'
                      : 'bg-slate-800/80 border-slate-700 text-slate-100 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity List Card */}
      <RecentActivity />

    </div>
  );
};
export default Home;
