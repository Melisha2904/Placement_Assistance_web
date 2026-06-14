import { Router } from 'express';
import multer from 'multer';
import os from 'os';
import { protect } from '../middleware/authMiddleware.js';
import { register, login, getMe } from '../controllers/authController.js';
import { generateTest, submitTest, getTestHistory } from '../controllers/aptitudeController.js';
import { startInterview, answerQuestion, submitInterview, getInterviewHistory } from '../controllers/interviewController.js';
import { analyzeUserResume, getResumeHistory } from '../controllers/resumeController.js';
import { getDashboardStats } from '../controllers/analyticsController.js';
import { readData } from '../services/localDb.js';

const router = Router();
const upload = multer({ dest: os.tmpdir() });

// Auth routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', protect, getMe);

// Aptitude routes
router.get('/aptitude/test', protect, generateTest);
router.post('/aptitude/submit', protect, submitTest);
router.get('/aptitude/history', protect, getTestHistory);

// Interview routes
router.post('/interview/start', protect, startInterview);
router.post('/interview/answer', protect, answerQuestion);
router.post('/interview/submit', protect, submitInterview);
router.get('/interview/history', protect, getInterviewHistory);

// Resume routes
router.post('/resume/analyze', protect, upload.single('resumeFile'), analyzeUserResume);
router.get('/resume/history', protect, getResumeHistory);

// Analytics routes
router.get('/analytics/dashboard', protect, getDashboardStats);

// Roadmaps route
router.get('/roadmaps', protect, (req, res) => {
  try {
    const data = readData();
    res.status(200).json({ roadmaps: data.roadmaps });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve roadmaps' });
  }
});

export default router;
