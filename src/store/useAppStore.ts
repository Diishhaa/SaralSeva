import { create } from 'zustand';
import { AppState, UserProfile, VoiceMessage, RecentSubmission, Scheme } from '../types';
import { GOVERNMENT_SCHEMES } from '../data/schemes';

const DEFAULT_PROFILE: UserProfile = {
  isFarmer: null,
  state: '',
  ownsLand: null,
  age: null,
  hasDisabled: null,
  kidsInSchool: null,
  incomeCategory: '',
};

interface AppActions {
  // Settings actions
  setLanguage: (lang: 'hi' | 'en' | 'hi-EN') => void;
  toggleHighContrast: () => void;
  toggleSound: () => void;
  setApiKeys: (openaiKey: string, sarvamKey: string) => void;
  setVoiceSpeed: (speed: number) => void;
  setVoiceGender: (gender: 'male' | 'female') => void;
  toggleDemoMode: () => void;

  // Navigation actions
  navigateTo: (view: AppState['currentView']) => void;

  // Voice Assistant actions
  setIsListening: (listening: boolean) => void;
  setVoiceStatus: (status: AppState['voiceStatus']) => void;
  setStatusText: (text: string) => void;
  addMessage: (sender: 'user' | 'assistant' | 'system', text: string) => void;
  clearTranscript: () => void;

  // Eligibility Flow actions
  setEligibilityAnswer: <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => void;
  setQuestionIndex: (index: number) => void;
  setMatchedSchemes: (schemes: Scheme[]) => void;
  resetEligibilityFlow: () => void;

  // Form actions
  updatePmKisanForm: (fields: Partial<AppState['pmKisanForm']>) => void;
  resetPmKisanForm: () => void;
  updateAyushmanForm: (fields: Partial<AppState['ayushmanForm']>) => void;
  resetAyushmanForm: () => void;

  // Submissions actions
  submitPmKisan: () => void;
  submitAyushman: () => void;
  clearMemory: () => void;
}

export const useAppStore = create<AppState & AppActions>((set, get) => {
  // Initial loading from localStorage
  const loadStoredSettings = () => {
    try {
      const highContrast = localStorage.getItem('ss_high_contrast') === 'true';
      const soundEnabled = localStorage.getItem('ss_sound_enabled') !== 'false'; // default true
      const language = (localStorage.getItem('ss_language') || 'hi') as 'hi' | 'en' | 'hi-EN';
      const openaiKey = localStorage.getItem('ss_openai_key') || '';
      const sarvamKey = localStorage.getItem('ss_sarvam_key') || '';
      const voiceSpeed = parseFloat(localStorage.getItem('ss_voice_speed') || '0.85');
      const voiceGender = (localStorage.getItem('ss_voice_gender') || 'female') as 'male' | 'female';
      const demoMode = localStorage.getItem('ss_demo_mode') !== 'false'; // default true
      
      const submissionsRaw = localStorage.getItem('ss_submissions');
      const submissions: RecentSubmission[] = submissionsRaw ? JSON.parse(submissionsRaw) : [
        {
          id: 'sub-1',
          schemeId: 'pm-kisan',
          schemeName: 'PM Kisan Samman Nidhi',
          referenceNumber: 'PK202612984',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN'), // 5 days ago
          status: 'Credited',
          applicantName: 'Ramesh Kumar',
          maskedAadhaar: 'XXXX-XXXX-1234',
          details: 'Installment 3 credited on 15 March 2026'
        }
      ];

      return {
        highContrast,
        soundEnabled,
        language,
        openaiKey,
        sarvamKey,
        voiceSpeed,
        voiceGender,
        demoMode,
        submissions
      };
    } catch (e) {
      console.error('Error loading localStorage settings', e);
      return {
        highContrast: false,
        soundEnabled: true,
        language: 'hi',
        openaiKey: '',
        sarvamKey: '',
        voiceSpeed: 0.85,
        voiceGender: 'female',
        demoMode: true,
        submissions: []
      };
    }
  };

  const stored = loadStoredSettings();

  return {
    // State values
    ...stored,
    currentView: 'home',
    isListening: false,
    voiceStatus: 'idle',
    statusText: 'शुरू करने के लिए नीचे माइक दबाएं / Tap the microphone below to start',
    transcript: [
      {
        id: 'msg-init',
        sender: 'assistant',
        text: 'नमस्ते! मैं सरल सेवा हूँ। मैं आपकी सरकारी योजनाओं को ढूंढने और उनके लिए आवेदन करने में मदद करूँगी। आप क्या करना चाहते हैं? (जैस: "पीएम किसान चेक करो" या "योजना ढूंढो")',
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      }
    ],
    lastSpokenText: '',
    eligibilityAnswers: { ...DEFAULT_PROFILE },
    currentQuestionIndex: 0,
    matchedSchemes: [],
    pmKisanForm: {
      idType: 'Aadhaar',
      idValue: '',
      step: 'filling',
      name: 'Ramesh Kumar',
      village: 'Chandpur'
    },
    ayushmanForm: {
      state: 'Bihar',
      name: 'Ramesh Kumar',
      rationCard: '',
      step: 'filling'
    },
    lastSubmissionId: null,

    // Actions
    setLanguage: (language) => {
      localStorage.setItem('ss_language', language);
      set({ language });
    },
    toggleHighContrast: () => {
      const highContrast = !get().highContrast;
      localStorage.setItem('ss_high_contrast', String(highContrast));
      if (highContrast) {
        document.body.classList.add('high-contrast');
      } else {
        document.body.classList.remove('high-contrast');
      }
      set({ highContrast });
    },
    toggleSound: () => {
      const soundEnabled = !get().soundEnabled;
      localStorage.setItem('ss_sound_enabled', String(soundEnabled));
      set({ soundEnabled });
    },
    setApiKeys: (openaiKey, sarvamKey) => {
      localStorage.setItem('ss_openai_key', openaiKey);
      localStorage.setItem('ss_sarvam_key', sarvamKey);
      set({ openaiKey, sarvamKey });
    },
    setVoiceSpeed: (voiceSpeed) => {
      localStorage.setItem('ss_voice_speed', String(voiceSpeed));
      set({ voiceSpeed });
    },
    setVoiceGender: (voiceGender) => {
      localStorage.setItem('ss_voice_gender', voiceGender);
      set({ voiceGender });
    },
    toggleDemoMode: () => {
      const demoMode = !get().demoMode;
      localStorage.setItem('ss_demo_mode', String(demoMode));
      set({ demoMode });
    },

    navigateTo: (currentView) => {
      set({ currentView });
    },

    setIsListening: (isListening) => set({ isListening }),
    setVoiceStatus: (voiceStatus) => set({ voiceStatus }),
    setStatusText: (statusText) => set({ statusText }),
    
    addMessage: (sender, text) => {
      const newMessage: VoiceMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        sender,
        text,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      };
      
      set((state) => ({
        transcript: [...state.transcript, newMessage],
        lastSpokenText: sender === 'assistant' ? text : state.lastSpokenText
      }));
    },

    clearTranscript: () => {
      set({
        transcript: [
          {
            id: 'msg-init',
            sender: 'assistant',
            text: 'नमस्ते! मैं सरल सेवा हूँ। मैं आपकी सरकारी योजनाओं को ढूंढने और उनके लिए आवेदन करने में मदद करूँगी। आप क्या करना चाहते हैं?',
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          }
        ]
      });
    },

    setEligibilityAnswer: (key, value) => {
      set((state) => ({
        eligibilityAnswers: {
          ...state.eligibilityAnswers,
          [key]: value
        }
      }));
    },

    setQuestionIndex: (currentQuestionIndex) => set({ currentQuestionIndex }),
    
    setMatchedSchemes: (matchedSchemes) => set({ matchedSchemes }),

    resetEligibilityFlow: () => {
      set({
        eligibilityAnswers: { ...DEFAULT_PROFILE },
        currentQuestionIndex: 0,
        matchedSchemes: []
      });
    },

    updatePmKisanForm: (fields) => {
      set((state) => ({
        pmKisanForm: {
          ...state.pmKisanForm,
          ...fields
        }
      }));
    },

    resetPmKisanForm: () => {
      set({
        pmKisanForm: {
          idType: 'Aadhaar',
          idValue: '',
          step: 'filling',
          name: 'Ramesh Kumar',
          village: 'Chandpur'
        }
      });
    },

    updateAyushmanForm: (fields) => {
      set((state) => ({
        ayushmanForm: {
          ...state.ayushmanForm,
          ...fields
        }
      }));
    },

    resetAyushmanForm: () => {
      set({
        ayushmanForm: {
          state: 'Bihar',
          name: 'Ramesh Kumar',
          rationCard: '',
          step: 'filling'
        }
      });
    },

    submitPmKisan: () => {
      const { pmKisanForm, submissions } = get();
      const refNumber = `PK2026${Math.floor(100000 + Math.random() * 900000)}`;
      const newSubmission: RecentSubmission = {
        id: `sub-${Date.now()}`,
        schemeId: 'pm-kisan',
        schemeName: 'PM Kisan Samman Nidhi',
        referenceNumber: refNumber,
        date: new Date().toLocaleDateString('en-IN'),
        status: 'Pending',
        applicantName: pmKisanForm.name,
        maskedAadhaar: `XXXX-XXXX-${pmKisanForm.idValue.slice(-4) || '1234'}`,
        details: `Checking Beneficiary Status for Aadhaar: XXXX-XXXX-${pmKisanForm.idValue.slice(-4) || '1234'}`
      };

      const updatedSubmissions = [newSubmission, ...submissions];
      localStorage.setItem('ss_submissions', JSON.stringify(updatedSubmissions));
      
      set({
        submissions: updatedSubmissions,
        lastSubmissionId: newSubmission.id,
        currentView: 'result-view'
      });
    },

    submitAyushman: () => {
      const { ayushmanForm, submissions } = get();
      const refNumber = `AB2026${Math.floor(100000 + Math.random() * 900000)}`;
      const newSubmission: RecentSubmission = {
        id: `sub-${Date.now()}`,
        schemeId: 'ayushman-bharat',
        schemeName: 'Ayushman Bharat (PM-JAY)',
        referenceNumber: refNumber,
        date: new Date().toLocaleDateString('en-IN'),
        status: 'Pending',
        applicantName: ayushmanForm.name,
        maskedAadhaar: ayushmanForm.rationCard ? `Ration Card: ${ayushmanForm.rationCard.slice(0, 4)}...` : undefined,
        details: `Checking Health Card Eligibility, State: ${ayushmanForm.state}`
      };

      const updatedSubmissions = [newSubmission, ...submissions];
      localStorage.setItem('ss_submissions', JSON.stringify(updatedSubmissions));

      set({
        submissions: updatedSubmissions,
        lastSubmissionId: newSubmission.id,
        currentView: 'result-view'
      });
    },

    clearMemory: () => {
      localStorage.removeItem('ss_submissions');
      localStorage.removeItem('ss_high_contrast');
      localStorage.removeItem('ss_sound_enabled');
      localStorage.removeItem('ss_language');
      localStorage.removeItem('ss_openai_key');
      localStorage.removeItem('ss_sarvam_key');
      localStorage.removeItem('ss_voice_speed');
      localStorage.removeItem('ss_voice_gender');
      localStorage.removeItem('ss_demo_mode');
      
      document.body.classList.remove('high-contrast');

      set({
        highContrast: false,
        soundEnabled: true,
        language: 'hi',
        openaiKey: '',
        sarvamKey: '',
        voiceSpeed: 0.85,
        voiceGender: 'female',
        demoMode: true,
        submissions: [],
        currentView: 'home',
        transcript: [
          {
            id: 'msg-init',
            sender: 'assistant',
            text: 'नमस्ते! मैंने आपकी सारी जानकारी साफ कर दी है। चलिए नए सिरे से शुरू करते हैं। आप क्या करना चाहते हैं?',
            timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          }
        ],
        eligibilityAnswers: { ...DEFAULT_PROFILE },
        currentQuestionIndex: 0,
        matchedSchemes: []
      });
    }
  };
});
