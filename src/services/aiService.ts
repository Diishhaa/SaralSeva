import { UserProfile, Scheme } from '../types';
import { GOVERNMENT_SCHEMES } from '../data/schemes';

// Helper to get openai key
const getOpenAIKey = () => {
  return localStorage.getItem('ss_openai_key') || import.meta.env.VITE_OPENAI_API_KEY || '';
};

// Check if OpenAI Key is configured
export const hasOpenAIKey = () => {
  return getOpenAIKey().trim().length > 0;
};

// Send a general message history to OpenAI Chat Completion
export const getOpenAICompletion = async (messages: { role: string; content: string }[], demoMode: boolean): Promise<string> => {
  const apiKey = getOpenAIKey();

  if (!apiKey || demoMode) {
    return getMockAIResponse(messages);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: messages,
        temperature: 0.5,
        max_tokens: 150
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API returned status ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error in OpenAI API call:', error);
    return getMockAIResponse(messages); // Fallback to mock to keep the app working
  }
};

// Helper: Classify the user intent
export type UserIntent = 'PM_KISAN' | 'AYUSHMAN_BHARAT' | 'ELIGIBILITY' | 'CONFIRM_YES' | 'CONFIRM_NO' | 'CLEAR_MEMORY' | 'READ_NUMBER' | 'HELP' | 'GENERAL';

export const classifyIntent = async (text: string, demoMode: boolean): Promise<UserIntent> => {
  const lowercase = text.toLowerCase().trim();

  // Local rules for immediate response
  if (lowercase.includes('kisan') || lowercase.includes('kisaan') || lowercase.includes('पीएम किसान') || lowercase.includes('खेती') || lowercase.includes('पैसा')) {
    return 'PM_KISAN';
  }
  if (lowercase.includes('ayushman') || lowercase.includes('ayushmaan') || lowercase.includes('आयुष्मान') || lowercase.includes('बीमारी') || lowercase.includes('इलाज') || lowercase.includes('अस्पताल')) {
    return 'AYUSHMAN_BHARAT';
  }
  if (lowercase.includes('yojana') || lowercase.includes('yojna') || lowercase.includes('योजना') || lowercase.includes('पात्रता') || lowercase.includes('eligibility') || lowercase.includes('फायदा')) {
    return 'ELIGIBILITY';
  }
  if (lowercase.includes('haan') || lowercase.includes('sahi') || lowercase.includes('yes') || lowercase.includes('हाँ') || lowercase.includes('हाँजी') || lowercase.includes('कर दो') || lowercase.includes('ठीक है')) {
    return 'CONFIRM_YES';
  }
  if (lowercase.includes('nahi') || lowercase.includes('naa') || lowercase.includes('no') || lowercase.includes('नहीं') || lowercase.includes('गलत') || lowercase.includes('रुको') || lowercase.includes('cancel')) {
    return 'CONFIRM_NO';
  }
  if (lowercase.includes('memory saaf') || lowercase.includes('clear memory') || lowercase.includes('डाटा साफ') || lowercase.includes('डिलीट')) {
    return 'CLEAR_MEMORY';
  }
  if (lowercase.includes('number sunao') || lowercase.includes('number batayein') || lowercase.includes('रिफ्रेंस नंबर') || lowercase.includes('नंबर सुनाओ') || lowercase.includes('reference')) {
    return 'READ_NUMBER';
  }
  if (lowercase.includes('madad') || lowercase.includes('help') || lowercase.includes('सहायता') || lowercase.includes('कैसे काम')) {
    return 'HELP';
  }

  // GPT-4o Intent classification
  const apiKey = getOpenAIKey();
  if (apiKey && !demoMode) {
    try {
      const messages = [
        {
          role: 'system',
          content: `You are an intent classifier for "SaralSeva", a voice assistant for rural and elderly Indians.
Classify the user utterance into one of these exact codes:
- 'PM_KISAN': Inquiries about PM Kisan farmers payment status check.
- 'AYUSHMAN_BHARAT': Inquiries about Ayushman Bharat health card or health eligibility.
- 'ELIGIBILITY': Finding government schemes they qualify for, general discovery.
- 'CONFIRM_YES': Affirmation, yes, correct, go ahead ("haan", "sahi hai", "yes", etc.).
- 'CONFIRM_NO': Denial, no, incorrect, stop ("nahi", "galat", "no", etc.).
- 'CLEAR_MEMORY': Requests to reset data/memory.
- 'READ_NUMBER': Requests to read out transaction details or reference numbers.
- 'HELP': Requesting instructions on how to use.
- 'GENERAL': Simple chats, greetings, or unclear queries.

Utterance could be in Hindi, English, or Hinglish.
Return ONLY the code name (e.g. 'PM_KISAN'). No explanations, no markdown.`
        },
        { role: 'user', content: text }
      ];

      const response = await getOpenAICompletion(messages, false);
      const clean = response.trim().toUpperCase() as UserIntent;
      if (['PM_KISAN', 'AYUSHMAN_BHARAT', 'ELIGIBILITY', 'CONFIRM_YES', 'CONFIRM_NO', 'CLEAR_MEMORY', 'READ_NUMBER', 'HELP', 'GENERAL'].includes(clean)) {
        return clean;
      }
    } catch (e) {
      console.warn('GPT intent classification failed, using rules fallback:', e);
    }
  }

  return 'GENERAL';
};

// Evaluate schemes deterministically based on profile
export const matchSchemesDeterministically = (profile: UserProfile): Scheme[] => {
  const matches: Scheme[] = [];

  GOVERNMENT_SCHEMES.forEach(scheme => {
    let isEligible = false;

    switch (scheme.id) {
      case 'pm-kisan':
        isEligible = !!(profile.isFarmer && profile.ownsLand);
        break;
      case 'ayushman-bharat':
        // Eligible for low income categories
        isEligible = profile.incomeCategory === 'BPL' || profile.incomeCategory === 'LowIncome' || profile.incomeCategory === '';
        break;
      case 'pm-awas':
        // Eligible if low income and not owning land (or rural poor)
        isEligible = (profile.incomeCategory === 'BPL' || profile.incomeCategory === 'LowIncome') && !profile.ownsLand;
        break;
      case 'old-age-pension':
        isEligible = !!(profile.age && profile.age >= 60 && (profile.incomeCategory === 'BPL' || profile.incomeCategory === 'LowIncome'));
        break;
      case 'nsp-scholarship':
        isEligible = !!(profile.kidsInSchool && (profile.incomeCategory === 'BPL' || profile.incomeCategory === 'LowIncome'));
        break;
      case 'disability-pension':
        isEligible = !!(profile.hasDisabled && (profile.incomeCategory === 'BPL' || profile.incomeCategory === 'LowIncome'));
        break;
      case 'pmjdy':
        isEligible = true; // Everyone can open a zero-balance account
        break;
    }

    if (isEligible) {
      matches.push(scheme);
    }
  });

  return matches;
};

// GPT-4o text generation explaining matched schemes in simple Hindi
export const generateEligibilityAIExplanation = async (
  profile: UserProfile,
  matched: Scheme[],
  demoMode: boolean
): Promise<string> => {
  const schemeNames = matched.map(s => s.name).join(', ');
  const prompt = `User Profile:
- Farmer: ${profile.isFarmer ? 'Yes' : 'No'}
- State: ${profile.state || 'Bihar'}
- Owns Land: ${profile.ownsLand ? 'Yes' : 'No'}
- Age: ${profile.age || 'Not specified'}
- Disabled Family Member: ${profile.hasDisabled ? 'Yes' : 'No'}
- Schooling Children: ${profile.kidsInSchool ? 'Yes' : 'No'}
- Income Category: ${profile.incomeCategory || 'Low Income'}

Matched Schemes: ${schemeNames}

Respond as "SaralSeva", a patient, friendly local government helper. 
Respond in extremely simple spoken Hindi (Devanagari script). 
Keep it under three short sentences. Summarize the top 2-3 benefits they qualify for. 
Never use complex English words or technical bureaucratic jargon. Say it like talking to an elder citizen.
Example: "आप तीन सरकारी योजनाओं के लिए पात्र हैं। पहला है पीएम किसान जिससे आपको खेती के लिए पैसे मिलेंगे। दूसरा आयुष्मान भारत है जिससे मुफ्त इलाज मिलेगा।"`;

  const messages = [
    {
      role: 'system',
      content: 'You are SaralSeva, a patient helper speaking simple Hindi. Keep replies to 3 sentences maximum.'
    },
    { role: 'user', content: prompt }
  ];

  return getOpenAICompletion(messages, demoMode);
};

// Mock responses for Demo/Offline mode
function getMockAIResponse(messages: { role: string; content: string }[]): string {
  const last = messages[messages.length - 1].content.toLowerCase();

  if (last.includes('kisan') && last.includes('aadhaar')) {
    return 'ठीक है, खेती की राशि देखने के लिए अपना 12 अंक का आधार नंबर बोलिए।';
  }
  if (last.includes('farmer') || last.includes('owns land')) {
    return 'मैंने आपकी जानकारी लिख ली है। क्या आपके परिवार में कोई विकलांग सदस्य है? हाँ या नहीं बोलिए।';
  }
  if (last.includes('matched schemes') || last.includes('pm kisan') || last.includes('ayushman bharat')) {
    return 'बधाई हो! आप पीएम किसान योजना और आयुष्मान भारत मुफ्त इलाज योजना के लिए पात्र हैं। क्या हम पीएम किसान चेक करें? हाँ या नहीं बोलिए।';
  }
  if (last.includes('namaste') || last.includes('swagat') || last.includes('saralseva')) {
    return 'नमस्ते! मैं आपकी सरकारी योजनाएं ढूंढने में मदद कर सकती हूँ। क्या आप किसान हैं? हाँ या नहीं बोलिए।';
  }

  // Default friendly response
  return 'मुझे आपकी बात समझ आई। आपकी मदद करने के लिए क्या मैं आपका पीएम किसान खाता चेक करूँ या योग्यता जानने के लिए कुछ सवाल पूछूँ?';
}
