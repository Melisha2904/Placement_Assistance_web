import mongoose from 'mongoose';

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Aptitude Test Schema
const aptitudeTestSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  category: { type: String, required: true },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  answers: [{
    questionId: String,
    questionText: String,
    selectedOption: String,
    correctOption: String,
    isCorrect: Boolean
  }],
  createdAt: { type: Date, default: Date.now }
});

// Mock Interview Schema
const mockInterviewSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  role: { type: String, required: true },
  company: { type: String, required: true },
  score: { type: Number, required: true },
  transcript: [{
    sender: { type: String, enum: ['interviewer', 'candidate'] },
    text: String,
    timestamp: { type: Date, default: Date.now }
  }],
  feedback: {
    overall: String,
    strengths: [String],
    weaknesses: [String],
    grammarRating: Number,
    technicalRating: Number,
    communicationRating: Number
  },
  createdAt: { type: Date, default: Date.now }
});

// Resume Analysis Schema
const resumeAnalysisSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  fileName: { type: String, required: true },
  atsScore: { type: Number, required: true },
  keywordsMatched: [String],
  missingKeywords: [String],
  feedbackText: String,
  suggestions: [String],
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', userSchema);
export const AptitudeTest = mongoose.model('AptitudeTest', aptitudeTestSchema);
export const MockInterview = mongoose.model('MockInterview', mockInterviewSchema);
export const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
