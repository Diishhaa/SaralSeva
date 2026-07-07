// Service for Speech-to-Text (STT) and Text-to-Speech (TTS)

export const getSarvamKey = () => {
  return localStorage.getItem('ss_sarvam_key') || import.meta.env.VITE_SARVAM_API_KEY || '';
};

export const hasSarvamKey = () => {
  return getSarvamKey().trim().length > 0;
};

let currentAudio: HTMLAudioElement | null = null;

// Stop any current audio playback or speech synthesis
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

interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: any) => void;
  rate?: number;
  gender?: 'male' | 'female';
}

// Speak the Hindi text aloud using Sarvam AI or Browser Web Speech API
export const speakText = async (text: string, options: SpeakOptions = {}): Promise<void> => {
  const { onStart, onEnd, onError, rate = 0.85 } = options;
  const sarvamKey = getSarvamKey();

  // Stop active speech first
  stopSpeaking();

  // 1. Try Sarvam AI TTS if subscription key is active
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
          speaker: 'meera', // Clear and friendly female Indian voice
          pitch: 0,
          pace: rate, // adjusted pace for elderly/low-literacy accessibility
          loudness: 1.5,
          speech_synthesizer_id: 'default'
        })
      });

      if (!response.ok) {
        throw new Error(`Sarvam TTS returned status ${response.status}`);
      }

      const data = await response.json();
      const base64Audio = data.audio_content;

      if (!base64Audio) {
        throw new Error('No audio_content returned from Sarvam AI');
      }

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
      console.warn('Sarvam AI TTS failed, falling back to Browser Web Speech API:', err);
    }
  }

  // 2. Browser Web Speech API Fallback
  if (!window.speechSynthesis) {
    console.error('SpeechSynthesis is not supported in this browser.');
    if (onError) onError(new Error('TTS not supported'));
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = rate; // Clear, slow reading speed

  // Find a suitable Hindi voice if available
  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = voices.find(
    voice => voice.lang.includes('hi') || voice.lang.includes('hi-IN') || voice.name.toLowerCase().includes('india')
  );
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

// Interface for Browser Web Speech API SpeechRecognition
export interface SpeechRecognitionInterface {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

// Instantiate and configure browser Speech Recognition
export const getSpeechRecognition = (): SpeechRecognitionInterface | null => {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error('SpeechRecognition is not supported in this browser.');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'hi-IN'; // Default to Hindi speech input
  recognition.continuous = false; // Stop listening after one phrase
  recognition.interimResults = false; // Only final transcripts
  recognition.maxAlternatives = 1;

  return recognition as SpeechRecognitionInterface;
};
