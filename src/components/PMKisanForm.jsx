import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function PMKisanForm({
  idValue,
  setIdValue,
  idType,
  setIdType,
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
    <div className="govt-page-container">
      {/* Return Button */}
      <button className="back-btn" onClick={onBack} aria-label="Return to voice assistant">
        <ArrowLeft size={18} />
        <span>वापस / Back</span>
      </button>

      {/* Header */}
      <header className="govt-header top-bar-govt">
        <div className="govt-brand">
          <div className="govt-logo-placeholder" aria-hidden="true">PMK</div>
          <div className="govt-title-box">
            <h2>PM-KISAN Samman Nidhi</h2>
            <p>Department of Agriculture and Farmers Welfare</p>
          </div>
        </div>
      </header>

      {/* Main Form Card */}
      <div className="govt-card">
        <h3 className="govt-form-title">Beneficiary Status Check / लाभार्थी की स्थिति</h3>
        
        <form onSubmit={handleSubmit}>
          {/* Radio ID Selector */}
          <div className="govt-radio-group">
            <label className="govt-radio-label">
              <input
                type="radio"
                name="idType"
                value="Aadhaar"
                checked={idType === 'Aadhaar'}
                onChange={(e) => setIdType(e.target.value)}
                aria-label="Aadhaar Number option"
              />
              <span>Aadhaar Number / आधार नंबर</span>
            </label>
            <label className="govt-radio-label">
              <input
                type="radio"
                name="idType"
                value="Account"
                checked={idType === 'Account'}
                onChange={(e) => setIdType(e.target.value)}
                aria-label="Account Number option"
              />
              <span>Account Number / खाता नंबर</span>
            </label>
            <label className="govt-radio-label">
              <input
                type="radio"
                name="idType"
                value="Mobile"
                checked={idType === 'Mobile'}
                onChange={(e) => setIdType(e.target.value)}
                aria-label="Mobile Number option"
              />
              <span>Mobile Number / मोबाइल नंबर</span>
            </label>
          </div>

          {/* Input field */}
          <div className="govt-input-group">
            <label htmlFor="pmkisan-id-input" className="govt-input-label">
              Enter Selected ID / दर्ज करें:
            </label>
            <input
              type="text"
              id="pmkisan-id-input"
              className="govt-input"
              value={idValue}
              onChange={(e) => setIdValue(e.target.value)}
              placeholder={`Enter ${idType} Number`}
              aria-label={`Enter your ${idType} number`}
              required
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="govt-btn" 
            disabled={isSubmitting}
            aria-label="Get Data button"
          >
            {isSubmitting ? 'Loading...' : 'Get Data / डेटा प्राप्त करें'}
          </button>
        </form>

        {/* Results Section */}
        {showResults && (
          <div className="results-box animate-fade-in">
            <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '1rem', color: '#15803d' }}>
              Beneficiary Details / लाभार्थी विवरण
            </h4>
            
            <div className="results-grid">
              <div className="result-item">
                <div className="result-item-label">Name / नाम</div>
                <div className="result-item-value">Ramesh Kumar / रमेश कुमार</div>
              </div>
              <div className="result-item">
                <div className="result-item-label">Father's Name / पिता का नाम</div>
                <div className="result-item-value">Ram Prasad / राम प्रसाद</div>
              </div>
              <div className="result-item">
                <div className="result-item-label">State / राज्य</div>
                <div className="result-item-value">Bihar / बिहार</div>
              </div>
              <div className="result-item">
                <div className="result-item-label">Village / गाँव</div>
                <div className="result-item-value">Chandpur / चांदपुर</div>
              </div>
            </div>

            <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: '1.5rem 0 0.5rem', color: '#15803d' }}>
              Installment Details / किस्त का विवरण
            </h4>
            <div className="govt-table-container">
              <table className="govt-table">
                <thead>
                  <tr>
                    <th>Installment</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Transaction ID</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1st Installment</td>
                    <td>15 May 2025</td>
                    <td>Rs 2000</td>
                    <td>TXN12039841</td>
                    <td style={{ color: '#16a34a', fontWeight: 'bold' }}>Credited</td>
                  </tr>
                  <tr>
                    <td>2nd Installment</td>
                    <td>15 Sept 2025</td>
                    <td>Rs 2000</td>
                    <td>TXN13409823</td>
                    <td style={{ color: '#16a34a', fontWeight: 'bold' }}>Credited</td>
                  </tr>
                  <tr>
                    <td>3rd Installment (Latest)</td>
                    <td>15 March 2026</td>
                    <td>Rs 2000</td>
                    <td>TXN15987342</td>
                    <td style={{ color: '#16a34a', fontWeight: 'bold' }}>Credited</td>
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
