import React, { useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { AuthContext } from '../context/AuthContext';
import { 
  Award, 
  BookOpen, 
  FileText, 
  MessageSquare, 
  AlertTriangle, 
  Sparkles,
  TrendingUp
} from 'lucide-react';

export default function DashboardView() {
  const { user } = useContext(AuthContext);
  const { 
    stats, 
    weakTopics, 
    suggestions, 
    testHistory, 
    interviewHistory,
    fetchDashboardStats,
    fetchTestHistory,
    fetchInterviewHistory
  } = useContext(AppContext);

  useEffect(() => {
    fetchDashboardStats();
    fetchTestHistory();
    fetchInterviewHistory();
  }, []);

  // Merge history scores to plot on our custom chart
  const allAttempts = [
    ...testHistory.map(t => ({
      date: new Date(t.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}),
      score: Math.floor((t.score / t.totalQuestions) * 100),
      label: `${t.category} Aptitude`,
      timestamp: new Date(t.createdAt).getTime()
    })),
    ...interviewHistory.filter(i => i.score > 0).map(i => ({
      date: new Date(i.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}),
      score: i.score,
      label: `${i.role} Mock`,
      timestamp: new Date(i.createdAt).getTime()
    }))
  ]
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-6); // Take last 6 for the chart

  return (
    <div>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Welcome back, <span style={{ color: 'var(--primary)' }}>{user?.name}</span>! <Sparkles size={24} style={{ color: 'var(--accent)' }} />
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', marginTop: '4px' }}>
          Here is your placement readiness analysis and recommended preparation activities.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-details">
            <h3>Aptitude Tests</h3>
            <div className="stat-value">{stats.totalTests}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Avg Score: <span style={{ color: 'var(--success)', fontWeight: '700' }}>{stats.avgTestScore}%</span>
            </div>
          </div>
          <div className="stat-icon" style={{ color: 'var(--primary)', background: 'rgba(99, 102, 241, 0.1)' }}>
            <BookOpen size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-details">
            <h3>Mock Interviews</h3>
            <div className="stat-value">{stats.totalInterviews}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Avg Rating: <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>{stats.avgInterviewScore}%</span>
            </div>
          </div>
          <div className="stat-icon" style={{ color: 'var(--secondary)', background: 'rgba(139, 92, 246, 0.1)' }}>
            <MessageSquare size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-details">
            <h3>Resume ATS Analyzer</h3>
            <div className="stat-value">{stats.totalResumes}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Highest Score: <span style={{ color: 'var(--accent)', fontWeight: '700' }}>{stats.avgAtsScore}%</span>
            </div>
          </div>
          <div className="stat-icon" style={{ color: 'var(--accent)', background: 'rgba(217, 70, 239, 0.1)' }}>
            <FileText size={24} />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Left Column: Progress Chart */}
        <div className="section-card">
          <div className="section-header">
            <h2 className="section-title">
              <TrendingUp size={20} style={{ color: 'var(--primary)' }} /> Performance Trend
            </h2>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Latest quiz & mock attempts</span>
          </div>

          <div style={{ height: '240px' }}>
            {allAttempts.length > 0 ? (
              <div className="chart-container">
                {allAttempts.map((item, idx) => (
                  <div key={idx} className="chart-bar-wrapper">
                    <div 
                      className="chart-bar" 
                      style={{ height: `${Math.max(12, item.score)}%` }}
                    >
                      <div className="chart-bar-tooltip">
                        {item.label}: {item.score}%
                      </div>
                    </div>
                    <div className="chart-label">{item.date}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="chart-empty">
                <TrendingUp size={40} style={{ opacity: 0.3 }} />
                <p>No historical attempts found.<br />Attempt a mock test or interview to view your trend chart.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Weak Topics */}
        <div className="section-card">
          <div className="section-header">
            <h2 className="section-title">
              <AlertTriangle size={20} style={{ color: 'var(--danger)' }} /> Weak Areas
            </h2>
          </div>

          <div className="weak-topics-list">
            {weakTopics.length > 0 ? (
              weakTopics.map((topic, index) => (
                <div key={index} className="weak-topic-item">
                  <div className="weak-topic-meta">
                    <span className="weak-topic-name">{topic.topic}</span>
                    <span className="weak-topic-score">{topic.score}%</span>
                  </div>
                  <div className="weak-topic-bar-bg">
                    <div 
                      className="weak-topic-bar-fill" 
                      style={{ 
                        width: `${topic.score}%`,
                        backgroundColor: topic.score < 50 ? 'var(--danger)' : 'var(--warning)'
                      }}
                    ></div>
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Flagged from {topic.source}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0' }}>
                <Award size={36} style={{ color: 'var(--success)', marginBottom: '8px', opacity: 0.7 }} />
                <p style={{ fontSize: '14px' }}>No weak topics flagged yet!<br />Maintain a score above 70% to keep this clear.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: AI Recommendations */}
      <div className="recommendations-card">
        <h3>
          <Sparkles size={18} /> Personalized Placement Action Plan
        </h3>
        <ul className="recommendations-list">
          {suggestions.map((sug, idx) => (
            <li key={idx}>{sug}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
