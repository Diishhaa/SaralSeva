import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function AyushmanBharatForm({
  stateName,
  setStateName,
  rationCard,
  setRationCard,
  userName,
  setUserName,
  showResults,
  isSubmitting,
  onSubmit,
  onBack
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="govt-page-container" style={{ minHeight: '100%' }}>
      {/* Return Button */}
      <button className="back-btn" onClick={onBack} aria-label="Return to voice assistant">
        <ArrowLeft size={18} />
        <span>वापस / Back</span>
      </button>

      {/* Header */}
      <header className="govt-header top-bar-govt" style={{ borderBottom: '3px solid #f97316' }}> {/* Orange for PMJAY */}
        <div className="govt-brand">
          <div className="govt-logo-placeholder" style={{ background: '#f97316' }} aria-hidden="true">PMJ</div>
          <div className="govt-title-box">
            <h2 style={{ color: '#f97316' }}>Ayushman Bharat - PM-JAY</h2>
            <p>National Health Authority</p>
          </div>
        </div>
      </header>

      {/* Form Card */}
      <div className="govt-card">
        <h3 className="govt-form-title" style={{ color: '#f97316' }}>Am I Eligible? / क्या मैं पात्र हूँ?</h3>
        
        <form onSubmit={handleSubmit}>
          {/* State Selector */}
          <div className="govt-input-group">
            <label htmlFor="state-select" className="govt-input-label">
              Select State / राज्य चुनें:
            </label>
            <select
              id="state-select"
              className="govt-input"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              aria-label="Select your state"
              required
            >
              <option value="Bihar">Bihar / बिहार</option>
              <option value="Uttar Pradesh">Uttar Pradesh / उत्तर प्रदेश</option>
              <option value="Madhya Pradesh">Madhya Pradesh / मध्य प्रदेश</option>
              <option value="Rajasthan">Rajasthan / राजस्थान</option>
              <option value="Maharashtra">Maharashtra / महाराष्ट्र</option>
            </select>
          </div>

          {/* User Name input */}
          <div className="govt-input-group">
            <label htmlFor="pmjay-name-input" className="govt-input-label">
              Beneficiary Name / लाभार्थी का नाम:
            </label>
            <input
              type="text"
              id="pmjay-name-input"
              className="govt-input"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter name (e.g. Ramesh Kumar)"
              aria-label="Enter beneficiary name"
              required
            />
          </div>

          {/* Ration card input */}
          <div className="govt-input-group">
            <label htmlFor="pmjay-ration-input" className="govt-input-label">
              Ration Card Number / राशन कार्ड नंबर:
            </label>
            <input
              type="text"
              id="pmjay-ration-input"
              className="govt-input"
              value={rationCard}
              onChange={(e) => setRationCard(e.target.value)}
              placeholder="Enter 12-digit Ration Card Number"
              aria-label="Enter ration card number"
              required
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="govt-btn" 
            style={{ background: '#f97316' }}
            disabled={isSubmitting}
            aria-label="Search eligibility button"
          >
            {isSubmitting ? 'Searching...' : 'Search / खोजें'}
          </button>
        </form>

        {/* Results Section */}
        {showResults && (
          <div className="results-box animate-fade-in" style={{ borderTopColor: '#f97316' }}>
            <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1.2rem', color: '#f97316' }}>
              Eligibility Status / पात्रता की स्थिति
            </h4>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#dcfce7',
              border: '1px solid #86efac',
              borderRadius: '8px',
              padding: '1rem',
              color: '#166534',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}>
              ELIGIBLE / आप आयुष्मान योजना के लिए पात्र हैं!
            </div>

            <div className="results-grid">
              <div className="result-item">
                <div className="result-item-label">Name / नाम</div>
                <div className="result-item-value">{userName || 'Ramesh Kumar'}</div>
              </div>
              <div className="result-item">
                <div className="result-item-label">Family ID / परिवार पहचान पत्र</div>
                <div className="result-item-value">BH-2024-58972134</div>
              </div>
              <div className="result-item">
                <div className="result-item-label">Scheme / योजना</div>
                <div className="result-item-value">PM-JAY (Rs 5 Lakh Free Medical treatment)</div>
              </div>
              <div className="result-item">
                <div className="result-item-label">Ration Card / राशन कार्ड</div>
                <div className="result-item-value">{rationCard || '102394875612'}</div>
              </div>
            </div>

            <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: '1.5rem 0 0.5rem', color: '#f97316' }}>
              Eligible Family Members / पात्र परिवार के सदस्य
            </h4>
            <div className="govt-table-container">
              <table className="govt-table">
                <thead>
                  <tr>
                    <th>Member Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Relation</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{userName || 'Ramesh Kumar'}</td>
                    <td>42</td>
                    <td>Male</td>
                    <td>Self (Head)</td>
                    <td style={{ color: '#16a34a', fontWeight: 'bold' }}>Active</td>
                  </tr>
                  <tr>
                    <td>Sita Devi / सीता देवी</td>
                    <td>38</td>
                    <td>Female</td>
                    <td>Wife</td>
                    <td style={{ color: '#16a34a', fontWeight: 'bold' }}>Active</td>
                  </tr>
                  <tr>
                    <td>Aakash Kumar / आकाश कुमार</td>
                    <td>14</td>
                    <td>Male</td>
                    <td>Son</td>
                    <td style={{ color: '#16a34a', fontWeight: 'bold' }}>Active</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
