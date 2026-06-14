import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  Sparkles,
  ClipboardList,
  RotateCcw
} from 'lucide-react';

export default function ResumeAnalyzerView() {
  const { token, API_URL } = useContext(AuthContext);
  const { refreshAllData } = useContext(AppContext);

  // States
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [resumeText, setResumeText] = useState('');
  const [file, setFile] = useState(null);
  const [inputMode, setInputMode] = useState('paste'); // 'file', 'paste'
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  // File drag & drop effect
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const submitAnalysis = async () => {
    if (inputMode === 'paste' && resumeText.trim().length < 50) {
      alert('Please paste a valid resume (at least 50 characters)');
      return;
    }
    if (inputMode === 'file' && !file) {
      alert('Please upload a file (.txt format is preferred)');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('targetRole', targetRole);

      if (inputMode === 'file') {
        formData.append('resumeFile', file);
      } else {
        formData.append('resumeText', resumeText);
      }

      const res = await fetch(`${API_URL}/resume/analyze`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Note: Don't set Content-Type header when sending FormData, the browser will set it with boundary
        },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setReport(data);
        refreshAllData(); // Refresh analytics stats
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to analyze resume');
      }
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('An error occurred during resume scanning.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setReport(null);
    setResumeText('');
    setFile(null);
  };

  // 1. Loading View
  if (loading) {
    return (
      <div className="section-card aptitude-start-card" style={{ padding: '60px 24px' }}>
        <div className="dropzone-icon" style={{ width: '80px', height: '80px', animation: 'pulseGlow 1.5s infinite' }}>
          <Upload size={36} />
        </div>
        <h2 style={{ fontSize: '22px', marginTop: '16px' }}>ATS Engine Scanning Resume...</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '400px', marginTop: '8px', textAlign: 'center' }}>
          Parsing document parameters, analyzing word density, mapping matching skill terms, and rating ATS structure...
        </p>
      </div>
    );
  }

  // 2. Report Report View
  if (report) {
    const scoreColorClass = report.atsScore >= 75 ? 'excellent' : report.atsScore >= 50 ? 'average' : 'critical';
    
    return (
      <div className="section-card" style={{ animation: 'fadeIn 0.5s ease' }}>
        <div className="result-summary-row" style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '30px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className={`ats-score-badge ${scoreColorClass}`}>
              {report.atsScore}%
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>ATS MATCH SCORE</div>
          </div>

          <div className="result-detail-text">
            <h3 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={22} style={{ color: 'var(--success)' }} /> Report Generated
            </h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', fontSize: '14px', marginTop: '4px', lineHeight: '1.5' }}>
              {report.feedbackText}
            </p>
            <button 
              className="btn-primary" 
              onClick={handleReset}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '20px' }}
            >
              <RotateCcw size={16} /> Analyze Another Resume
            </button>
          </div>
        </div>

        {/* Keywords pills section */}
        <div className="keywords-container">
          <div className="keywords-header">Mapped Technical Keywords ({report.keywordsMatched.length})</div>
          <div className="keywords-pills-grid">
            {report.keywordsMatched.map((kw, idx) => (
              <span key={idx} className="keyword-pill matched">{kw}</span>
            ))}
            {report.keywordsMatched.length === 0 && (
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No matching keywords found.</span>
            )}
          </div>
        </div>

        <div className="keywords-container" style={{ marginTop: '24px' }}>
          <div className="keywords-header" style={{ color: '#f87171' }}>Missing Critical Keywords ({report.missingKeywords.length})</div>
          <div className="keywords-pills-grid">
            {report.missingKeywords.map((kw, idx) => (
              <span key={idx} className="keyword-pill missing">{kw}</span>
            ))}
            {report.missingKeywords.length === 0 && (
              <span style={{ fontSize: '13px', color: 'var(--success)' }}>Your resume contains all critical target keywords!</span>
            )}
          </div>
        </div>

        {/* Suggestions section */}
        <div className="feedback-bullets strengths-bullets" style={{ marginTop: '32px' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontSize: '16px' }}>
            <Sparkles size={18} /> Actionable Resume Recommendations
          </h4>
          <ul style={{ marginTop: '14px' }}>
            {report.suggestions.map((sug, idx) => (
              <li key={idx} style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>{sug}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // 3. Scan Config / Input Form
  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }} className="section-card">
      <h2 style={{ fontSize: '22px', marginBottom: '8px' }}>AI Resume ATS Analyzer</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
        Check if your resume bypasses automated ATS screeners. Specify a target role to scan for matched and missing keywords.
      </p>

      <div className="auth-form">
        <div className="form-group">
          <label>Target Role / Position</label>
          <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
            <option value="Software Engineer">Software Engineer (General SDE)</option>
            <option value="Frontend Developer">Frontend Developer</option>
            <option value="Backend Developer">Backend Developer</option>
            <option value="Data Analyst">Data Analyst</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '16px', margin: '20px 0' }}>
          <button 
            type="button" 
            className={inputMode === 'paste' ? 'btn-primary' : 'btn-secondary'} 
            onClick={() => setInputMode('paste')}
            style={{ flex: 1, padding: '10px' }}
          >
            <ClipboardList size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Paste Resume Text
          </button>
          <button 
            type="button" 
            className={inputMode === 'file' ? 'btn-primary' : 'btn-secondary'} 
            onClick={() => setInputMode('file')}
            style={{ flex: 1, padding: '10px' }}
          >
            <FileText size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Upload Resume File
          </button>
        </div>

        {inputMode === 'paste' ? (
          <div className="form-group">
            <label>Paste Resume Text</label>
            <textarea 
              rows="12" 
              placeholder="Paste the full text of your resume here (including Work Experience, Skills, Education)..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              style={{ resize: 'vertical' }}
            ></textarea>
          </div>
        ) : (
          <div className="form-group">
            <label>Upload Text File</label>
            <div className="resume-dropzone">
              <div className="dropzone-icon">
                <Upload size={28} />
              </div>
              <div className="dropzone-text">
                <h3>{file ? file.name : 'Choose a file or drag it here'}</h3>
                <p>Supports plain text (.txt) files. Max size 2MB.</p>
              </div>
              <input type="file" accept=".txt" onChange={handleFileChange} />
            </div>
          </div>
        )}

        <button 
          className="btn-primary" 
          onClick={submitAnalysis}
          style={{ width: '100%', marginTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          Scan Resume
        </button>
      </div>
    </div>
  );
}
