import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Settings, Volume2, VolumeX, Eye, EyeOff, RotateCcw, AlertCircle } from 'lucide-react';
import PMKisanForm from './components/PMKisanForm';
import AyushmanBharatForm from './components/AyushmanBharatForm';
import SettingsModal from './components/SettingsModal';
import { classifyIntent, getAIResponse, getEligibilityResults, hasOpenAIKey } from './services/ai';
import { speakText, getSpeechRecognition, stopSpeaking, getSarvamKey } from './services/voice';

// List of questions for eligibility discovery
const ELIGIBILITY_QUESTIONS_LIST = [
  { key: 'isFarmer', question: "Kya aap kisan hain? Haan ya Nahi boliye.", hint: "Say Haan (Yes) or Nahi (No)" },
  { key: 'ownsLand', question: "Aapke paas apni zameen hai? Haan ya Nahi boliye.", hint: "Say Haan (Yes) or Nahi (No)" },
  { key: 'hasDisabled', question: "Kya aapke ghar mein koi divyang ya viklaang sadasya hai? Haan ya Nahi boliye.", hint: "Say Haan (Yes) or Nahi (No)" },
  { key: 'age', question: "Aapki umar kitni saal hai? Apni umar batayein.", hint: "Say your age in years" },
  { key: 'kidsInSchool', question: "Kya aapke bacche school jaate hain? Haan ya Nahi boliye.", hint: "Say Haan (Yes) or Nahi (No)" }
];

export default function App() {
  // App view & flow states
  const [view, setView] = useState('home'); // 'home' | 'pmkisan' | 'ayushman'
  const [flowState, setFlowState] = useState('IDLE'); // 'IDLE' | 'ELIGIBILITY_QUESTIONS' | 'ELIGIBILITY_RESULT' | 'PM_KISAN_FILLING' | 'PM_KISAN_CONFIRMATION' | 'AYUSHMAN_FILLING' | 'AYUSHMAN_CONFIRMATION'
  
  // Settings & Toggles
  const [showSettings, setShowSettings] = useState(false);
  const [demoMode, setDemoMode] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasLaunched, setHasLaunched] = useState(false);
  
  // Voice interaction states
  const [statusLine, setStatusLine] = useState("Click the microphone to start / शुरू करने के लिए माइक दबाएं");
  const [statusClass, setStatusClass] = useState(""); // "" | "listening" | "processing" | "speaking"
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState([
    { sender: 'app', text: "SaralSeva mein aapka swagat hai. Main aapki sarkari yojanaon ka status check karne mein madad kar sakta hoon. Jaise PM Kisan ya Ayushman Bharat. Boliye: 'PM Kisan check karo' ya 'Ayushman check karo' ya eligibility ke liye boliye 'Mujhe kya yojana milegi'." }
  ]);
  const [spokenBuffer, setSpokenBuffer] = useState("");

  // PM Kisan replica form states
  const [pmKisanIdType, setPmKisanIdType] = useState('Aadhaar');
  const [pmKisanIdValue, setPmKisanIdValue] = useState('');
  const [pmKisanShowResults, setPmKisanShowResults] = useState(false);
  const [pmKisanIsSubmitting, setPmKisanIsSubmitting] = useState(false);

  // Ayushman Bharat replica form states
  const [ayushmanStateName, setAyushmanStateName] = useState('Bihar');
  const [ayushmanUserName, setAyushmanUserName] = useState('');
  const [ayushmanRationCard, setAyushmanRationCard] = useState('');
  const [ayushmanShowResults, setAyushmanShowResults] = useState(false);
  const [ayushmanIsSubmitting, setAyushmanIsSubmitting] = useState(false);

  // Eligibility questionnaire state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [profile, setProfile] = useState({
    isFarmer: null,
    ownsLand: null,
    hasDisabled: null,
    age: null,
    kidsInSchool: null
  });

  // Reference hooks for speech recognition and timeouts
  const recognitionRef = useRef(null);
  const silenceTimeoutRef = useRef(null);
  const isTransitioningRef = useRef(false);

  // Load initial settings and trigger welcome speech
  useEffect(() => {
    // Check local storage for settings
    const storedDemo = localStorage.getItem('saralseva_demo_mode');
    setDemoMode(storedDemo !== 'false');

    const storedContrast = localStorage.getItem('saralseva_high_contrast');
    if (storedContrast === 'true') {
      setHighContrast(true);
      document.body.classList.add('high-contrast');
    }

    // Initialize speech recognition
    recognitionRef.current = getSpeechRecognition();
    if (recognitionRef.current) {
      recognitionRef.current.onstart = () => {
        setIsRecording(true);
        setStatusLine("Sun raha hoon... / Listening...");
        setStatusClass("listening");
        setSpokenBuffer("");
        
        // Start 5-second silence timeout
        resetSilenceTimeout();
      };

      recognitionRef.current.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setSpokenBuffer(text);
        setStatusLine("Samajh raha hoon... / Understanding...");
        setStatusClass("processing");
        clearSilenceTimeout();
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setStatusLine("Awaaz samajh nahi aayi. Dobara koshish karein.");
          setStatusClass("");
          setIsRecording(false);
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
        clearSilenceTimeout();
      };
    }

    return () => {
      stopSpeaking();
      clearSilenceTimeout();
    };
  }, []);

  // Watch for spoken buffer and trigger processing when speech finishes
  useEffect(() => {
    if (spokenBuffer && !isRecording) {
      processSpeechInput(spokenBuffer);
    }
  }, [spokenBuffer, isRecording]);

  // Apply high contrast styling
  const toggleHighContrast = () => {
    const newVal = !highContrast;
    setHighContrast(newVal);
    localStorage.setItem('saralseva_high_contrast', newVal ? 'true' : 'false');
    if (newVal) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  };

  // Helper: Reset/Clear silence detection timeouts
  const resetSilenceTimeout = () => {
    clearSilenceTimeout();
    silenceTimeoutRef.current = setTimeout(() => {
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.stop();
        setStatusLine("Samajh raha hoon... / Understanding...");
      }
    }, 5000); // 5 seconds of silence
  };

  const clearSilenceTimeout = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
  };

  // Speaks text and handles status state changes
  const appSpeak = (text, callback = null) => {
    if (!soundEnabled) {
      if (callback) callback();
      return;
    }
    
    setStatusClass("speaking");
    setStatusLine("Bol raha hoon... / Speaking...");
    
    speakText(text, {
      onStart: () => {},
      onEnd: () => {
        setStatusClass("");
        setStatusLine("Click the microphone to start / शुरू करने के लिए माइक दबाएं");
        if (callback) {
          callback();
        }
      },
      onError: (err) => {
        console.error('Speech synthesis error:', err);
        setStatusClass("");
        setStatusLine("Error speaking. Click mic to try again.");
        if (callback) callback();
      }
    });
  };

  // App Welcome Launch Flow
  const handleStartApp = () => {
    setHasLaunched(true);
    const storedName = localStorage.getItem('saralseva_user_name');
    const firstLaunch = localStorage.getItem('saralseva_first_launch') !== 'false';

    if (storedName) {
      appSpeak(`Namaste ${storedName} ji, waapas aaye aap. Kya aaj phir PM Kisan check karna hai? Haan ya Nahi boliye.`);
    } else if (firstLaunch) {
      localStorage.setItem('saralseva_first_launch', 'false');
      // Speak privacy notice
      appSpeak(
        "Aapki jaankari sirf is phone mein rehti hai. Kahi aur nahi jaati. SaralSeva mein aapka swagat hai. Main aapki kya madad kar sakta hoon?",
        () => {
          // Add privacy card to transcript
          setTranscript(prev => [
            ...prev,
            { sender: 'app', text: "Notice: Aapki jaankari sirf is phone mein rehti hai. Kahi aur nahi jaati." }
          ]);
        }
      );
    } else {
      appSpeak("Namaste! Main SaralSeva hoon. Main aapki sarkari yojanaon ka status check karne mein madad kar sakta hoon. Jaise PM Kisan ya Ayushman Bharat. Boliye: 'PM Kisan check karo' ya 'Ayushman check karo' ya eligibility ke liye boliye 'Mujhe kya yojana milegi'.");
    }
  };

  // Toggle Microphone listener
  const handleMicToggle = () => {
    // If not launched, launch app welcome speech first
    if (!hasLaunched) {
      handleStartApp();
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      stopSpeaking();
      setIsRecording(false);
      setStatusLine("Click the microphone to start / शुरू करने के लिए माइक दबाएं");
      setStatusClass("");
    } else {
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.warn('Recognition already started:', e);
        }
      } else {
        alert("Speech Recognition not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      }
    }
  };

  // Automates listening in conversational flows (e.g. after App finished speaking)
  const triggerAutoListen = () => {
    // Wait a brief moment to ensure mic isn't clicked too quickly
    setTimeout(() => {
      if (recognitionRef.current && !isRecording && !showSettings) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.warn('Auto-recognition start error:', e);
        }
      }
    }, 400);
  };

  // Core Natural Language Processor
  const processSpeechInput = async (spokenText) => {
    // Add User response to transcript log
    setTranscript(prev => [...prev, { sender: 'user', text: spokenText }]);
    
    // 1. Check Intent
    const intent = await classifyIntent(spokenText, demoMode);
    console.log("Classified Intent:", intent, "Active FlowState:", flowState);

    // Global Command Intents (Can trigger anytime unless filling form, except memory/reading)
    if (intent === 'CLEAR_MEMORY') {
      localStorage.clear();
      localStorage.setItem('saralseva_demo_mode', 'true');
      setTranscript([{ sender: 'app', text: "Saari memory saaf kar di gayi hai! Memory cleared!" }]);
      setProfile({ isFarmer: null, ownsLand: null, hasDisabled: null, age: null, kidsInSchool: null });
      setView('home');
      setFlowState('IDLE');
      appSpeak("Maine saari memory saaf kar di hai. Naye sir se shuru karte hain.");
      return;
    }

    if (intent === 'READ_NUMBER') {
      const savedRef = localStorage.getItem('saralseva_last_ref_number');
      const savedScheme = localStorage.getItem('saralseva_last_ref_scheme') || "PM Kisan";
      if (savedRef) {
        // Read digit-by-digit
        const spacedDigits = savedRef.split('').join(' ');
        appSpeak(`Aapka ${savedScheme} ka reference number hai: ${spacedDigits}. Main fir se dohrata hoon: ${spacedDigits}.`);
        setTranscript(prev => [...prev, { sender: 'app', text: `Aapka reference number (${savedScheme}): ${savedRef}` }]);
      } else {
        appSpeak("Abhi tak koi reference number save nahi kiya gaya hai.");
      }
      return;
    }

    // --- State Machine Logic ---

    // Flow: Eligibility Questions
    if (flowState === 'ELIGIBILITY_QUESTIONS') {
      const currentQ = ELIGIBILITY_QUESTIONS_LIST[currentQuestionIndex];
      const nextIndex = currentQuestionIndex + 1;
      
      // Parse answer
      let parsedAnswer = null;
      if (currentQ.key === 'age') {
        // Extract numbers from age spoken
        const match = spokenText.match(/\d+/);
        parsedAnswer = match ? parseInt(match[0], 10) : null;
      } else {
        // Yes/No parse
        const lowercaseSpeech = spokenText.toLowerCase();
        if (lowercaseSpeech.includes('haan') || lowercaseSpeech.includes('sahi') || lowercaseSpeech.includes('yes') || lowercaseSpeech.includes('हाँ') || lowercaseSpeech.includes('हाँजी')) {
          parsedAnswer = true;
        } else if (lowercaseSpeech.includes('nahi') || lowercaseSpeech.includes('naa') || lowercaseSpeech.includes('no') || lowercaseSpeech.includes('नहीं') || lowercaseSpeech.includes('गलत')) {
          parsedAnswer = false;
        }
      }

      // If invalid response, ask question again
      if (parsedAnswer === null) {
        appSpeak(`Kripya sahi tareeke se batayein. ${currentQ.question}`, triggerAutoListen);
        return;
      }

      // Update Profile
      const updatedProfile = { ...profile, [currentQ.key]: parsedAnswer };
      setProfile(updatedProfile);

      if (nextIndex < ELIGIBILITY_QUESTIONS_LIST.length) {
        // Go to next question
        setCurrentQuestionIndex(nextIndex);
        const nextQ = ELIGIBILITY_QUESTIONS_LIST[nextIndex];
        appSpeak(nextQ.question, triggerAutoListen);
      } else {
        // Completed Questionnaire! Run Analysis
        setFlowState('IDLE');
        setStatusClass("processing");
        setStatusLine("Samajh raha hoon... / Processing eligibility...");

        try {
          const eligibleText = await getEligibilityResults(updatedProfile, demoMode);
          
          // Identify names & demographics to store name if detected
          if (updatedProfile.isFarmer && !localStorage.getItem('saralseva_user_name')) {
            localStorage.setItem('saralseva_user_name', "Ramesh Kumar");
            localStorage.setItem('saralseva_village', "Chandpur");
          }

          setTranscript(prev => [...prev, { sender: 'app', text: eligibleText }]);
          appSpeak(eligibleText + " Kaunsi se shuru karein? PM Kisan ya Ayushman Bharat?", () => {
            setFlowState('ELIGIBILITY_RESULT');
            triggerAutoListen();
          });
        } catch (err) {
          appSpeak("Khed hai, server se connect karne mein pareshani ho rahi hai. Kripya thodi der baad koshish karein.");
        }
      }
      return;
    }

    // Flow: Eligibility Result Select
    if (flowState === 'ELIGIBILITY_RESULT') {
      if (intent === 'PM_KISAN') {
        startPMKisanFilling();
      } else if (intent === 'AYUSHMAN_BHARAT') {
        startAyushmanFilling();
      } else {
        appSpeak("Aap PM Kisan ka status check karna chahte hain ya Ayushman Bharat ka eligibility? Boliye PM Kisan ya Ayushman Bharat.", triggerAutoListen);
      }
      return;
    }

    // Flow: PM Kisan Aadhaar Filling
    if (flowState === 'PM_KISAN_FILLING') {
      // Expect Aadhaar digit input
      const digits = spokenText.replace(/\D/g, ''); // Extract all digits
      
      if (digits.length >= 10 && digits.length <= 14) { // Aadhaar is 12 digits
        setPmKisanIdValue(digits);
        setFlowState('PM_KISAN_CONFIRMATION');
        
        // Confirmation script (Layer 3)
        // Spaced digits for slow readout
        const spacedDigits = digits.split('').join(' ');
        const speakTextStr = `Ruko. Main submit karne se pehle confirm karta hoon. Aapka Aadhaar number hai: ${spacedDigits}. Kya yeh sahi hai? Haan boliye agar sahi hai, Nahi boliye agar galat hai.`;
        appSpeak(speakTextStr, triggerAutoListen);
      } else {
        appSpeak("Mujhe sahi Aadhaar number nahi mila. Kripya apna baarah digit ka Aadhaar number dobara boliye.", triggerAutoListen);
      }
      return;
    }

    // Flow: PM Kisan Confirmation
    if (flowState === 'PM_KISAN_CONFIRMATION') {
      if (intent === 'CONFIRM_YES') {
        setFlowState('IDLE');
        setPmKisanIsSubmitting(true);
        setStatusLine("Submit kar raha hoon... / Submitting...");
        appSpeak("Submit kar raha hoon... thoda ruko.");

        setTimeout(() => {
          setPmKisanIsSubmitting(false);
          setPmKisanShowResults(true);

          // Save references
          const latestTXN = "TXN15987342";
          localStorage.setItem('saralseva_last_ref_number', latestTXN);
          localStorage.setItem('saralseva_last_ref_scheme', "PM Kisan");
          localStorage.setItem('saralseva_masked_aadhaar', `XXXX-XXXX-${pmKisanIdValue.slice(-4)}`);
          
          // Greet profile
          localStorage.setItem('saralseva_user_name', "Ramesh");

          const responseText = "Ramesh Kumar ji, aapke account mein 15 March 2026 ko Rs 2000 aaye hain. Maine yeh number save kar liya hai. Kabhi bhi sunne ke liye 'number sunao' boliye. Kya Ayushman Bharat bhi check karein?";
          setTranscript(prev => [...prev, { sender: 'app', text: responseText + ` (Reference TXN ID: ${latestTXN})` }]);
          
          appSpeak(responseText, () => {
            // Give user option to transition to Ayushman
            setFlowState('ELIGIBILITY_RESULT'); // reuse this flow state to choose the next step
            triggerAutoListen();
          });
        }, 2000);
      } else if (intent === 'CONFIRM_NO') {
        setFlowState('PM_KISAN_FILLING');
        setPmKisanIdValue('');
        appSpeak("Theek hai, dobara boliye. Aapka Aadhaar number kya hai?", triggerAutoListen);
      } else {
        appSpeak("Kripya sahi tareeke se confirm karein. Kya aapka Aadhaar number sahi hai? Haan ya Nahi boliye.", triggerAutoListen);
      }
      return;
    }

    // Flow: Ayushman Bharat Filling
    if (flowState === 'AYUSHMAN_FILLING') {
      // Expect Ration card input
      const digits = spokenText.replace(/\D/g, ''); // Extract all digits
      
      if (digits.length >= 8 && digits.length <= 14) {
        setAyushmanRationCard(digits);
        setAyushmanUserName("Ramesh Kumar"); // Auto name fill
        setFlowState('AYUSHMAN_CONFIRMATION');

        const spacedDigits = digits.split('').join(' ');
        const confirmText = `Ruko. Main submit karne se pehle confirm karta hoon. Aapka ration card number hai: ${spacedDigits}. Kya yeh sahi hai? Haan boliye agar sahi hai, Nahi boliye agar galat hai.`;
        appSpeak(confirmText, triggerAutoListen);
      } else {
        appSpeak("Kripya apna barah digit ka ration card number dobara boliye.", triggerAutoListen);
      }
      return;
    }

    // Flow: Ayushman Bharat Confirmation
    if (flowState === 'AYUSHMAN_CONFIRMATION') {
      if (intent === 'CONFIRM_YES') {
        setFlowState('IDLE');
        setAyushmanIsSubmitting(true);
        setStatusLine("Submit kar raha hoon... / Submitting...");
        appSpeak("Submit kar raha hoon... thoda ruko.");

        setTimeout(() => {
          setAyushmanIsSubmitting(false);
          setAyushmanShowResults(true);

          const responseText = "Ramesh Kumar ji, aap Ayushman Bharat ke liye eligible hain. Family ID hai: B H 2024 58972134. Aage kya check karna hai?";
          setTranscript(prev => [...prev, { sender: 'app', text: responseText }]);
          appSpeak(responseText);
        }, 2000);
      } else if (intent === 'CONFIRM_NO') {
        setFlowState('AYUSHMAN_FILLING');
        setAyushmanRationCard('');
        appSpeak("Theek hai, dobara boliye. Aapka ration card number kya hai?", triggerAutoListen);
      } else {
        appSpeak("Kripya confirm karein. Kya yeh sahi hai? Haan ya Nahi boliye.", triggerAutoListen);
      }
      return;
    }

    // Standard Navigation Intents from IDLE State
    if (intent === 'PM_KISAN') {
      startPMKisanFilling();
      return;
    }

    if (intent === 'AYUSHMAN_BHARAT') {
      startAyushmanFilling();
      return;
    }

    if (intent === 'ELIGIBILITY') {
      setFlowState('ELIGIBILITY_QUESTIONS');
      setCurrentQuestionIndex(0);
      setProfile({ isFarmer: null, ownsLand: null, hasDisabled: null, age: null, kidsInSchool: null });
      setView('home');
      
      const firstQ = ELIGIBILITY_QUESTIONS_LIST[0];
      appSpeak("Chaliye aapki eligibility check karte hain. " + firstQ.question, triggerAutoListen);
      return;
    }

    // General Conversation Intents
    if (intent === 'GENERAL') {
      setStatusClass("processing");
      setStatusLine("Samajh raha hoon... / Thinking...");
      try {
        const history = transcript.map(t => ({
          role: t.sender === 'user' ? 'user' : 'assistant',
          content: t.text
        }));
        
        const systemPrompt = "You are SaralSeva, a helpful voice assistant that helps rural Indian citizens and visually impaired users access government services. Always respond in simple Hindi (not formal, not English). Keep responses under 3 sentences. Be warm and patient. If the user mentions PM Kisan, ask for their Aadhaar number or registration number to check their payment status. If the user asks what benefits they might be eligible for, ask them simple questions: Are you a farmer? Do you own land? Is anyone in your family disabled? Use their answers to tell them which government schemes they qualify for.";
        
        const fullMessages = [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: spokenText }
        ];

        const reply = await getAIResponse(fullMessages, demoMode);
        setTranscript(prev => [...prev, { sender: 'app', text: reply }]);
        appSpeak(reply);
      } catch (err) {
        console.error(err);
        appSpeak("Maaf kijiye, mujhe samajhne mein dikkat hui. Fir se kahiye.");
      }
    }
  };

  // Navigations Setup Helper
  const startPMKisanFilling = () => {
    setView('pmkisan');
    setFlowState('PM_KISAN_FILLING');
    setPmKisanIdValue('');
    setPmKisanShowResults(false);
    appSpeak("PM Kisan status check karte hain. Aapka Aadhaar number boliye.", triggerAutoListen);
  };

  const startAyushmanFilling = () => {
    setView('ayushman');
    setFlowState('AYUSHMAN_FILLING');
    setAyushmanRationCard('');
    setAyushmanShowResults(false);
    appSpeak("Ayushman Bharat check karte hain. Aapka ration card number batayein.", triggerAutoListen);
  };

  // Reset/Return functions
  const returnToVoiceMode = () => {
    setView('home');
    setFlowState('IDLE');
    stopSpeaking();
    setStatusLine("Click the microphone to start / शुरू करने के लिए माइक दबाएं");
    setStatusClass("");
  };

  const handleClearMemoryCallback = () => {
    setProfile({ isFarmer: null, ownsLand: null, hasDisabled: null, age: null, kidsInSchool: null });
    setView('home');
    setFlowState('IDLE');
    setTranscript([{ sender: 'app', text: "Saari memory saaf kar di gayi hai." }]);
  };

  return (
    <>
      {/* Header Container */}
      <header className="header-container">
        <div className="brand-text">
          <h1>सरलसेवा / SaralSeva</h1>
          <div className="brand-subtitle">Voice Assistant for Government Schemes</div>
        </div>

        <div className="header-controls">
          {/* Sound Mute Toggle */}
          <button 
            className="icon-btn" 
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              stopSpeaking();
            }} 
            aria-label={soundEnabled ? "Mute voice assistant response" : "Unmute voice assistant response"}
            title={soundEnabled ? "Mute" : "Unmute"}
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>

          {/* High Contrast Toggle */}
          <button 
            className="icon-btn" 
            onClick={toggleHighContrast} 
            aria-label={highContrast ? "Disable high contrast mode" : "Enable high contrast mode"}
            title="High Contrast"
          >
            {highContrast ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>

          {/* Settings Modal Toggle */}
          <button 
            className="icon-btn" 
            onClick={() => {
              setShowSettings(true);
              stopSpeaking();
            }}
            aria-label="Open settings panel"
            title="Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main View Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
        
        {view === 'home' ? (
          /* Voice Interface Mode */
          <div className="voice-layout">
            <div className="mic-section">
              {/* Pulse Microphone Button */}
              <button 
                className={`mic-button ${isRecording ? 'listening' : ''}`} 
                onClick={handleMicToggle}
                aria-label={isRecording ? "Stop listening to speech input" : "Start listening to speech input"}
              >
                {isRecording ? <Mic size={64} style={{ transform: 'scale(1.2)' }} /> : <MicOff size={64} />}
              </button>

              {/* Status Display Area */}
              <div className={`status-badge ${statusClass}`} aria-live="polite">
                {isRecording && (
                  <div className="waveform" aria-hidden="true">
                    <span className="wave-bar"></span>
                    <span className="wave-bar"></span>
                    <span className="wave-bar"></span>
                    <span className="wave-bar"></span>
                    <span className="wave-bar"></span>
                  </div>
                )}
                <span>{statusLine}</span>
              </div>
            </div>

            {/* Keyboard Chat Input Fallback for testing / accessibility */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const input = e.target.elements.keyboardInput.value.trim();
              if (input) {
                processSpeechInput(input);
                e.target.reset();
              }
            }} style={{
              display: 'flex',
              gap: '0.5rem',
              width: '100%',
              maxWidth: '600px',
              margin: '0.5rem auto 1rem',
              padding: '0 0.5rem'
            }}>
              <input
                type="text"
                name="keyboardInput"
                placeholder="यहाँ टाइप करें (e.g. PM Kisan, Ayushman, eligibility, haan, nahi) / Type here..."
                aria-label="Text message input fallback"
                style={{
                  flex: 1,
                  padding: '0.75rem 1rem',
                  borderRadius: '9999px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                  fontSize: '1rem'
                }}
              />
              <button type="submit" className="btn-primary" style={{
                borderRadius: '9999px',
                padding: '0.75rem 1.5rem',
                fontSize: '1rem',
                fontWeight: 'bold'
              }}>
                भेजें / Send
              </button>
            </form>

            {/* Conversation Log/Transcript Box */}
            <div className="transcript-container" aria-label="Conversation log">
              {transcript.map((msg, index) => (
                <div key={index} className={`transcript-message ${msg.sender}`}>
                  <span className="msg-label" aria-hidden="true">
                    {msg.sender === 'user' ? 'Aap / You' : 'SaralSeva'}
                  </span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 500 }}>{msg.text}</span>
                </div>
              ))}
            </div>
          </div>
        ) : view === 'pmkisan' ? (
          /* PM Kisan beneficiary check page */
          <PMKisanForm
            idValue={pmKisanIdValue}
            setIdValue={setPmKisanIdValue}
            idType={pmKisanIdType}
            setIdType={setPmKisanIdType}
            showResults={pmKisanShowResults}
            isSubmitting={pmKisanIsSubmitting}
            onSubmit={() => {
              setPmKisanIsSubmitting(true);
              setTimeout(() => {
                setPmKisanIsSubmitting(false);
                setPmKisanShowResults(true);
              }, 1500);
            }}
            onBack={returnToVoiceMode}
          />
        ) : (
          /* Ayushman Bharat eligibility check page */
          <AyushmanBharatForm
            stateName={ayushmanStateName}
            setStateName={setAyushmanStateName}
            rationCard={ayushmanRationCard}
            setRationCard={setAyushmanRationCard}
            userName={ayushmanUserName}
            setUserName={setAyushmanUserName}
            showResults={ayushmanShowResults}
            isSubmitting={ayushmanIsSubmitting}
            onSubmit={() => {
              setAyushmanIsSubmitting(true);
              setTimeout(() => {
                setAyushmanIsSubmitting(false);
                setAyushmanShowResults(true);
              }, 1500);
            }}
            onBack={returnToVoiceMode}
          />
        )}

      </main>

      {/* Info Privacy Footer */}
      <footer className="info-footer">
        <div className="privacy-card" role="note" aria-label="Privacy information">
          🔒 <strong>सुरक्षा सूचना / Privacy notice:</strong> Aapki jaankari sirf is phone mein rehti hai. Kahi aur nahi jaati. (Your information stays only on this phone.)
        </div>
        <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>
          SaralSeva Version 1.0 • Built for rural accessibility and low vision support
        </div>
      </footer>

      {/* Settings Dialog Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={() => {
          const storedDemo = localStorage.getItem('saralseva_demo_mode');
          setDemoMode(storedDemo !== 'false');
        }}
        onClearMemory={handleClearMemoryCallback}
      />
    </>
  );
}
