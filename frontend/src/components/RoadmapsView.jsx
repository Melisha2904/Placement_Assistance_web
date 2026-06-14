import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Building2, 
  MapPin, 
  Lightbulb, 
  PlayCircle,
  HelpCircle,
  FileCode2,
  ChevronRight
} from 'lucide-react';

export default function RoadmapsView() {
  const { roadmaps, fetchRoadmaps, setActiveTab } = useContext(AppContext);
  const [selectedCompany, setSelectedCompany] = useState('Google');

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  const companiesList = Object.keys(roadmaps);
  const activeRoadmap = roadmaps[selectedCompany];

  return (
    <div>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Company-wise Placement Roadmaps</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Explore timeline tracks outlining the assessment rounds, durations, syllabus, and tips for major tech recruiters.
        </p>
      </div>

      {/* Selector Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', overflowX: 'auto', paddingBottom: '8px' }}>
        {companiesList.map((company, index) => {
          const isActive = selectedCompany === company;
          return (
            <button
              key={index}
              onClick={() => setSelectedCompany(company)}
              className={isActive ? 'btn-primary' : 'btn-secondary'}
              style={{ 
                padding: '10px 20px', 
                borderRadius: '30px', 
                fontSize: '14px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                whiteSpace: 'nowrap'
              }}
            >
              <Building2 size={16} /> {company}
            </button>
          );
        })}
      </div>

      {activeRoadmap ? (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '30px' }} className="roadmap-grid-container">
          {/* Timeline */}
          <div className="section-card">
            <h3 style={{ fontSize: '18px', color: 'var(--text-main)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} style={{ color: 'var(--primary)' }} /> Interview Timeline ({selectedCompany})
            </h3>
            
            <div className="timeline">
              {activeRoadmap.rounds.map((round, idx) => (
                <div key={idx} className="timeline-node">
                  <div className="timeline-card">
                    <div className="timeline-title-row">
                      <span className="timeline-node-name">Round {idx + 1}: {round.name}</span>
                      <span className="timeline-node-duration">{round.duration}</span>
                    </div>
                    <p className="timeline-node-topics">
                      <strong style={{ color: 'var(--text-main)', fontSize: '13px' }}>Key Areas:</strong> {round.topics}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips and Quick Launch Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Company Review Card */}
            <div className="section-card" style={{ background: 'rgba(99, 102, 241, 0.02)', borderColor: 'rgba(99, 102, 241, 0.15)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '16px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <Building2 size={18} /> Company Review
                </h3>
                <span style={{ 
                  fontSize: '11px', 
                  fontWeight: '700', 
                  padding: '4px 8px', 
                  borderRadius: '12px',
                  background: activeRoadmap.difficulty === 'Hard' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  color: activeRoadmap.difficulty === 'Hard' ? 'var(--danger)' : 'var(--warning)',
                  border: activeRoadmap.difficulty === 'Hard' ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)'
                }}>
                  {activeRoadmap.difficulty || 'Hard'}
                </span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <span style={{ color: '#fbbf24', fontSize: '15px', fontWeight: '800', letterSpacing: '2px' }}>
                  {'★'.repeat(Math.round(activeRoadmap.rating || 4))}
                  {'☆'.repeat(5 - Math.round(activeRoadmap.rating || 4))}
                </span>
                <span style={{ color: 'var(--text-main)', fontSize: '13px', fontWeight: '700', marginLeft: '4px' }}>
                  {activeRoadmap.rating || '4.0'}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>/ 5.0 Rating</span>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.6' }}>
                {activeRoadmap.review || 'Excellent growth opportunities and competitive pay.'}
              </p>
            </div>

            {/* Tips Card */}
            <div className="section-card" style={{ background: 'rgba(245, 158, 11, 0.02)', borderColor: 'rgba(245, 158, 11, 0.15)' }}>
              <h3 style={{ fontSize: '16px', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Lightbulb size={18} /> Recruiter Insights
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.6' }}>
                {activeRoadmap.tips}
              </p>
            </div>

            {/* Quick Actions Card */}
            <div className="section-card">
              <h3 style={{ fontSize: '16px', color: 'var(--text-main)', marginBottom: '16px' }}>Targeted Placement Prep</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button 
                  onClick={() => setActiveTab('interview')}
                  className="btn-secondary"
                  style={{ 
                    textAlign: 'left', 
                    padding: '14px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    width: '100%'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <PlayCircle size={18} style={{ color: 'var(--accent)' }} />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700' }}>AI Mock Interview</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Simulate {selectedCompany}'s profile rounds</div>
                    </div>
                  </div>
                  <ChevronRight size={16} />
                </button>

                <button 
                  onClick={() => setActiveTab('aptitude')}
                  className="btn-secondary"
                  style={{ 
                    textAlign: 'left', 
                    padding: '14px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    width: '100%'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileCode2 size={18} style={{ color: 'var(--primary)' }} />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700' }}>Aptitude Test Generator</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Practice Quantitative/Logical MCQ</div>
                    </div>
                  </div>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
          <HelpCircle size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
          <p>Roadmaps loading...</p>
        </div>
      )}
    </div>
  );
}
