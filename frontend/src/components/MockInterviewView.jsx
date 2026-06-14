import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { 
  User, 
  MessageSquareCode, 
  Mic, 
  Send, 
  CheckCircle,
  ThumbsUp,
  AlertTriangle,
  RotateCcw,
  Sparkles
} from 'lucide-react';

export default function MockInterviewView() {
  const { token, API_URL } = useContext(AuthContext);
  const { refreshAllData } = useContext(AppContext);

  // States
  const [role, setRole] = useState('SDE');
  const [company, setCompany] = useState('Google');
  const [interviewId, setInterviewId] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [nextQuestion, setNextQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [interviewState, setInterviewState] = useState('config'); // 'config', 'active', 'evaluating', 'results'
  const [loading, setLoading] = useState(false);
  const [interviewerStatus, setInterviewerStatus] = useState('Idle'); // 'Idle', 'Speaking', 'Listening', 'Thinking'
  
  // Voice simulation states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const recordingTimerRef = useRef(null);

  const chatEndRef = useRef(null);

  // Auto-scroll chat history
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript, interviewerStatus]);

  // Start interview session
  const startSession = async () => {
    if (!role || !company) return;
    setLoading(true);
    setInterviewerStatus('Thinking');
    try {
      const res = await fetch(`${API_URL}/interview/start`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role, company })
      });

      if (res.ok) {
        const data = await res.json();
        setInterviewId(data.id);
        setTranscript(data.transcript);
        setNextQuestion(data.nextQuestion);
        setInterviewState('active');
        setInterviewerStatus('Speaking');
        
        // Voice greeting simulation
        setTimeout(() => {
          setInterviewerStatus('Listening');
        }, 3000);
      }
    } catch (error) {
      console.error('Error starting interview:', error);
      setInterviewerStatus('Idle');
    } finally {
      setLoading(false);
    }
  };

  // Submit single answer
  const submitAnswer = async (textToSend) => {
    const text = textToSend || userAnswer;
    if (!text.trim()) return;

    setUserAnswer('');
    setLoading(true);
    
    // Optimistically push candidate's answer to history
    setTranscript(prev => [...prev, { sender: 'candidate', text, timestamp: new Date().toISOString() }]);
    setInterviewerStatus('Thinking');

    try {
      const res = await fetch(`${API_URL}/interview/answer`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          interviewId,
          answerText: text
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTranscript(data.transcript);
        setNextQuestion(data.nextQuestion);
        setInterviewerStatus('Speaking');

        // Let the voice effect speak, then listen
        setTimeout(() => {
          setInterviewerStatus('Listening');
        }, 3500);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      setInterviewerStatus('Listening');
    } finally {
      setLoading(false);
    }
  };

  // Submit interview for grading
  const [evaluation, setEvaluation] = useState(null);
  const completeInterview = async () => {
    setLoading(true);
    setInterviewState('evaluating');
    try {
      const res = await fetch(`${API_URL}/interview/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ interviewId })
      });

      if (res.ok) {
        const data = await res.json();
        setEvaluation(data);
        setInterviewState('results');
        refreshAllData(); // reload stats
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to complete interview');
        setInterviewState('active');
        setInterviewerStatus('Listening');
      }
    } catch (error) {
      console.error('Error completing interview:', error);
      setInterviewState('active');
      setInterviewerStatus('Listening');
    } finally {
      setLoading(false);
    }
  };

  // Simulate Speech recognition
  const toggleRecording = () => {
    if (isRecording) {
      // Stop recording
      clearInterval(recordingTimerRef.current);
      setIsRecording(false);
      
      // Auto fill a realistic response depending on the last question to simulate voice-to-text
      const simulatedVoiceResponses = [
        "In my opinion, that approach is highly scalable because it splits the logic into microservices and allows us to cache database outputs using Redis.",
        "I have worked with similar architectures. I solved it by creating an index on the database and normalizing tables to avoid data redundancies.",
        "That is a great question. In a team setting, I believe in collaborative brainstorming and clear communication, and I use Git branching models to sync code.",
        "I usually analyze the runtime complexity of my algorithms first, making sure to avoid nested loops where possible to keep it O(N) or O(N log N).",
        "Yes, I would love to hear more about your team's current development lifecycle and what deployment pipelines you use."
      ];
      const randomIdx = Math.floor(Math.random() * simulatedVoiceResponses.length);
      setUserAnswer(simulatedVoiceResponses[randomIdx]);
    } else {
      // Start recording
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 4) {
            // Auto-stop at 5 seconds
            clearInterval(recordingTimerRef.current);
            setIsRecording(false);
            const simulatedVoiceResponses = [
              "That is an interesting problem. I would resolve it by caching endpoints and utilizing structural grid systems for frontend rendering.",
              "I implement robust unit testing and use error boundary catch statements to secure the server components.",
              "I believe process synchronization is crucial. I handle synchronization locks and thread pools to optimize background operations.",
              "In terms of career growth, I look forward to contributing as a full stack dev and designing reliable APIs in the near future."
            ];
            const randomIdx = Math.floor(Math.random() * simulatedVoiceResponses.length);
            setUserAnswer(simulatedVoiceResponses[randomIdx]);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
  };

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, []);

  // 1. Config Interface
  if (interviewState === 'config') {
    return (
      <div className="section-card aptitude-start-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>AI Mock Interview Generator</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '28px' }}>
          Simulate a real coding & behavioral round. Choose your desired position and target company to begin the mock assessment.
        </p>

        <div className="auth-form" style={{ width: '100%', textAlign: 'left' }}>
          <div className="form-group">
            <label>Select Target Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="SDE">Software Development Engineer (SDE)</option>
              <option value="Frontend Developer">Frontend Web Developer</option>
              <option value="Data Analyst">Data Analyst</option>
              <option value="HR">HR / Behavioral Round Only</option>
            </select>
          </div>

          <div className="form-group" style={{ marginTop: '16px' }}>
            <label>Select Company Pattern</label>
            <select value={company} onChange={(e) => setCompany(e.target.value)}>
              <option value="Google">Google</option>
              <option value="Amazon">Amazon</option>
              <option value="TCS">TCS</option>
              <option value="Infosys">Infosys</option>
              <option value="Stripe">Stripe</option>
            </select>
          </div>

          <button 
            className="btn-primary" 
            onClick={startSession}
            disabled={loading}
            style={{ width: '100%', marginTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            Start Mock Interview
          </button>
        </div>
      </div>
    );
  }

  // 2. Active Interview Mode
  if (interviewState === 'active') {
    return (
      <div className="interview-split">
        {/* Left Column: Interviewer AI representation */}
        <div className="interviewer-card">
          <div className="avatar-wave-container">
            <div className={`wave-pulse ${interviewerStatus === 'Speaking' ? 'speaking' : ''}`}></div>
            <div className={`wave-pulse-2 ${interviewerStatus === 'Thinking' ? 'thinking' : ''}`}></div>
            <div className="interviewer-avatar">
              <User size={38} />
            </div>
          </div>

          <div className="interviewer-status-text">
            {interviewerStatus === 'Speaking' && '🎤 AI is Speaking...'}
            {interviewerStatus === 'Listening' && '👂 AI is Listening...'}
            {interviewerStatus === 'Thinking' && '💭 AI is Thinking...'}
          </div>
          
          <div className="interviewer-details">
            Position: <strong>{role}</strong><br />
            Company: <strong>{company}</strong>
          </div>

          <button 
            className="btn-secondary" 
            onClick={completeInterview}
            disabled={loading}
            style={{ marginTop: '30px', width: '100%', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)' }}
          >
            Submit & Evaluate
          </button>
        </div>

        {/* Right Column: Chat view */}
        <div className="interview-chat-pane">
          {isRecording && (
            <div className="voice-status-banner">
              <span className="dots-loading"><span></span><span></span><span></span></span>
              Simulating Voice-to-Text... Speak into your mic ({recordingSeconds}s)
            </div>
          )}

          <div className="chat-history">
            {transcript.map((msg, index) => (
              <div 
                key={index} 
                className={`bubble ${msg.sender === 'interviewer' ? 'ai' : 'candidate'}`}
              >
                {msg.text}
                <span className="bubble-meta">
                  {msg.sender === 'interviewer' ? 'Interviewer' : 'You'} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            ))}
            {loading && interviewerStatus === 'Thinking' && (
              <div className="bubble ai" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span className="dots-loading"><span></span><span></span><span></span></span>
              </div>
            )}
            <div ref={chatEndRef}></div>
          </div>

          <div className="chat-input-row">
            <button 
              className={`voice-simulation-btn ${isRecording ? 'recording' : ''}`}
              onClick={toggleRecording}
              title={isRecording ? "Stop Simulated Voice Input" : "Simulate Voice Response (Speech-to-Text)"}
              disabled={loading}
            >
              <Mic size={20} />
            </button>

            <input 
              type="text" 
              placeholder={isRecording ? "Voice capturing..." : "Type your technical response here..."} 
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitAnswer(); }}
              disabled={loading || isRecording}
            />

            <button 
              className="btn-primary" 
              onClick={() => submitAnswer()} 
              disabled={loading || !userAnswer.trim() || isRecording}
              style={{ width: '44px', height: '44px', padding: 0, borderRadius: 'var(--border-radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Evaluating loader screen
  if (interviewState === 'evaluating') {
    return (
      <div className="section-card aptitude-start-card" style={{ padding: '60px 24px' }}>
        <div className="avatar-wave-container" style={{ width: '130px', height: '130px' }}>
          <div className="wave-pulse" style={{ animationDuration: '1s' }}></div>
          <div className="wave-pulse-2" style={{ animationDuration: '1.2s' }}></div>
          <div className="interviewer-avatar" style={{ background: 'var(--grad-primary)' }}>
            <Sparkles size={40} />
          </div>
        </div>
        <h2 style={{ fontSize: '22px', marginTop: '16px' }}>AI Evaluation In Progress</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '420px', marginTop: '8px' }}>
          Please wait while the AI analyzes your transcript, checks syntax, evaluates keywords, and aggregates your scoring metrics...
        </p>
      </div>
    );
  }

  // 4. Results screen
  if (interviewState === 'results' && evaluation) {
    const strokeDashoffset = 439.8 - (439.8 * evaluation.score) / 100;

    return (
      <div className="section-card" style={{ animation: 'fadeIn 0.5s ease' }}>
        <div className="result-summary-row" style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '30px' }}>
          <div className="score-circle-container">
            <svg className="score-circle-svg">
              <circle className="score-circle-bg" cx="70" cy="70" r="70" />
              <circle 
                className="score-circle-fill" 
                cx="70" 
                cy="70" 
                r="70" 
                style={{ 
                  strokeDashoffset,
                  stroke: evaluation.score >= 75 ? 'var(--success)' : evaluation.score >= 50 ? 'var(--warning)' : 'var(--danger)'
                }}
              />
            </svg>
            <div className="score-text">{evaluation.score}%</div>
          </div>

          <div className="result-detail-text">
            <h3 style={{ fontSize: '24px' }}>Evaluation Dashboard</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', fontSize: '15px', marginTop: '4px' }}>
              {evaluation.feedback.overall}
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setInterviewState('config')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '20px' }}
            >
              <RotateCcw size={16} /> Mock Another Interview
            </button>
          </div>
        </div>

        {/* Ratings Breakdown Grid */}
        <h4 style={{ fontSize: '16px', color: 'var(--text-main)', marginTop: '30px' }}>Assessment Ratings Breakdown</h4>
        <div className="rating-grid">
          <div className="rating-box">
            <div className="rating-score">{evaluation.feedback.technicalRating}/10</div>
            <div className="rating-label">Technical Correctness</div>
          </div>
          <div className="rating-box">
            <div className="rating-score">{evaluation.feedback.communicationRating}/10</div>
            <div className="rating-label">Communication & Flow</div>
          </div>
          <div className="rating-box">
            <div className="rating-score">{evaluation.feedback.grammarRating}/10</div>
            <div className="rating-label">Grammar & Delivery</div>
          </div>
        </div>

        {/* Bullets lists for strengths/weaknesses */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginTop: '30px' }}>
          <div className="feedback-bullets strengths-bullets">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)' }}>
              <ThumbsUp size={18} /> Major Strengths
            </h4>
            <ul>
              {evaluation.feedback.strengths.map((str, idx) => (
                <li key={idx}>{str}</li>
              ))}
            </ul>
          </div>

          <div className="feedback-bullets weaknesses-bullets">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171' }}>
              <AlertTriangle size={18} /> Suggested Improvements
            </h4>
            <ul>
              {evaluation.feedback.weaknesses.map((weak, idx) => (
                <li key={idx}>{weak}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
