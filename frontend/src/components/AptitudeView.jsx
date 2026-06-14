import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { AppContext } from '../context/AppContext';
import { 
  Calculator, 
  HelpCircle, 
  BrainCircuit, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  ArrowLeft,
  RotateCcw
} from 'lucide-react';

export default function AptitudeView() {
  const { token, API_URL } = useContext(AuthContext);
  const { refreshAllData } = useContext(AppContext);

  const [category, setCategory] = useState(null);
  const [companyPattern, setCompanyPattern] = useState('General');
  const [theme, setTheme] = useState('General');
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({}); // { questionId: selectedOption }
  const [testMode, setTestMode] = useState('select'); // 'select', 'quiz', 'result'
  const [results, setResults] = useState(null);
  
  // Timer state (5 mins = 300 seconds)
  const [timeLeft, setTimeLeft] = useState(300);
  const timerRef = useRef(null);

  // Start test
  const startQuiz = async (selectedCat) => {
    setCategory(selectedCat);
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/aptitude/test?category=${selectedCat}&companyPattern=${companyPattern}&theme=${theme}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions);
        setSelectedAnswers({});
        setCurrentIdx(0);
        setTimeLeft(300);
        setTestMode('quiz');
      }
    } catch (error) {
      console.error('Failed to start quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  // Timer effect
  useEffect(() => {
    if (testMode === 'quiz') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            // Trigger auto submit
            submitQuiz(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [testMode, questions, selectedAnswers]);

  // Submit test
  const submitQuiz = async (isTimeOut = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Prepare answers payload
    const answersPayload = questions.map(q => ({
      questionId: q.id,
      selectedOption: selectedAnswers[q.id] || ''
    }));

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/aptitude/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category,
          answers: answersPayload
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResults(data);
        setTestMode('result');
        refreshAllData(); // Reload dashboard stats
      }
    } catch (error) {
      console.error('Failed to submit quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qId, option) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Render selectors
  if (testMode === 'select') {
    return (
      <div className="section-card aptitude-start-card">
        <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Practice Aptitude Tests</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', marginBottom: '20px' }}>
          Select a category to test your problem-solving capabilities. Each test consists of 5 random questions with a 5-minute timer.
        </p>

        <div className="quiz-config-section" style={{ display: 'flex', gap: '20px', width: '100%', maxWidth: '600px', marginBottom: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={{ flex: '1 1 200px', textAlign: 'left' }}>
            <label style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>Target Company Pattern</label>
            <select value={companyPattern} onChange={(e) => setCompanyPattern(e.target.value)} style={{ padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
              <option value="General">General Assessment</option>
              <option value="Google">Google-style (DSA & Complexity)</option>
              <option value="Amazon">Amazon-style (Optimization & Design)</option>
              <option value="TCS / Infosys">TCS / Infosys NQT (Arithmetic & Logic)</option>
            </select>
          </div>
          <div style={{ flex: '1 1 200px', textAlign: 'left' }}>
            <label style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: '600' }}>Real-World Theme Context</label>
            <select value={theme} onChange={(e) => setTheme(e.target.value)} style={{ padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>
              <option value="General">General Topics</option>
              <option value="E-Commerce & Database Scaling">E-Commerce & Database Scaling</option>
              <option value="CI/CD & Dev Workflows">CI/CD & Dev Workflows</option>
              <option value="Infrastructure & Networking">Infrastructure & Networking</option>
              <option value="Recruiting & HR Collab">Recruiting & HR Collab</option>
            </select>
          </div>
        </div>

        <div className="category-selection-grid">
          <div className="category-pill" onClick={() => startQuiz('Quantitative')}>
            <div className="category-pill-icon">
              <Calculator size={24} />
            </div>
            <h3 style={{ fontSize: '16px' }}>Quantitative</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
              Mathematics, arithmetic reasoning, speed & probability.
            </p>
          </div>

          <div className="category-pill" onClick={() => startQuiz('Logical')}>
            <div className="category-pill-icon">
              <BrainCircuit size={24} />
            </div>
            <h3 style={{ fontSize: '16px' }}>Logical Reasoning</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
              Patterns, coding-decoding, sequences & puzzles.
            </p>
          </div>

          <div className="category-pill" onClick={() => startQuiz('Verbal')}>
            <div className="category-pill-icon">
              <HelpCircle size={24} />
            </div>
            <h3 style={{ fontSize: '16px' }}>Verbal Ability</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center' }}>
              Grammar, sentence completion, antonyms & comprehension.
            </p>
          </div>
        </div>

        {loading && <div className="dots-loading"><span></span><span></span><span></span></div>}
      </div>
    );
  }

  // Render Quiz mode
  if (testMode === 'quiz' && questions.length > 0) {
    const currentQuestion = questions[currentIdx];
    const isLastQuestion = currentIdx === questions.length - 1;
    const isFirstQuestion = currentIdx === 0;

    return (
      <div className="section-card">
        <div className="quiz-header">
          <div>
            <h3 style={{ fontSize: '18px', color: 'var(--text-main)' }}>{category} Test</h3>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Question {currentIdx + 1} of {questions.length}
            </span>
          </div>
          
          <div className={`timer-badge ${timeLeft < 60 ? 'danger-time' : ''}`}>
            <Clock size={16} />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>

        <div className="quiz-question-container">
          <p className="question-text">{currentQuestion.question}</p>
          
          <div className="options-list">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswers[currentQuestion.id] === option;
              return (
                <div 
                  key={index} 
                  className={`option-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelectOption(currentQuestion.id, option)}
                >
                  <div className="option-radio"></div>
                  <span>{option}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="quiz-controls">
          <button 
            className="btn-secondary" 
            onClick={() => setCurrentIdx(prev => prev - 1)}
            disabled={isFirstQuestion}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <ArrowLeft size={16} /> Previous
          </button>

          {isLastQuestion ? (
            <button 
              className="btn-primary" 
              onClick={() => submitQuiz(false)}
              disabled={loading}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              Submit Test
            </button>
          ) : (
            <button 
              className="btn-primary" 
              onClick={() => setCurrentIdx(prev => prev + 1)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              Next <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Render Result mode
  if (testMode === 'result' && results) {
    const strokeDashoffset = 439.8 - (439.8 * results.percentage) / 100;

    return (
      <div className="section-card" style={{ animation: 'fadeIn 0.4s ease' }}>
        <div className="result-summary-row">
          <div className="score-circle-container">
            <svg className="score-circle-svg">
              <circle className="score-circle-bg" cx="70" cy="70" r="70" />
              <circle 
                className="score-circle-fill" 
                cx="70" 
                cy="70" 
                r="70" 
                style={{ strokeDashoffset }}
              />
            </svg>
            <div className="score-text">{results.percentage}%</div>
          </div>

          <div className="result-detail-text">
            <h3>Test Completed!</h3>
            <p>
              You got <strong style={{ color: 'var(--success)' }}>{results.score}</strong> correct out of <strong>{results.totalQuestions}</strong> questions in the <strong>{category}</strong> category.
            </p>
            <button 
              className="btn-primary" 
              onClick={() => setTestMode('select')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' }}
            >
              <RotateCcw size={16} /> Try Another Category
            </button>
          </div>
        </div>

        <h3 className="review-header">Detailed Answer Review</h3>
        <div className="review-answers-list">
          {results.results.map((ans, idx) => (
            <div key={idx} className={`review-answer-card ${ans.isCorrect ? 'correct' : 'incorrect'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)' }}>Question {idx + 1}</span>
                {ans.isCorrect ? (
                  <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600' }}>
                    <CheckCircle2 size={16} /> Correct
                  </span>
                ) : (
                  <span style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600' }}>
                    <XCircle size={16} /> Incorrect
                  </span>
                )}
              </div>

              <div className="review-q-text">{ans.questionText}</div>
              
              <div className="review-ans-row">
                <span className="review-label">Your selection:</span>
                <span className={`review-value ${ans.isCorrect ? 'correct-val' : 'incorrect-val'}`}>
                  {ans.selectedOption || '[Unanswered]'}
                </span>
              </div>

              {!ans.isCorrect && (
                <div className="review-ans-row">
                  <span className="review-label">Correct answer:</span>
                  <span className="review-value correct-val">{ans.correctOption}</span>
                </div>
              )}

              <div className="review-explanation">
                <strong>Explanation: </strong>
                {ans.explanation}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
