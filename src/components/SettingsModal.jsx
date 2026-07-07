import React, { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, onSave, onClearMemory }) {
  const [openAIKey, setOpenAIKey] = useState('');
  const [sarvamKey, setSarvamKey] = useState('');
  const [demoMode, setDemoMode] = useState(true); // default to true for easy prototyping

  useEffect(() => {
    if (isOpen) {
      setOpenAIKey(localStorage.getItem('saralseva_openai_key') || '');
      setSarvamKey(localStorage.getItem('saralseva_sarvam_key') || '');
      const storedDemo = localStorage.getItem('saralseva_demo_mode');
      setDemoMode(storedDemo !== 'false'); // defaults to true if not set
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    localStorage.setItem('saralseva_openai_key', openAIKey.trim());
    localStorage.setItem('saralseva_sarvam_key', sarvamKey.trim());
    localStorage.setItem('saralseva_demo_mode', demoMode ? 'true' : 'false');
    onSave();
    onClose();
  };

  const handleClear = () => {
    if (window.confirm('Kya aap saari memory saaf karna chahte hain? (Are you sure you want to clear all memory?)')) {
      localStorage.clear();
      // Set default demo mode back to true
      localStorage.setItem('saralseva_demo_mode', 'true');
      setOpenAIKey('');
      setSarvamKey('');
      setDemoMode(true);
      onClearMemory();
      alert('Memory saaf ho gayi hai! (Memory cleared!)');
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} aria-modal="true" role="dialog" aria-labelledby="settings-title">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="settings-title">सेटिंग्स / Settings</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close settings">
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          <div className="settings-group">
            <label className="settings-label" htmlFor="openai-key">
              OpenAI API Key (GPT-4o के लिए)
            </label>
            <input
              type="password"
              id="openai-key"
              className="settings-input"
              value={openAIKey}
              onChange={(e) => setOpenAIKey(e.target.value)}
              placeholder="sk-..."
              aria-label="OpenAI API Key"
            />
          </div>

          <div className="settings-group">
            <label className="settings-label" htmlFor="sarvam-key">
              Sarvam AI API Key (Natural Voice के लिए)
            </label>
            <input
              type="password"
              id="sarvam-key"
              className="settings-input"
              value={sarvamKey}
              onChange={(e) => setSarvamKey(e.target.value)}
              placeholder="Enter your Sarvam AI key"
              aria-label="Sarvam AI API Key"
            />
          </div>

          <div className="toggle-container">
            <span className="settings-label">डेमो मोड / Demo Mode (बिना चाबी के चलाएं)</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
                aria-label="Toggle Demo Mode"
              />
              <span className="slider"></span>
            </label>
          </div>

          <button className="danger-btn" onClick={handleClear} aria-label="Clear all memory data">
            <Trash2 size={18} />
            <span>मेमोरी साफ करें / Clear Memory</span>
          </button>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose} aria-label="Cancel settings changes">
            रद्द करें / Cancel
          </button>
          <button className="btn-primary" onClick={handleSave} aria-label="Save settings changes">
            सुरक्षित करें / Save
          </button>
        </div>
      </div>
    </div>
  );
}
