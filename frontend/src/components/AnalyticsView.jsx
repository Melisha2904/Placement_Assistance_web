import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  History, 
  FileCode2, 
  Award, 
  MessageSquareCode, 
  CheckCircle,
  ThumbsUp,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';

export default function AnalyticsView() {
  const { 
    testHistory, 
    interviewHistory, 
    resumeHistory,
    fetchTestHistory,
    fetchInterviewHistory,
    fetchResumeHistory
  } = useContext(AppContext);

  // States
  const [activeTab, setActiveTab] = useState('tests'); // 'tests', 'interviews', 'resumes'
  const [selectedItem, setSelectedItem] = useState(null); // items to review in detail

  useEffect(() => {
    fetchTestHistory();
    fetchInterviewHistory();
    fetchResumeHistory();
  }, []);

  const handleReviewItem = (item, type) => {
    setSelectedItem({ ...item, type });
  };

  return (
    <div>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={24} style={{ color: 'var(--primary)' }} /> Performance History
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Browse and review details of all your past aptitude test submissions, mock interviews, and resume uploads.
        </p>
      </div>

      {selectedItem ? (
        /* Detailed Review Panel */
        <div className="section-card" style={{ animation: 'fadeIn 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--card-border)', paddingBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '20px' }}>
                Reviewing Past {selectedItem.type === 'test' ? `${selectedItem.category} Aptitude` : `${selectedItem.role} Mock`}
              </h3>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Attempted on {new Date(selectedItem.createdAt).toLocaleString()}
              </span>
            </div>
            <button className="btn-secondary" onClick={() => setSelectedItem(null)}>
              Back to History List
            </button>
          </div>

          {selectedItem.type === 'test' && (
            <div>
              <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                <div className="rating-box" style={{ flex: 1 }}>
                  <div className="rating-score">{selectedItem.score} / {selectedItem.totalQuestions}</div>
                  <div className="rating-label">Correct Answers</div>
                </div>
                <div className="rating-box" style={{ flex: 1 }}>
                  <div className="rating-score">{Math.floor((selectedItem.score / selectedItem.totalQuestions) * 100)}%</div>
                  <div className="rating-label">Final Score Percentage</div>
                </div>
              </div>

              <div className="review-answers-list">
                {selectedItem.answers.map((ans, idx) => (
                  <div key={idx} className={`review-answer-card ${ans.isCorrect ? 'correct' : 'incorrect'}`}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)' }}>Question {idx + 1}</span>
                      <span style={{ color: ans.isCorrect ? 'var(--success)' : 'var(--danger)', fontSize: '13px', fontWeight: '600' }}>
                        {ans.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    </div>
                    <div className="review-q-text">{ans.questionText}</div>
                    <div className="review-ans-row">
                      <span className="review-label">Your selection:</span>
                      <span className={`review-value ${ans.isCorrect ? 'correct-val' : 'incorrect-val'}`}>{ans.selectedOption || '[Unanswered]'}</span>
                    </div>
                    {!ans.isCorrect && (
                      <div className="review-ans-row">
                        <span className="review-label">Correct option:</span>
                        <span className="review-value correct-val">{ans.correctOption}</span>
                      </div>
                    )}
                    {ans.explanation && (
                      <div className="review-explanation">
                        <strong>Explanation:</strong> {ans.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedItem.type === 'interview' && (
            <div>
              {/* Score circle banner */}
              <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px solid var(--card-border)' }}>
                <div className="rating-box" style={{ padding: '15px 30px' }}>
                  <div className="rating-score" style={{ color: selectedItem.score >= 75 ? 'var(--success)' : 'var(--warning)' }}>{selectedItem.score}%</div>
                  <div className="rating-label">Evaluation Rating</div>
                </div>
                <div>
                  <h4 style={{ fontSize: '16px' }}>Feedback Summary</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px', lineHeight: '1.5' }}>
                    {selectedItem.feedback.overall}
                  </p>
                </div>
              </div>

              {/* Ratings */}
              <div className="rating-grid">
                <div className="rating-box">
                  <div className="rating-score">{selectedItem.feedback.technicalRating}/10</div>
                  <div className="rating-label">Technical Explanation</div>
                </div>
                <div className="rating-box">
                  <div className="rating-score">{selectedItem.feedback.communicationRating}/10</div>
                  <div className="rating-label">Communication & Flow</div>
                </div>
                <div className="rating-box">
                  <div className="rating-score">{selectedItem.feedback.grammarRating}/10</div>
                  <div className="rating-label">Grammar correctness</div>
                </div>
              </div>

              {/* Bullet points */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', margin: '30px 0' }}>
                <div className="feedback-bullets strengths-bullets">
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
                    <ThumbsUp size={18} /> Strengths
                  </h4>
                  <ul>
                    {selectedItem.feedback.strengths.map((str, i) => <li key={i}>{str}</li>)}
                  </ul>
                </div>
                <div className="feedback-bullets weaknesses-bullets">
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171' }}>
                    <AlertTriangle size={18} /> Improvement Areas
                  </h4>
                  <ul>
                    {selectedItem.feedback.weaknesses.map((weak, i) => <li key={i}>{weak}</li>)}
                  </ul>
                </div>
              </div>

              {/* Transcript */}
              <h4 style={{ fontSize: '16px', marginBottom: '16px' }}>Interview Conversation Logs</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(0,0,0,0.1)', padding: '20px', borderRadius: 'var(--border-radius-md)', maxHeight: '350px', overflowY: 'auto' }}>
                {selectedItem.transcript.map((msg, i) => (
                  <div key={i} style={{ 
                    alignSelf: msg.sender === 'interviewer' ? 'flex-start' : 'flex-end',
                    background: msg.sender === 'interviewer' ? 'var(--bg-tertiary)' : 'var(--primary)',
                    color: 'white',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    maxWidth: '80%',
                    fontSize: '13px',
                    lineHeight: '1.4'
                  }}>
                    <strong>{msg.sender === 'interviewer' ? 'AI' : 'You'}:</strong> {msg.text}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* History list tables */
        <div>
          {/* Sub tabs */}
          <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--card-border)', marginBottom: '24px' }}>
            <button 
              className={`nav-item ${activeTab === 'tests' ? 'active' : ''}`}
              onClick={() => setActiveTab('tests')}
              style={{ background: 'none', border: 'none', padding: '12px 16px', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
            >
              Aptitude Tests ({testHistory.length})
            </button>
            <button 
              className={`nav-item ${activeTab === 'interviews' ? 'active' : ''}`}
              onClick={() => setActiveTab('interviews')}
              style={{ background: 'none', border: 'none', padding: '12px 16px', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
            >
              Mock Interviews ({interviewHistory.length})
            </button>
            <button 
              className={`nav-item ${activeTab === 'resumes' ? 'active' : ''}`}
              onClick={() => setActiveTab('resumes')}
              style={{ background: 'none', border: 'none', padding: '12px 16px', borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
            >
              Resumes Uploaded ({resumeHistory.length})
            </button>
          </div>

          <div className="section-card" style={{ padding: 0, overflowX: 'auto' }}>
            {/* Aptitude test attempts table */}
            {activeTab === 'tests' && (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--card-border)' }}>
                    <th style={{ padding: '16px 24px' }}>Date</th>
                    <th style={{ padding: '16px 24px' }}>Category</th>
                    <th style={{ padding: '16px 24px' }}>Score</th>
                    <th style={{ padding: '16px 24px' }}>Percentage</th>
                    <th style={{ padding: '16px 24px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {testHistory.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '16px 24px', fontWeight: '600' }}>{item.category}</td>
                      <td style={{ padding: '16px 24px' }}>{item.score} / {item.totalQuestions}</td>
                      <td style={{ padding: '16px 24px', color: 'var(--success)', fontWeight: '700' }}>
                        {Math.floor((item.score / item.totalQuestions) * 100)}%
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleReviewItem(item, 'test')}>
                          Review Test
                        </button>
                      </td>
                    </tr>
                  ))}
                  {testHistory.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ padding: '30px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No aptitude tests attempted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* Interview attempts table */}
            {activeTab === 'interviews' && (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--card-border)' }}>
                    <th style={{ padding: '16px 24px' }}>Date</th>
                    <th style={{ padding: '16px 24px' }}>Target Role</th>
                    <th style={{ padding: '16px 24px' }}>Company</th>
                    <th style={{ padding: '16px 24px' }}>Grade Rating</th>
                    <th style={{ padding: '16px 24px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {interviewHistory.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '16px 24px', fontWeight: '600' }}>{item.role}</td>
                      <td style={{ padding: '16px 24px' }}>{item.company}</td>
                      <td style={{ padding: '16px 24px', fontWeight: '700', color: item.score >= 75 ? 'var(--success)' : 'var(--warning)' }}>
                        {item.score > 0 ? `${item.score}%` : 'Incomplete'}
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        {item.score > 0 ? (
                          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleReviewItem(item, 'interview')}>
                            View Feedback
                          </button>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {interviewHistory.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ padding: '30px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No mock interviews attempted yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* Resume uploads table */}
            {activeTab === 'resumes' && (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--card-border)' }}>
                    <th style={{ padding: '16px 24px' }}>Date</th>
                    <th style={{ padding: '16px 24px' }}>File Name / Source</th>
                    <th style={{ padding: '16px 24px' }}>ATS Match Score</th>
                    <th style={{ padding: '16px 24px' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {resumeHistory.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <td style={{ padding: '16px 24px', color: 'var(--text-muted)' }}>{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '16px 24px', fontWeight: '600' }}>{item.fileName}</td>
                      <td style={{ padding: '16px 24px', fontWeight: '700', color: item.atsScore >= 75 ? 'var(--success)' : 'var(--warning)' }}>
                        {item.atsScore}%
                      </td>
                      <td style={{ padding: '16px 24px', color: 'var(--text-muted)', fontSize: '12px' }}>
                        {item.feedbackText.substring(0, 50)}...
                      </td>
                    </tr>
                  ))}
                  {resumeHistory.length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ padding: '30px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No resumes scanned yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
