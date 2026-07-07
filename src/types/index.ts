export interface UserProfile {
  isFarmer: boolean | null;
  state: string;
  ownsLand: boolean | null;
  age: number | null;
  hasDisabled: boolean | null;
  kidsInSchool: boolean | null;
  incomeCategory: 'BPL' | 'APL' | 'LowIncome' | 'HighIncome' | '';
}

export interface Scheme {
  id: string;
  name: string;
  hindiName: string;
  iconName: string;
  benefit: string;
  hindiBenefit: string;
  eligibilityDesc: string;
  hindiEligibilityDesc: string;
  description: string;
  hindiDescription: string;
  agency: string;
}

export interface RecentSubmission {
  id: string;
  schemeId: string;
  schemeName: string;
  referenceNumber: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Credited';
  applicantName: string;
  maskedAadhaar?: string;
  details?: string;
}

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
}

export interface AppState {
  // Settings
  language: 'hi' | 'en' | 'hi-EN'; // Hindi, English, Hinglish
  highContrast: boolean;
  soundEnabled: boolean;
  openaiKey: string;
  sarvamKey: string;
  voiceSpeed: number; // e.g., 0.85
  voiceGender: 'male' | 'female';
  demoMode: boolean;

  // View Navigation
  currentView: 'home' | 'eligibility-questions' | 'eligible-schemes' | 'pm-kisan-form' | 'ayushman-form' | 'result-view';
  
  // Voice Assistant state
  isListening: boolean;
  voiceStatus: 'idle' | 'listening' | 'processing' | 'speaking';
  statusText: string;
  transcript: VoiceMessage[];
  lastSpokenText: string;

  // Eligibility Flow state
  eligibilityAnswers: UserProfile;
  currentQuestionIndex: number;
  matchedSchemes: Scheme[];

  // Current Form state
  pmKisanForm: {
    idType: 'Aadhaar' | 'Mobile' | 'Registration';
    idValue: string;
    step: 'filling' | 'confirming' | 'submitting';
    name: string;
    village: string;
  };
  ayushmanForm: {
    state: string;
    name: string;
    rationCard: string;
    step: 'filling' | 'confirming' | 'submitting';
  };

  // Submission History
  submissions: RecentSubmission[];
  lastSubmissionId: string | null;
}
