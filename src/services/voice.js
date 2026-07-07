/**
 * Service for Text-to-Speech (TTS) and Speech-to-Text (STT) wrapping Web Speech API and Sarvam AI.
 */

// Retrieve Sarvam AI subscription key from localStorage or environment
export const getSarvamKey = () => {
  return localStorage.getItem('saralseva_sarvam_key') || import.meta.env.VITE_SARVAM_API_KEY || '';
};

/**
 * Checks if the Sarvam AI key is configured.
 */
export const hasSarvamKey = () => {
  return getSarvamKey().trim().length > 0;
};

// Global audio object to track current audio playback (so we can stop it if needed)
let currentAudio = null;

/**
 * Stop any current speaking (Web Speech TTS or Sarvam AI audio).
 */
export const stopSpeaking = () => {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
};

/**
 * Speaks the text in Hindi.
 * Upgrades to Sarvam AI TTS if the key is available, otherwise falls back to Web Speech API.
 * @param {string} text - The Hindi text to speak.
 * @param {object} callbacks - Optional callbacks { onStart, onEnd, onError }
 */
export const speakText = async (text, callbacks = {}) => {
  const { onStart, onEnd, onError } = callbacks;
  const sarvamKey = getSarvamKey();

  // Stop any active speech first
  stopSpeaking();

  if (sarvamKey) {
    try {
      if (onStart) onStart();

      const response = await fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': sarvamKey
        },
        body: JSON.stringify({
          inputs: [text],
          target_language_code: 'hi-IN',
          speaker: 'meera', // standard pleasant female Indic voice
          pitch: 0,
          pace: 0.85, // clear, slow rate
          loudness: 1.5,
          speech_synthesizer_id: 'default'
        })
      });

      if (!response.ok) {
        throw new Error(`Sarvam API error: ${response.status}`);
      }

      const data = await response.json();
      const base64Audio = data.audio_content;

      if (!base64Audio) {
        throw new Error('No audio content returned from Sarvam AI');
      }

      // Play base64 audio
      const audioUrl = `data:audio/wav;base64,${base64Audio}`;
      currentAudio = new Audio(audioUrl);
      currentAudio.onended = () => {
        currentAudio = null;
        if (onEnd) onEnd();
      };
      currentAudio.onerror = (err) => {
        currentAudio = null;
        if (onError) onError(err);
      };
      await currentAudio.play();
      return;
    } catch (err) {
      console.warn('Sarvam AI TTS failed, falling back to Web Speech API:', err);
    }
  }

  // Fallback to Web Speech API TTS
  if (!window.speechSynthesis) {
    console.error('Speech Synthesis is not supported in this browser.');
    if (onError) onError(new Error('TTS not supported'));
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.85; // Slow speaking rate for accessibility

  // Try to find a Hindi voice
  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = voices.find(voice => voice.lang.includes('hi') || voice.lang.includes('hi-IN'));
  if (hindiVoice) {
    utterance.voice = hindiVoice;
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };
  utterance.onend = () => {
    if (onEnd) onEnd();
  };
  utterance.onerror = (err) => {
    if (onError) onError(err);
  };

  window.speechSynthesis.speak(utterance);
};

/**
 * Creates and returns a SpeechRecognition instance configured for Hindi (hi-IN).
 * Fallback to webkitSpeechRecognition if standard doesn't exist.
 */
export const getSpeechRecognition = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    console.error('Speech Recognition is not supported in this browser.');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'hi-IN';
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  return recognition;
};
