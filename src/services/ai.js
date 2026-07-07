/**
 * Service for interacting with OpenAI GPT-4o API.
 * Includes intent classification and conversational responses in Hindi.
 */

// Retrieve API keys from localStorage or environment
export const getOpenAIKey = () => {
  return localStorage.getItem('saralseva_openai_key') || import.meta.env.VITE_OPENAI_API_KEY || '';
};

/**
 * Checks if the OpenAI API key is configured.
 */
export const hasOpenAIKey = () => {
  return getOpenAIKey().trim().length > 0;
};

/**
 * Sends a chat message to GPT-4o.
 * Falls back to local mockup responses if no API key is set and demo mode is active.
 * @param {Array} messages - Chat history in OpenAI format
 * @param {boolean} demoMode - Whether demo mode is active
 */
export const getAIResponse = async (messages, demoMode = false) => {
  const apiKey = getOpenAIKey();

  if (!apiKey) {
    if (demoMode) {
      // Simulate GPT-4o response for demo purposes
      return getDemoResponse(messages);
    }
    throw new Error('OpenAI API key not configured. Please add it in settings.');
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
        temperature: 0.7,
        max_tokens: 150
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error calling OpenAI API:', error);
    throw error;
  }
};

/**
 * Classifies user intent from their spoken text.
 * Returns one of: 'PM_KISAN', 'AYUSHMAN_BHARAT', 'ELIGIBILITY', 'CONFIRM_YES', 'CONFIRM_NO', 'CLEAR_MEMORY', 'READ_NUMBER', 'GENERAL'
 * @param {string} text - The transcribed speech text
 * @param {boolean} demoMode - Whether demo mode is active
 */
export const classifyIntent = async (text, demoMode = false) => {
  const lowercaseText = text.toLowerCase().trim();

  // Quick local checks for common keyword phrases in Hindi/English
  if (lowercaseText.includes('kisan') || lowercaseText.includes('kisaan') || lowercaseText.includes('pm kisan') || lowercaseText.includes('paisa check') || lowercaseText.includes('पेमेंट')) {
    return 'PM_KISAN';
  }
  if (lowercaseText.includes('ayushman') || lowercaseText.includes('ayushman bharat') || lowercaseText.includes('आयुष्मान') || lowercaseText.includes('इलाज')) {
    return 'AYUSHMAN_BHARAT';
  }
  if (lowercaseText.includes('milega') || lowercaseText.includes('yojana') || lowercaseText.includes('madad') || lowercaseText.includes('योजना') || lowercaseText.includes('मदद') || lowercaseText.includes('पात्रता')) {
    return 'ELIGIBILITY';
  }
  if (lowercaseText.includes('haan') || lowercaseText.includes('sahi hai') || lowercaseText.includes('yes') || lowercaseText.includes('हाँ') || lowercaseText.includes('सही है')) {
    return 'CONFIRM_YES';
  }
  if (lowercaseText.includes('nahi') || lowercaseText.includes('naa') || lowercaseText.includes('no') || lowercaseText.includes('galat') || lowercaseText.includes('नहीं') || lowercaseText.includes('गलत')) {
    return 'CONFIRM_NO';
  }
  if (lowercaseText.includes('memory saaf') || lowercaseText.includes('clear memory') || lowercaseText.includes('मेमोरी साफ') || lowercaseText.includes('डाटा साफ')) {
    return 'CLEAR_MEMORY';
  }
  if (lowercaseText.includes('number sunao') || lowercaseText.includes('reference') || lowercaseText.includes('नंबर सुनाओ') || lowercaseText.includes('रिफ्रेंस')) {
    return 'READ_NUMBER';
  }

  // If key is available, run a GPT classification for subtle intents
  if (hasOpenAIKey()) {
    try {
      const messages = [
        {
          role: 'system',
          content: `Classify the user prompt into one of the following intent codes:
- 'PM_KISAN': Checking PM Kisan status/paisa.
- 'AYUSHMAN_BHARAT': Checking Ayushman Bharat health card eligibility/status.
- 'ELIGIBILITY': Finding government schemes, what benefits they qualify for, general help query.
- 'CONFIRM_YES': Expressing agreement, confirmation, yes ("haan", "sahi hai", etc.).
- 'CONFIRM_NO': Expressing disagreement, denial, no ("nahi", "galat ہے", etc.).
- 'CLEAR_MEMORY': Clearing stored information ("memory saaf karo").
- 'READ_NUMBER': Asking to read out the saved transaction/reference number ("number sunao").
- 'GENERAL': General chit-chat or other requests.

Respond with ONLY the exact code name. No punctuation or explanations.`
        },
        { role: 'user', content: text }
      ];
      
      const response = await getAIResponse(messages, false);
      const cleanResponse = response.trim().toUpperCase();
      if (['PM_KISAN', 'AYUSHMAN_BHARAT', 'ELIGIBILITY', 'CONFIRM_YES', 'CONFIRM_NO', 'CLEAR_MEMORY', 'READ_NUMBER', 'GENERAL'].includes(cleanResponse)) {
        return cleanResponse;
      }
    } catch (e) {
      console.warn('GPT classification failed, using keyword fallback:', e);
    }
  }

  // Fallback default
  return 'GENERAL';
};

/**
 * Generate a response using GPT-4o when checking eligibility details.
 * @param {object} profile - The user profile collected (isFarmer, ownsLand, hasDisabled, age, kidsInSchool)
 */
export const getEligibilityResults = async (profile, demoMode = false) => {
  const prompt = `Based on the following user profile, determine which of these Indian government schemes they qualify for:
- PM Kisan (If isFarmer is true AND ownsLand is true)
- PM Awas Yojana (If ownsLand is false OR low income)
- Ayushman Bharat (health insurance - eligible for all low income/rural, assume true for demo)
- PMJDY (Jan Dhan bank account - assume true for demo)
- Disability pension / UDID card (If hasDisabled is true)
- NSP Scholarship (If kidsInSchool is true)
- Old Age Pension (If age >= 60)

User Profile:
- Farmer: ${profile.isFarmer ? 'Yes' : 'No'}
- Owns Land: ${profile.ownsLand ? 'Yes' : 'No'}
- Disabled family member: ${profile.hasDisabled ? 'Yes' : 'No'}
- Age: ${profile.age}
- Children in school: ${profile.kidsInSchool ? 'Yes' : 'No'}

Respond as SaralSeva. Speak in simple, warm Hindi. Tell them which schemes they qualify for in exactly 3 sentences. Explain what each scheme does briefly.
Example format:
"Aap teen yojanaon ke liye eligible hain: Pehli, PM Kisan... Doosri, Ayushman Bharat... Teesri, PM Awas Yojana..."`;

  const messages = [
    {
      role: 'system',
      content: 'You are SaralSeva, a warm, patient assistant. Respond in simple, spoken Hindi. Keep it to exactly 3 sentences.'
    },
    { role: 'user', content: prompt }
  ];

  return getAIResponse(messages, demoMode);
};

/**
 * Mock responses for Demo Mode when no OpenAI Key is present.
 */
function getDemoResponse(messages) {
  const lastMessage = messages[messages.length - 1].content.toLowerCase();
  
  if (lastMessage.includes('kisan') || lastMessage.includes('aadhaar')) {
    return "Theek hai, chaliye PM Kisan ka status check karte hain. Aapka 12-digit Aadhaar number boliye.";
  }
  
  if (lastMessage.includes('ayushman') || lastMessage.includes('pmjay')) {
    return "Theek hai, chaliye Ayushman Bharat check karte hain. Mujhe aapka naam aur ration card number batayein.";
  }

  if (lastMessage.includes('kya aap kisan hain') || lastMessage.includes('farmer')) {
    return "Main samajh gaya. Kya aapke paas apni zameen hai?";
  }

  // Default response
  return "Namaste! Main SaralSeva hoon. Main aapki sarkari yojanaon ka status check karne mein madad kar sakta hoon. Jaise PM Kisan ya Ayushman Bharat. Aap kya karna chahte hain?";
}
