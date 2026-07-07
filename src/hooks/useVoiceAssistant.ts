import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';
import { getSpeechRecognition, speakText, stopSpeaking } from '../services/voiceService';
import { classifyIntent, getOpenAICompletion, matchSchemesDeterministically, generateEligibilityAIExplanation } from '../services/aiService';
import { GOVERNMENT_SCHEMES } from '../data/schemes';

export const useVoiceAssistant = () => {
  const store = useAppStore();
  const recognitionRef = useRef<any>(null);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Stop any active speech and recognition
  const resetVoiceState = useCallback(() => {
    stopSpeaking();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
    }
    store.setIsListening(false);
    store.setVoiceStatus('idle');
  }, [store]);

  // Speak a message and update status
  const speak = useCallback((text: string, callback?: () => void) => {
    if (!store.soundEnabled) {
      if (callback) callback();
      return;
    }

    store.setVoiceStatus('speaking');
    store.setStatusText('सरल सेवा बोल रही है... / Assistant is speaking...');

    speakText(text, {
      rate: store.voiceSpeed,
      onStart: () => {},
      onEnd: () => {
        store.setVoiceStatus('idle');
        store.setStatusText('शुरू करने के लिए नीचे माइक दबाएं / Tap the microphone to speak');
        if (callback) callback();
      },
      onError: (err) => {
        console.error('Error speaking:', err);
        store.setVoiceStatus('idle');
        if (callback) callback();
      }
    });
  }, [store.soundEnabled, store.voiceSpeed]);

  // Start microphone listening
  const listen = useCallback(() => {
    stopSpeaking();
    if (!recognitionRef.current) {
      recognitionRef.current = getSpeechRecognition();
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn('Recognition already started or error:', e);
      }
    } else {
      store.addMessage('system', 'Browser Speech Recognition API is not supported. Please use Chrome/Edge or type below.');
    }
  }, [store]);

  // Silence timeout trigger
  const resetSilenceTimeout = useCallback(() => {
    if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    silenceTimeoutRef.current = setTimeout(() => {
      if (store.isListening && recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    }, 5000); // 5 seconds of silence stops recording
  }, [store.isListening]);

  // Handle incoming voice transcript input
  const processSpeech = useCallback(async (speechText: string) => {
    if (!speechText.trim()) return;
    
    // Add user response to transcript
    store.addMessage('user', speechText);
    store.setVoiceStatus('processing');
    store.setStatusText('सोच रही हूँ... / Thinking...');

    // 1. Identify Intent
    const intent = await classifyIntent(speechText, store.demoMode);
    console.log('VoiceAssistant: Speech text:', speechText, 'Classified Intent:', intent, 'Current View:', store.currentView);

    // --- GLOBAL ACTIONS ---
    if (intent === 'CLEAR_MEMORY') {
      store.clearMemory();
      speak('मैंने आपकी सारी जानकारी साफ कर दी है। चलिए शुरू से शुरू करते हैं।');
      return;
    }

    if (intent === 'READ_NUMBER') {
      const lastSub = store.submissions[0];
      if (lastSub) {
        const spaced = lastSub.referenceNumber.split('').join(' ');
        speak(`आपका आखरी सेव किया गया नंबर है ${spaced}.`, () => {
          if (store.currentView === 'home') {
            listen();
          }
        });
      } else {
        speak('अभी तक कोई रसीद नंबर सेव नहीं है।', () => {
          if (store.currentView === 'home') listen();
        });
      }
      return;
    }

    if (intent === 'HELP') {
      speak('मैं सरकारी योजनाएं ढूंढने में आपकी मदद कर सकती हूँ। आप कह सकते हैं "पीएम किसान चेक करो" या "योजना ढूंढो" या "मेमोरी साफ करो"।', () => {
        if (store.currentView === 'home') listen();
      });
      return;
    }

    // --- STATE MACHINE ROUTING BASED ON VIEW ---

    // View: Home
    if (store.currentView === 'home') {
      if (intent === 'PM_KISAN') {
        store.resetPmKisanForm();
        store.navigateTo('pm-kisan-form');
        speak('पीएम किसान की स्थिति देखने के लिए, कृपया अपना बारह अंक का आधार कार्ड नंबर बोलें।', () => {
          // Listen directly on the form view
          setTimeout(() => listen(), 200);
        });
        return;
      }

      if (intent === 'AYUSHMAN_BHARAT') {
        store.resetAyushmanForm();
        store.navigateTo('ayushman-form');
        speak('आयुष्मान भारत योजना की स्थिति जांचने के लिए, अपना राशन कार्ड नंबर बोलें।', () => {
          setTimeout(() => listen(), 200);
        });
        return;
      }

      if (intent === 'ELIGIBILITY') {
        store.resetEligibilityFlow();
        store.navigateTo('eligibility-questions');
        speak('चलिए जानते हैं कि आप कौन सी सरकारी योजनाओं के लिए पात्र हैं। पहला प्रश्न: क्या आप एक किसान हैं? हाँ या नहीं बोलें।', () => {
          setTimeout(() => listen(), 200);
        });
        return;
      }

      // Default LLM chatbot response for general questions
      const chatHistory = store.transcript.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));
      const systemMessage = {
        role: 'system',
        content: 'You are SaralSeva, a warm and patient government helper assistant for rural Indian citizens. Respond in extremely simple, friendly Hindi. Keep responses strictly under 3 sentences. Do not use technical jargon. Encourage the user to check their status for PM Kisan, Ayushman Bharat, or find eligible schemes.'
      };
      
      const response = await getOpenAICompletion([systemMessage, ...chatHistory], store.demoMode);
      store.addMessage('assistant', response);
      speak(response);
      return;
    }

    // View: Eligibility Questionnaire
    if (store.currentView === 'eligibility-questions') {
      const qIdx = store.currentQuestionIndex;
      const keys: (keyof UserProfile)[] = ['isFarmer', 'ownsLand', 'hasDisabled', 'age', 'kidsInSchool', 'incomeCategory'];
      const currentKey = keys[qIdx];

      // Parse answer
      let parsedVal: any = null;
      const lower = speechText.toLowerCase();

      if (currentKey === 'age') {
        const numMatch = speechText.match(/\d+/);
        if (numMatch) parsedVal = parseInt(numMatch[0]);
      } else if (currentKey === 'incomeCategory') {
        if (lower.includes('bpl') || lower.includes('कम') || lower.includes('गरीब') || lower.includes('poor')) {
          parsedVal = 'BPL';
        } else if (lower.includes('apl') || lower.includes('अमीर') || lower.includes('ज्यादा') || lower.includes('high')) {
          parsedVal = 'APL';
        } else {
          parsedVal = 'LowIncome'; // Default standard matching for poor families
        }
      } else {
        // Yes/No parse
        if (lower.includes('haan') || lower.includes('sahi') || lower.includes('yes') || lower.includes('हाँ') || lower.includes('हाँजी') || lower.includes('हैं') || lower.includes('रखता')) {
          parsedVal = true;
        } else if (lower.includes('nahi') || lower.includes('no') || lower.includes('नहीं') || lower.includes('गलत') || lower.includes('बिना') || lower.includes('शून्य')) {
          parsedVal = false;
        }
      }

      if (parsedVal === null) {
        speak('मुझे आपका उत्तर समझ नहीं आया। कृपया हाँ या नहीं बोलकर उत्तर दें।', () => {
          listen();
        });
        return;
      }

      // Update state
      store.setEligibilityAnswer(currentKey as any, parsedVal);

      // Go to next question
      const nextIdx = qIdx + 1;
      const totalQuestions = 6; // isFarmer, ownsLand, hasDisabled, age, kidsInSchool, incomeCategory

      if (nextIdx < totalQuestions) {
        store.setQuestionIndex(nextIdx);
        // Ask next question
        const questionsList = [
          'क्या आप एक किसान हैं? हाँ या नहीं बोलें।',
          'क्या आपके पास अपनी खेती की ज़मीन है? हाँ या नहीं बोलें।',
          'क्या आपके परिवार में कोई दिव्यांग या विकलांग सदस्य है? हाँ या नहीं बोलें।',
          'आपकी उम्र कितनी वर्ष है? अपनी उम्र बताएं।',
          'क्या आपके बच्चे स्कूल में पढ़ाई कर रहे हैं? हाँ या नहीं बोलें।',
          'आपकी सालाना आय कम है या ज़्यादा? गरीब वर्ग यानि बीपीएल में आते हैं या अमीर वर्ग एपीएल में?'
        ];
        speak(questionsList[nextIdx], () => {
          listen();
        });
      } else {
        // Finished all questions! Run evaluation
        store.navigateTo('eligible-schemes');
        const matched = matchSchemesDeterministically({
          ...store.eligibilityAnswers,
          [currentKey]: parsedVal
        });
        store.setMatchedSchemes(matched);
        
        speak('मैंने आपकी पात्रता की जांच कर ली है। आपके लिए उपयुक्त योजनाओं की सूची तैयार है।', () => {
          // Speak AI Summary
          generateEligibilityAIExplanation(store.eligibilityAnswers, matched, store.demoMode).then(explanation => {
            store.addMessage('assistant', explanation);
            speak(explanation);
          });
        });
      }
      return;
    }

    // View: PM Kisan Form Filling
    if (store.currentView === 'pm-kisan-form') {
      const form = store.pmKisanForm;
      
      if (form.step === 'filling') {
        const digits = speechText.replace(/\D/g, '');
        if (digits.length >= 10 && digits.length <= 14) {
          store.updatePmKisanForm({ idValue: digits, step: 'confirming' });
          
          const spaced = digits.split('').join(' ');
          const promptMsg = `कृपया पुष्टि करें। क्या आपका आधार नंबर ${spaced} है? हाँ या नहीं बोलें।`;
          speak(promptMsg, () => {
            listen();
          });
        } else {
          speak('मुझे सही आधार नंबर नहीं मिला। कृपया अपना 12 अंकों का आधार नंबर फिर से बोलें।', () => {
            listen();
          });
        }
        return;
      }

      if (form.step === 'confirming') {
        if (intent === 'CONFIRM_YES') {
          store.updatePmKisanForm({ step: 'submitting' });
          speak('ठीक है, आपका आवेदन सबमिट हो रहा है। थोड़ा इंतज़ार करें।');
          
          setTimeout(() => {
            store.submitPmKisan();
            speak('बधाई हो! आपका आवेदन जमा हो गया है। आपका नया रिफरेंस नंबर सेव कर लिया गया है। क्या आप आयुष्मान भारत योजना भी चेक करना चाहते हैं? हाँ या नहीं बोलें।');
          }, 2000);
        } else {
          store.updatePmKisanForm({ idValue: '', step: 'filling' });
          speak('कोई बात नहीं। अपना बारह अंकों का आधार नंबर फिर से बोलें।', () => {
            listen();
          });
        }
        return;
      }
    }

    // View: Ayushman Form Filling
    if (store.currentView === 'ayushman-form') {
      const form = store.ayushmanForm;
      
      if (form.step === 'filling') {
        const digits = speechText.replace(/\D/g, '');
        if (digits.length >= 8 && digits.length <= 14) {
          store.updateAyushmanForm({ rationCard: digits, step: 'confirming' });
          
          const spaced = digits.split('').join(' ');
          const promptMsg = `कृपया पुष्टि करें। क्या आपका राशन कार्ड नंबर ${spaced} है? हाँ या नहीं बोलें।`;
          speak(promptMsg, () => {
            listen();
          });
        } else {
          speak('मुझे आपका राशन कार्ड नंबर नहीं मिला। कृपया अपना राशन कार्ड नंबर फिर से बोलें।', () => {
            listen();
          });
        }
        return;
      }

      if (form.step === 'confirming') {
        if (intent === 'CONFIRM_YES') {
          store.updateAyushmanForm({ step: 'submitting' });
          speak('ठीक है, आयुष्मान भारत पात्रता की जांच की जा रही है। थोड़ा इंतज़ार करें।');
          
          setTimeout(() => {
            store.submitAyushman();
            speak('बधाई हो! आप आयुष्मान भारत योजना के लिए पात्र हैं और आपका रिफरेंस नंबर सेव कर लिया गया है।');
          }, 2000);
        } else {
          store.updateAyushmanForm({ rationCard: '', step: 'filling' });
          speak('कोई बात नहीं। अपना राशन कार्ड नंबर फिर से बोलें।', () => {
            listen();
          });
        }
        return;
      }
    }

    // View: Result View (choosing next step)
    if (store.currentView === 'result-view') {
      if (intent === 'CONFIRM_YES') {
        // Go back to home or switch to the other form depending on context
        const lastSub = store.submissions[0];
        if (lastSub?.schemeId === 'pm-kisan') {
          store.resetAyushmanForm();
          store.navigateTo('ayushman-form');
          speak('ठीक है, आयुष्मान भारत चेक करते हैं। कृपया अपना राशन कार्ड नंबर बोलें।', () => {
            setTimeout(() => listen(), 200);
          });
        } else {
          store.navigateTo('home');
          speak('मैं होम स्क्रीन पर वापस आ गई हूँ। आगे क्या करना चाहते हैं?', () => {
            setTimeout(() => listen(), 200);
          });
        }
      } else {
        store.navigateTo('home');
        speak('ठीक है, हम होम स्क्रीन पर आ गए हैं। आप क्या करना चाहते हैं?');
      }
    }

  }, [store, speak, listen]);

  // Set up speech recognition event listeners
  useEffect(() => {
    const rec = getSpeechRecognition();
    if (!rec) return;

    rec.onstart = () => {
      store.setIsListening(true);
      store.setVoiceStatus('listening');
      store.setStatusText('सुन रही हूँ, बोलिए... / Listening...');
      resetSilenceTimeout();
    };

    rec.onresult = (event: any) => {
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
      const text = event.results[0][0].transcript;
      processSpeech(text);
    };

    rec.onerror = (event: any) => {
      console.warn('Recognition error:', event.error);
      if (event.error !== 'no-speech') {
        store.setIsListening(false);
        store.setVoiceStatus('idle');
        store.setStatusText('माफ कीजिये, आवाज़ साफ नहीं थी। फिर से दबाएं।');
      }
    };

    rec.onend = () => {
      store.setIsListening(false);
      if (store.voiceStatus === 'listening') {
        store.setVoiceStatus('idle');
        store.setStatusText('शुरू करने के लिए नीचे माइक दबाएं / Tap the microphone to speak');
      }
    };

    return () => {
      if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
    };
  }, [processSpeech, store, resetSilenceTimeout]);

  // Mic toggle wrapper
  const handleMicToggle = useCallback(() => {
    if (store.voiceStatus === 'listening' || store.isListening) {
      resetVoiceState();
    } else {
      listen();
    }
  }, [store.isListening, store.voiceStatus, listen, resetVoiceState]);

  return {
    isListening: store.isListening,
    voiceStatus: store.voiceStatus,
    statusText: store.statusText,
    transcript: store.transcript,
    handleMicToggle,
    speak,
    listen,
    processSpeech,
    resetVoiceState
  };
};
export default useVoiceAssistant;
