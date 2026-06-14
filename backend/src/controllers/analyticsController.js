import { AptitudeTest, MockInterview, ResumeAnalysis } from '../models/Schemas.js';
import { isLocalDBEnabled } from '../config/db.js';
import { localDB } from '../services/localDb.js';

export const getDashboardStats = async (req, res) => {
  const userId = req.user.id;

  try {
    const isLocal = isLocalDBEnabled();
    let tests = [];
    let interviews = [];
    let resumes = [];

    if (isLocal) {
      tests = localDB.find('aptitudeTests', { userId });
      interviews = localDB.find('mockInterviews', { userId });
      resumes = localDB.find('resumeAnalyses', { userId });
    } else {
      tests = await AptitudeTest.find({ userId });
      interviews = await MockInterview.find({ userId });
      resumes = await ResumeAnalysis.find({ userId });
    }

    // 1. Calculate General Aggregates
    const totalTests = tests.length;
    const avgTestScore = totalTests 
      ? Math.floor(tests.reduce((acc, t) => acc + ((t.score / t.totalQuestions) * 100), 0) / totalTests)
      : 0;

    const totalInterviews = interviews.length;
    const completedInterviews = interviews.filter(i => i.score > 0);
    const avgInterviewScore = completedInterviews.length
      ? Math.floor(completedInterviews.reduce((acc, i) => acc + i.score, 0) / completedInterviews.length)
      : 0;

    const totalResumes = resumes.length;
    const avgAtsScore = totalResumes
      ? Math.floor(resumes.reduce((acc, r) => acc + r.atsScore, 0) / totalResumes)
      : 0;

    // 2. Weak Topic Analysis
    // Group test results by category to find areas under 70%
    const categoryStats = {};
    tests.forEach(t => {
      if (!categoryStats[t.category]) {
        categoryStats[t.category] = { correct: 0, total: 0 };
      }
      categoryStats[t.category].correct += t.score;
      categoryStats[t.category].total += t.totalQuestions;
    });

    const weakTopics = [];
    const suggestions = [];

    // Analyze aptitude weak spots
    Object.keys(categoryStats).forEach(cat => {
      const stats = categoryStats[cat];
      const percent = Math.floor((stats.correct / stats.total) * 100);
      if (percent < 70) {
        weakTopics.push({
          topic: cat,
          score: percent,
          source: 'Aptitude Test'
        });
        if (cat === 'Quantitative') {
          suggestions.push("Brush up on Speed, Time & Distance, Simple Interest, and Percentage formulas.");
        } else if (cat === 'Logical') {
          suggestions.push("Practice missing letter sequences, logical syllogisms, and coding-decoding puzzles.");
        } else if (cat === 'Verbal') {
          suggestions.push("Focus on subject-verb agreement and vocabulary antonym/synonym antonyms.");
        }
      }
    });

    // Analyze interview weak spots
    if (completedInterviews.length > 0) {
      let totalTech = 0, totalComm = 0, totalGram = 0;
      completedInterviews.forEach(i => {
        totalTech += i.feedback.technicalRating || 0;
        totalComm += i.feedback.communicationRating || 0;
        totalGram += i.feedback.grammarRating || 0;
      });

      const avgTech = totalTech / completedInterviews.length;
      const avgComm = totalComm / completedInterviews.length;

      if (avgTech < 7) {
        weakTopics.push({ topic: 'Technical Explanation depth', score: Math.floor(avgTech * 10), source: 'Mock Interview' });
        suggestions.push("Try to explain algorithms step-by-step using pseudo-code and mention Time/Space Complexity (Big O) upfront.");
      }
      if (avgComm < 7) {
        weakTopics.push({ topic: 'Communication & Delivery', score: Math.floor(avgComm * 10), source: 'Mock Interview' });
        suggestions.push("Practice structured answering using the STAR framework (Situation, Task, Action, Result) for behavioral questions.");
      }
    }

    // Default suggestions if no test history yet
    if (tests.length === 0 && completedInterviews.length === 0) {
      suggestions.push("Take your first Aptitude Test or Mock Interview to generate personalized study recommendations.");
    }

    // 3. Score history for charting
    const testHistory = tests.map(t => ({
      date: new Date(t.createdAt).toLocaleDateString(),
      score: Math.floor((t.score / t.totalQuestions) * 100),
      label: `${t.category} Test`
    }));

    const interviewHistory = completedInterviews.map(i => ({
      date: new Date(i.createdAt).toLocaleDateString(),
      score: i.score,
      label: `${i.role} Interview`
    }));

    res.status(200).json({
      stats: {
        totalTests,
        avgTestScore,
        totalInterviews,
        avgInterviewScore,
        totalResumes,
        avgAtsScore
      },
      weakTopics,
      suggestions,
      history: {
        tests: testHistory.slice(-5), // last 5
        interviews: interviewHistory.slice(-5) // last 5
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to retrieve performance analytics' });
  }
};
