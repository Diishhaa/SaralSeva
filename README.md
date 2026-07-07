# 🇮🇳 सरल सेवा / SaralSeva — AI Government Service Companion

SaralSeva is an AI-powered, voice-first web application designed as a hackathon prototype to assist low-literacy, elderly, and visually impaired Indian citizens. It enables users to discover central government schemes and complete services (like checking PM-KISAN payments or Ayushman Bharat health card eligibility) entirely using spoken voice commands.

---

## 🌟 Key Features

1. **Voice-First Navigation**: Driven by the Browser's HTML5 `SpeechRecognition` API (for Speech-to-Text) and `SpeechSynthesis` API (for Text-to-Speech).
2. **OpenAI GPT-4o Integration**: Uses GPT-4o for intelligent intent routing, conversation logic, and dynamic eligibility analysis.
3. **Demo Mode (Fallback)**: Fully functional without API keys using local heuristic routing and Web Speech engines.
4. **Sarvam AI (TTS)**: Incorporates the premium Indic speech synthesis engine (Meera female Hindi voice) when configured.
5. **Accessibility Dashboard**: 
   - **High Contrast**: Sleek dark mode or universal high-contrast (pure black & yellow) overlay.
   - **Font Scaling**: Instantly scale text size (A- / A / A+) for visual legibility.
   - **Voice Speed Control**: Adjust playback speed (Very Slow, Slow, Normal) to accommodate elderly users.
   - **Large Touch Targets**: All interactive targets are set at a minimum of 48px to prevent miss-clicks.
6. **Government Portal Replicas**: Fully functional status-check portals for **PM-KISAN** and **Ayushman Bharat** that auto-populate when the user speaks their card numbers.
7. **Intermediate Voice Confirmation**: Safety net that reads back applicant information, village, and card numbers aloud, prompting: *"Should I continue? (हाँ या नहीं बोलें)"* before submission.
8. **Recent Activity History**: Persists previous transaction numbers, check dates, and details in LocalStorage.

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 + TypeScript
- **Bundler**: Vite 8
- **State Management**: Zustand 5
- **Routing**: React Router 7
- **Style System**: Tailwind CSS v4 (built-in `@tailwindcss/vite` compiler integration)
- **Animations**: Framer Motion 12
- **Icons**: Lucide Icons
- **Voice STT/TTS**: Browser Web Speech API
- **AI Processing**: OpenAI GPT-4o REST completions

---

## 📂 Project Structure

The project has been refactored to use a scalable, type-safe architecture:

```text
src/
├── components/          # Reusable components (AccessibilityBar, Waveform, MicrophoneButton, etc.)
├── data/                # Static configuration & scheme details (schemes.ts)
├── hooks/               # Custom React hooks (useVoiceAssistant.ts voice processor)
├── pages/               # Main view states (Home, EligibilityFlow, SchemesList, PMKisanForm, etc.)
├── services/            # APIs and wrappers (aiService.ts, voiceService.ts)
├── store/               # Central Zustand state storage (useAppStore.ts)
├── types/               # Type definitions and interfaces (index.ts)
├── App.tsx              # Application layout & React Router routing coordinator
├── index.css            # Tailwind CSS imports & universal accessibility overrides
└── main.tsx             # Application mount point
```

---

## 🚀 How to Run Locally

### 1. Install Dependencies
Ensure you have Node.js installed. In the root directory, run:
```bash
npm install
```

### 2. Configure API Keys (Optional)
The application will run immediately in **Demo Mode** using mock AI handlers. 
To enable smart AI features and natural voices:
- Click the **Gear (सेटिंग्स)** icon in the top right.
- Input your **OpenAI API Key** (for smart intent classification and eligibility insights).
- Input your **Sarvam AI Key** (for natural female Indic voice output).
- Turn off **Demo Mode** and click **Save (सुरक्षित करें)**.

*Alternatively, you can create a `.env` file in the root directory:*
```env
VITE_OPENAI_API_KEY=your_openai_key_here
VITE_SARVAM_API_KEY=your_sarvam_key_here
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 👁️ Accessibility Compliance (WCAG)
- **Keyboard Navigation**: Full focus management. Tab through buttons with clear focus outlines.
- **ARIA Standards**: Added clear `aria-live`, `aria-label`, and role definitions to all voice icons and input groups.
- **Voice Cues**: Visual waveform pulses match speaking and listening audio cycles so users know exactly when to talk.
