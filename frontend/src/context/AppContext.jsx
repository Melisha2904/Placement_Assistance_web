import React, { createContext, useState, useContext } from 'react';
import { AuthContext } from './AuthContext';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { token, API_URL } = useContext(AuthContext);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalTests: 0,
    avgTestScore: 0,
    totalInterviews: 0,
    avgInterviewScore: 0,
    totalResumes: 0,
    avgAtsScore: 0
  });
  const [weakTopics, setWeakTopics] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [testHistory, setTestHistory] = useState([]);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [resumeHistory, setResumeHistory] = useState([]);
  const [roadmaps, setRoadmaps] = useState({});
  const [loadingStats, setLoadingStats] = useState(false);

  const getHeaders = () => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  });

  // Fetch Dashboard Stats
  const fetchDashboardStats = async () => {
    if (!token) return;
    setLoadingStats(true);
    try {
      const res = await fetch(`${API_URL}/analytics/dashboard`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setWeakTopics(data.weakTopics);
        setSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch Test History
  const fetchTestHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/aptitude/history`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setTestHistory(data.history);
      }
    } catch (error) {
      console.error('Error fetching test history:', error);
    }
  };

  // Fetch Interview History
  const fetchInterviewHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/interview/history`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setInterviewHistory(data.history);
      }
    } catch (error) {
      console.error('Error fetching interview history:', error);
    }
  };

  // Fetch Resume History
  const fetchResumeHistory = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/resume/history`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setResumeHistory(data.history);
      }
    } catch (error) {
      console.error('Error fetching resume history:', error);
    }
  };

  // Fetch Roadmaps
  const fetchRoadmaps = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/roadmaps`, {
        headers: getHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        setRoadmaps(data.roadmaps);
      }
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
    }
  };

  // Trigger full refresh
  const refreshAllData = () => {
    fetchDashboardStats();
    fetchTestHistory();
    fetchInterviewHistory();
    fetchResumeHistory();
    fetchRoadmaps();
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        stats,
        weakTopics,
        suggestions,
        testHistory,
        interviewHistory,
        resumeHistory,
        roadmaps,
        loadingStats,
        fetchDashboardStats,
        fetchTestHistory,
        fetchInterviewHistory,
        fetchResumeHistory,
        fetchRoadmaps,
        refreshAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
