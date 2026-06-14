import fs from 'fs';
import { ResumeAnalysis } from '../models/Schemas.js';
import { isLocalDBEnabled } from '../config/db.js';
import { localDB } from '../services/localDb.js';
import { analyzeResume } from '../services/ai.js';

export const analyzeUserResume = async (req, res) => {
  const { targetRole } = req.body;
  let resumeText = req.body.resumeText;
  const userId = req.user.id;

  try {
    // If a file was uploaded, read its content
    if (req.file) {
      const filePath = req.file.path;
      
      // Basic text reader for uploaded file
      if (req.file.mimetype === 'text/plain') {
        resumeText = fs.readFileSync(filePath, 'utf8');
      } else {
        // Simple fallback for binary files or PDF/DOCX:
        // We will read the buffer and extract printable characters as a basic parser,
        // or notify that copy-paste or txt files are preferred.
        const buffer = fs.readFileSync(filePath);
        resumeText = buffer.toString('utf8').replace(/[^\x20-\x7E\n\r\t]/g, ' ');
      }
      
      // Clean up uploaded file from uploads folder
      fs.unlink(filePath, (err) => {
        if (err) console.error('Error deleting temp upload file:', err);
      });
    }

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ error: 'Please provide valid resume text (at least 50 characters)' });
    }

    const role = targetRole || 'Software Engineer';
    const analysis = await analyzeResume(resumeText, role);

    const isLocal = isLocalDBEnabled();
    const record = {
      userId,
      fileName: req.file ? req.file.originalname : 'Pasted Text Resume',
      atsScore: analysis.atsScore,
      keywordsMatched: analysis.keywordsMatched,
      missingKeywords: analysis.missingKeywords,
      feedbackText: analysis.feedbackText,
      suggestions: analysis.suggestions,
      createdAt: new Date().toISOString()
    };

    let savedRecord = null;
    if (isLocal) {
      savedRecord = localDB.insert('resumeAnalyses', record);
    } else {
      const newAnalysis = new ResumeAnalysis(record);
      savedRecord = await newAnalysis.save();
    }

    res.status(200).json({
      id: isLocal ? savedRecord.id : savedRecord._id.toString(),
      fileName: record.fileName,
      atsScore: record.atsScore,
      keywordsMatched: record.keywordsMatched,
      missingKeywords: record.missingKeywords,
      feedbackText: record.feedbackText,
      suggestions: record.suggestions
    });
  } catch (error) {
    console.error('Resume analyze error:', error);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
};

// Get resume analysis history
export const getResumeHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const isLocal = isLocalDBEnabled();
    let history = [];

    if (isLocal) {
      history = localDB.find('resumeAnalyses', { userId });
    } else {
      history = await ResumeAnalysis.find({ userId }).sort({ createdAt: -1 });
    }

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get resume history error:', error);
    res.status(500).json({ error: 'Failed to retrieve resume history' });
  }
};
