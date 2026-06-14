import { MockInterview } from '../models/Schemas.js';
import { isLocalDBEnabled } from '../config/db.js';
import { localDB } from '../services/localDb.js';
import { generateMockInterviewQuestion, evaluateMockInterview } from '../services/ai.js';

// Start Mock Interview Session
export const startInterview = async (req, res) => {
  const { role, company } = req.body;
  const userId = req.user.id;

  if (!role || !company) {
    return res.status(400).json({ error: 'Please select a role and company' });
  }

  try {
    const isLocal = isLocalDBEnabled();

    // Generate the initial greeting + question
    const firstQuestionText = await generateMockInterviewQuestion(role, company, []);

    const interviewRecord = {
      userId,
      role,
      company,
      score: 0,
      transcript: [
        { sender: 'interviewer', text: firstQuestionText, timestamp: new Date().toISOString() }
      ],
      feedback: {
        overall: 'Interview in progress.',
        strengths: [],
        weaknesses: [],
        grammarRating: 0,
        technicalRating: 0,
        communicationRating: 0
      },
      createdAt: new Date().toISOString()
    };

    let session = null;
    if (isLocal) {
      session = localDB.insert('mockInterviews', interviewRecord);
    } else {
      const newSession = new MockInterview(interviewRecord);
      session = await newSession.save();
    }

    res.status(201).json({
      id: isLocal ? session.id : session._id.toString(),
      role: session.role,
      company: session.company,
      transcript: session.transcript,
      nextQuestion: firstQuestionText
    });
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ error: 'Failed to start interview session' });
  }
};

// Answer Question & Get Next Question
export const answerQuestion = async (req, res) => {
  const { interviewId, answerText } = req.body;

  if (!interviewId || !answerText) {
    return res.status(400).json({ error: 'Interview ID and answer text are required' });
  }

  try {
    const isLocal = isLocalDBEnabled();
    let session = null;

    if (isLocal) {
      session = localDB.findOne('mockInterviews', { id: interviewId });
    } else {
      session = await MockInterview.findById(interviewId);
    }

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found' });
    }

    // 1. Append candidate's answer
    const updatedTranscript = [...session.transcript];
    updatedTranscript.push({
      sender: 'candidate',
      text: answerText,
      timestamp: new Date().toISOString()
    });

    // 2. Generate next question
    const nextQuestionText = await generateMockInterviewQuestion(session.role, session.company, updatedTranscript);

    // 3. Append interviewer's question
    updatedTranscript.push({
      sender: 'interviewer',
      text: nextQuestionText,
      timestamp: new Date().toISOString()
    });

    // 4. Save session
    if (isLocal) {
      session = localDB.update('mockInterviews', { id: interviewId }, { transcript: updatedTranscript });
    } else {
      session.transcript = updatedTranscript;
      await session.save();
    }

    res.status(200).json({
      transcript: session.transcript,
      nextQuestion: nextQuestionText
    });
  } catch (error) {
    console.error('Answer question error:', error);
    res.status(500).json({ error: 'Failed to process answer and get next question' });
  }
};

// Submit & Evaluate Interview
export const submitInterview = async (req, res) => {
  const { interviewId } = req.body;

  if (!interviewId) {
    return res.status(400).json({ error: 'Interview ID is required' });
  }

  try {
    const isLocal = isLocalDBEnabled();
    let session = null;

    if (isLocal) {
      session = localDB.findOne('mockInterviews', { id: interviewId });
    } else {
      session = await MockInterview.findById(interviewId);
    }

    if (!session) {
      return res.status(404).json({ error: 'Interview session not found' });
    }

    // Candidate should have answered at least one question
    const candidateAnswers = session.transcript.filter(t => t.sender === 'candidate');
    if (candidateAnswers.length === 0) {
      return res.status(400).json({ error: 'Cannot submit an empty interview. Please answer some questions first.' });
    }

    // Evaluate
    const evaluation = await evaluateMockInterview(session.role, session.company, session.transcript);

    // Update session record
    if (isLocal) {
      session = localDB.update('mockInterviews', { id: interviewId }, {
        score: evaluation.score,
        feedback: evaluation
      });
    } else {
      session.score = evaluation.score;
      session.feedback = evaluation;
      await session.save();
    }

    res.status(200).json({
      id: isLocal ? session.id : session._id.toString(),
      role: session.role,
      company: session.company,
      score: session.score,
      feedback: session.feedback
    });
  } catch (error) {
    console.error('Submit interview error:', error);
    res.status(500).json({ error: 'Failed to evaluate interview session' });
  }
};

// Get Interview History
export const getInterviewHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const isLocal = isLocalDBEnabled();
    let history = [];

    if (isLocal) {
      history = localDB.find('mockInterviews', { userId });
    } else {
      history = await MockInterview.find({ userId }).sort({ createdAt: -1 });
    }

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get interview history error:', error);
    res.status(500).json({ error: 'Failed to retrieve interview history' });
  }
};
