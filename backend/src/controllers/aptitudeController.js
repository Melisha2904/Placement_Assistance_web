import { AptitudeTest } from '../models/Schemas.js';
import { isLocalDBEnabled } from '../config/db.js';
import { localDB, readData } from '../services/localDb.js';
import { generateAptitudeQuestions } from '../services/ai.js';

// Get Questions by Category
export const generateTest = async (req, res) => {
  const { category, companyPattern, theme } = req.query; // 'Quantitative', 'Logical', 'Verbal'
  
  if (!category) {
    return res.status(400).json({ error: 'Category query parameter is required' });
  }

  try {
    // Generate 5 live questions
    const generatedQuestions = await generateAptitudeQuestions(category, companyPattern, theme);
    
    // Save each question to the database under a unique ID so we can grade it later
    const isLocal = isLocalDBEnabled();
    const savedQuestions = [];

    for (const q of generatedQuestions) {
      if (isLocal) {
        const saved = localDB.insert('questions', q);
        savedQuestions.push(saved);
      } else {
        // If MongoDB is configured but we don't have a Mongoose model for Questions,
        // we write to local data.json since both local and Mongo modes read questions from local DB (readData().questions).
        const saved = localDB.insert('questions', q);
        savedQuestions.push(saved);
      }
    }

    // Return the safe questions (excluding correctAnswer and explanation) to frontend
    const selected = savedQuestions.map(q => ({
      id: q.id || q._id,
      category: q.category,
      question: q.question,
      options: q.options
    }));

    res.status(200).json({ questions: selected });
  } catch (error) {
    console.error('Generate test error:', error);
    res.status(500).json({ error: 'Failed to generate aptitude test' });
  }
};


// Submit and grade test
export const submitTest = async (req, res) => {
  const { category, answers } = req.body; // answers is an array: [{ questionId, selectedOption }]
  const userId = req.user.id;

  if (!category || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Invalid test submission body' });
  }

  try {
    const allQuestions = readData().questions;
    let score = 0;
    const gradedAnswers = [];

    answers.forEach(ans => {
      const original = allQuestions.find(q => q.id === ans.questionId || (q._id && q._id.toString() === ans.questionId));
      if (original) {
        const isCorrect = original.correctAnswer === ans.selectedOption;
        if (isCorrect) score++;
        
        gradedAnswers.push({
          questionId: ans.questionId,
          questionText: original.question,
          selectedOption: ans.selectedOption,
          correctOption: original.correctAnswer,
          isCorrect,
          explanation: original.explanation
        });
      }
    });

    const isLocal = isLocalDBEnabled();
    const testRecord = {
      userId,
      category,
      score,
      totalQuestions: gradedAnswers.length,
      answers: gradedAnswers,
      createdAt: new Date().toISOString()
    };

    let savedRecord = null;
    if (isLocal) {
      savedRecord = localDB.insert('aptitudeTests', testRecord);
    } else {
      const newTest = new AptitudeTest(testRecord);
      savedRecord = await newTest.save();
    }

    res.status(200).json({
      testId: isLocal ? savedRecord.id : savedRecord._id.toString(),
      score,
      totalQuestions: gradedAnswers.length,
      percentage: Math.floor((score / Math.max(1, gradedAnswers.length)) * 100),
      results: gradedAnswers
    });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({ error: 'Failed to submit aptitude test' });
  }
};

// Get test history for dashboard
export const getTestHistory = async (req, res) => {
  const userId = req.user.id;

  try {
    const isLocal = isLocalDBEnabled();
    let history = [];

    if (isLocal) {
      history = localDB.find('aptitudeTests', { userId });
    } else {
      history = await AptitudeTest.find({ userId }).sort({ createdAt: -1 });
    }

    res.status(200).json({ history });
  } catch (error) {
    console.error('Get test history error:', error);
    res.status(500).json({ error: 'Failed to retrieve test history' });
  }
};
