import React, { useContext, useEffect } from 'react';
import { AuthContext } from './context/AuthContext';
import { AppContext } from './context/AppContext';
import AuthScreen from './components/AuthScreen';
import DashboardView from './components/DashboardView';
import AptitudeView from './components/AptitudeView';
import MockInterviewView from './components/MockInterviewView';
import ResumeAnalyzerView from './components/ResumeAnalyzerView';
import RoadmapsView from './components/RoadmapsView';
import AnalyticsView from './components/AnalyticsView';

// Styling imports
import './styles/index.css';
import './styles/dashboard.css';
import './styles/components.css';

// Icons
import { 
  LayoutDashboard, 
  Calculator, 
  MessageSquareCode, 
  FileCheck, 
  Compass, 
  History, 
  LogOut,
  Sparkles,
  CloudLightning,
  Database
} from 'lucide-react';

export default function App() {
  const { user, token, loading, logoutUser, isLocalDB } = useContext(AuthContext);
  const { activeTab, setActiveTab, refreshAllData } = useContext(AppContext);

  // Trigger loading details on login
  useEffect(() => {
    if (token && user) {
      refreshAllData();
    }
  }, [token, user]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-primary)', color: 'white', fontFamily: 'var(--font-family)' }}>
        <div className="dots-loading">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!token || !user) {
    return <AuthScreen />;
  }

  // Active view switcher
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'aptitude':
        return <AptitudeView />;
      case 'interview':
        return <MockInterviewView />;
      case 'resume':
        return <ResumeAnalyzerView />;
      case 'roadmaps':
        return <RoadmapsView />;
      case 'analytics':
        return <AnalyticsView />;
      default:
        return <DashboardView />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Placement Dashboard';
      case 'aptitude': return 'Aptitude Test Generator';
      case 'interview': return 'AI Mock Interview Simulator';
      case 'resume': return 'ATS Resume Analyzer';
      case 'roadmaps': return 'Company Roadmaps';
      case 'analytics': return 'Performance History';
      default: return 'Dashboard';
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar Nav */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h2>
            <Sparkles size={20} style={{ color: 'var(--accent)' }} /> Placement AI
          </h2>
        </div>

        <nav className="sidebar-nav">
          <div 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </div>
          <div 
            className={`nav-item ${activeTab === 'aptitude' ? 'active' : ''}`}
            onClick={() => setActiveTab('aptitude')}
          >
            <Calculator size={18} /> Aptitude Tests
          </div>
          <div 
            className={`nav-item ${activeTab === 'interview' ? 'active' : ''}`}
            onClick={() => setActiveTab('interview')}
          >
            <MessageSquareCode size={18} /> AI Mock Interviews
          </div>
          <div 
            className={`nav-item ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveTab('resume')}
          >
            <FileCheck size={18} /> Resume Analyzer
          </div>
          <div 
            className={`nav-item ${activeTab === 'roadmaps' ? 'active' : ''}`}
            onClick={() => setActiveTab('roadmaps')}
          >
            <Compass size={18} /> Company Roadmaps
          </div>
          <div 
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <History size={18} /> Prep History
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-badge">
            <div className="avatar">
              {user.name ? user.name[0].toUpperCase() : 'C'}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
          </div>
          
          <button className="btn-logout" onClick={logoutUser}>
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-workspace">
        <header className="header-bar">
          <div className="page-title">
            <h1>{getPageTitle()}</h1>
          </div>

          <div className="header-actions">
            {isLocalDB ? (
              <div className="system-status local" title="MongoDB connection unavailable. Using disk file storage.">
                <Database size={14} />
                <span className="status-dot"></span>
                <span>Local DB Sync</span>
              </div>
            ) : (
              <div className="system-status" title="Connected to MongoDB database.">
                <CloudLightning size={14} />
                <span className="status-dot"></span>
                <span>DB Online</span>
              </div>
            )}
          </div>
        </header>

        {/* Content View */}
        <section className="content-area">
          {renderActiveView()}
        </section>
      </main>
    </div>
  );
}
