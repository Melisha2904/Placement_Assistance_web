import dotenv from 'dotenv';
dotenv.config();

// Standard questions for mock interview fallback
const fallbackQuestions = {
  SDE: [
    "Tell me about yourself and your experience with programming.",
    "What is the difference between a Process and a Thread? How do they share memory?",
    "Explain what Dynamic Programming is and give an example of a problem where you would use it.",
    "How do you ensure code quality and handle error catching in production?",
    "Do you have any questions for me about the company or the SDE role?"
  ],
  'Frontend Developer': [
    "Tell me about your journey in frontend development and your tech stack.",
    "Explain the concept of Virtual DOM in React. How does reconciliation work?",
    "How do you optimize a web application's performance and page load time?",
    "What is CORS, and how do you handle cross-origin requests securely?",
    "Do you have any questions for me about the frontend team?"
  ],
  'Data Analyst': [
    "Could you introduce yourself and explain your experience with data visualization tools?",
    "What is the difference between inner join, left join, and outer join in SQL?",
    "How do you handle missing or corrupted data in a dataset during cleaning?",
    "Explain the difference between supervised and unsupervised learning.",
    "Do you have any questions about the data analysis team or our database setup?"
  ],
  HR: [
    "Tell me about yourself and why you are interested in our organization.",
    "Describe a situation where you faced a major challenge in a project and how you resolved it.",
    "Where do you see yourself in 5 years?",
    "Why should we hire you over other candidates?",
    "Do you have any questions about the work culture or team structure?"
  ]
};

const getRoleFallbackQuestions = (role) => {
  if (role.toLowerCase().includes('frontend') || role.toLowerCase().includes('react')) {
    return fallbackQuestions['Frontend Developer'];
  }
  if (role.toLowerCase().includes('data') || role.toLowerCase().includes('analyst')) {
    return fallbackQuestions['Data Analyst'];
  }
  if (role.toLowerCase().includes('hr') || role.toLowerCase().includes('behavioral')) {
    return fallbackQuestions['HR'];
  }
  return fallbackQuestions['SDE'];
};

// Main AI Generative Call
const callGemini = async (prompt, systemInstruction = '', responseJson = false) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not found');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ]
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [
        { text: systemInstruction }
      ]
    };
  }

  if (responseJson) {
    requestBody.generationConfig = {
      responseMimeType: 'application/json'
    };
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    return result.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
};

export const generateMockInterviewQuestion = async (role, company, history) => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  // 1. Fallback mode if no API key
  if (!apiKey) {
    const questions = getRoleFallbackQuestions(role);
    const candidateAnswersCount = history.filter(h => h.sender === 'candidate').length;
    
    if (candidateAnswersCount < questions.length) {
      return questions[candidateAnswersCount];
    }
    return "Thank you! We have completed all the questions for this interview. Feel free to submit the interview to get your performance evaluation.";
  }

  // 2. Real Gemini Mode
  const historyText = history.map(h => `${h.sender === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${h.text}`).join('\n');
  const systemInstruction = `You are a strict technical and HR interviewer conducting a job interview for the position of "${role}" at the company "${company}". Your task is to ask relevant, technical or behavioral questions. Ask EXACTLY ONE question at a time. Do not answer your own questions. Keep your response brief, natural, and conversational. Do not list multiple questions.`;
  
  const prompt = `Here is the interview transcript so far:\n${historyText}\n\nAsk the next appropriate single question to the candidate.`;

  try {
    return await callGemini(prompt, systemInstruction, false);
  } catch (error) {
    console.warn('Falling back to local questions due to Gemini API failure.');
    const questions = getRoleFallbackQuestions(role);
    const candidateAnswersCount = history.filter(h => h.sender === 'candidate').length;
    return questions[Math.min(candidateAnswersCount, questions.length - 1)];
  }
};

export const evaluateMockInterview = async (role, company, history) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const historyText = history.map(h => `${h.sender === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${h.text}`).join('\n');

  if (!apiKey) {
    // Local NLP Simulator logic
    const totalAnswers = history.filter(h => h.sender === 'candidate');
    let totalLength = 0;
    let keywordCount = 0;
    
    // Simple key-phrases related to quality answers
    const keywords = ['structure', 'process', 'thread', 'cache', 'complexity', 'optimize', 'index', 'sql', 'component', 'state', 'hook', 'design', 'resolve', 'dynamic programming', 'git', 'ci/cd', 'api'];
    
    totalAnswers.forEach(ans => {
      totalLength += ans.text.length;
      const lower = ans.text.toLowerCase();
      keywords.forEach(kw => {
        if (lower.includes(kw)) keywordCount++;
      });
    });

    const avgLength = totalAnswers.length ? (totalLength / totalAnswers.length) : 0;
    
    // Calculate simulated ratings
    let technicalRating = Math.min(10, Math.max(4, Math.floor(avgLength / 100) + Math.floor(keywordCount / 2) + 3));
    let communicationRating = Math.min(10, Math.max(5, Math.floor(avgLength / 80) + 4));
    let grammarRating = Math.min(10, Math.max(6, 7 + (totalLength > 100 ? 1 : 0)));
    
    if (totalAnswers.length === 0) {
      technicalRating = 1;
      communicationRating = 1;
      grammarRating = 1;
    }

    const score = Math.floor(((technicalRating + communicationRating + grammarRating) / 30) * 100);

    return {
      score,
      overall: `The candidate showed a ${score >= 80 ? 'strong' : score >= 60 ? 'moderate' : 'basic'} understanding of the "${role}" role. Responses were ${avgLength > 120 ? 'detailed and well-explained' : 'somewhat brief, and could be elaborated with real-world examples'}.`,
      strengths: [
        `Good response structure during answers.`,
        `Comfortable with discussing projects and workflow.`,
        score >= 75 ? `Demonstrates core terminology knowledge.` : `Clear communication skills.`
      ],
      weaknesses: [
        avgLength < 100 ? `Answers are too short. Try using the STAR method (Situation, Task, Action, Result) to expand.` : `Could include more technical specifics on optimizations.`,
        `Needs more depth in system architecture concepts.`,
        `Practice pacing and reducing filler words.`
      ],
      grammarRating,
      technicalRating,
      communicationRating
    };
  }

  const prompt = `Evaluate this interview transcript for the role of "${role}" at "${company}". Provide a detailed evaluation. You must output the results in valid JSON format ONLY, matching the keys shown. Do not include markdown code fence formatting (e.g. \`\`\`json) in the response, just return the raw JSON object.
  
  Transcript:
  ${historyText}
  
  Expected JSON keys:
  {
    "score": 85, // number from 0 to 100
    "overall": "summary text",
    "strengths": ["strength 1", "strength 2"],
    "weaknesses": ["weakness 1", "weakness 2"],
    "grammarRating": 8, // number from 1 to 10
    "technicalRating": 9, // number from 1 to 10
    "communicationRating": 8 // number from 1 to 10
  }`;

  try {
    const rawResult = await callGemini(prompt, 'You are an AI assessment evaluator.', true);
    return JSON.parse(rawResult);
  } catch (error) {
    console.error('Failed to parse Gemini output, falling back to simulated evaluation', error);
    // return the fallback
    return {
      score: 75,
      overall: "System fallback evaluation. The interview was completed successfully. Candidate answers were structured appropriately.",
      strengths: ["Clear communication", "Practical project discussion"],
      weaknesses: ["Expand on architectural details", "Incorporate performance metric details"],
      grammarRating: 8,
      technicalRating: 7,
      communicationRating: 8
    };
  }
};

export const analyzeResume = async (resumeText, targetRole = 'Software Engineer') => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    // Local NLP resume parser
    const textLower = resumeText.toLowerCase();
    
    // Core placement keywords
    const keywordsDb = {
      frontend: ['react', 'javascript', 'css', 'html', 'typescript', 'redux', 'vue', 'webpack', 'npm', 'responsive'],
      backend: ['node', 'express', 'mongodb', 'sql', 'postgres', 'rest api', 'jwt', 'docker', 'python', 'java', 'redis'],
      data: ['python', 'sql', 'tableau', 'pandas', 'numpy', 'excel', 'powerbi', 'statistics', 'machine learning', 'cleaning'],
      general: ['git', 'github', 'agile', 'scrum', 'testing', 'ci/cd', 'deployment', 'aws', 'rest', 'api']
    };

    let targetKeywords = keywordsDb.general;
    if (targetRole.toLowerCase().includes('frontend')) {
      targetKeywords = [...keywordsDb.frontend, ...keywordsDb.general];
    } else if (targetRole.toLowerCase().includes('backend')) {
      targetKeywords = [...keywordsDb.backend, ...keywordsDb.general];
    } else if (targetRole.toLowerCase().includes('data')) {
      targetKeywords = [...keywordsDb.data, ...keywordsDb.general];
    } else {
      // SDE / General Software Engineer
      targetKeywords = [...keywordsDb.backend, ...keywordsDb.frontend, ...keywordsDb.general];
    }

    const matched = [];
    const missing = [];

    targetKeywords.forEach(kw => {
      if (textLower.includes(kw)) {
        matched.push(kw.toUpperCase());
      } else {
        missing.push(kw.toUpperCase());
      }
    });

    // Check basic structure
    const hasEducation = textLower.includes('education') || textLower.includes('university') || textLower.includes('college') || textLower.includes('b.tech') || textLower.includes('degree');
    const hasProjects = textLower.includes('project') || textLower.includes('experience') || textLower.includes('work');
    const hasSkills = textLower.includes('skills') || textLower.includes('technologies') || textLower.includes('expertise');

    let baseScore = 40;
    if (hasEducation) baseScore += 10;
    if (hasProjects) baseScore += 15;
    if (hasSkills) baseScore += 15;
    
    // Add points based on keyword matches ratio
    const matchRatio = targetKeywords.length ? (matched.length / targetKeywords.length) : 0;
    const atsScore = Math.min(100, Math.floor(baseScore + (matchRatio * 20)));

    const suggestions = [];
    if (!hasEducation) suggestions.push("Add a dedicated 'Education' section.");
    if (!hasProjects) suggestions.push("Include at least 2-3 detailed project descriptions with impact metrics.");
    if (!hasSkills) suggestions.push("Add a 'Technical Skills' section categorized by languages, databases, and tools.");
    if (missing.length > 0) suggestions.push(`Incorporate missing industry-relevant skills such as: ${missing.slice(0, 3).join(', ')}.`);
    suggestions.push("Use active action verbs (e.g., 'Implemented', 'Designed', 'Optimized') to start your bullet points.");

    return {
      atsScore,
      keywordsMatched: matched.slice(0, 8),
      missingKeywords: missing.slice(0, 5),
      feedbackText: `Your resume matches ${Math.floor(matchRatio * 100)}% of critical skills required for a ${targetRole} role. The document structure is ${atsScore >= 75 ? 'well-organized and readable' : 'basic and requires additional standard sections'}.`,
      suggestions
    };
  }

  const prompt = `Analyze this resume text for the role of "${targetRole}". Provide an ATS score (0 to 100), identify matched keywords, missing keywords, overall feedback, and suggestions. Output the result in valid JSON ONLY. Do not include markdown code fences (e.g. \`\`\`json) in your response.
  
  Resume Content:
  ${resumeText}

  Expected JSON format:
  {
    "atsScore": 75, // integer
    "keywordsMatched": ["REACT", "JAVASCRIPT"], // upper case strings
    "missingKeywords": ["DOCKER", "CI/CD"], // upper case strings
    "feedbackText": "detailed feedback string...",
    "suggestions": ["suggestion 1", "suggestion 2"] // strings
  }`;

  try {
    const rawResult = await callGemini(prompt, 'You are an ATS Resume Scanner.', true);
    return JSON.parse(rawResult);
  } catch (error) {
    console.error('Failed to parse Gemini resume analysis output, falling back to local analysis:', error);
    return {
      atsScore: 70,
      keywordsMatched: ["GIT", "HTML", "CSS"],
      missingKeywords: ["REACT", "NODEJS", "DOCKER"],
      feedbackText: "Fallback resume analysis. The resume has a good layout but lacks key keywords for the target role.",
      suggestions: ["Add more details about backend or frontend stack", "Use bullet points for projects"]
    };
  }
};

// Local Fallback Aptitude Generator
export const generateLocalAptitudeQuestions = (category, companyPattern, theme) => {
  const defaultCompanies = ['Google', 'Amazon', 'TCS', 'Infosys', 'Meta', 'Microsoft', 'Netflix'];
  const defaultThemes = ['E-commerce payment gateways', 'CI/CD pipeline deploys', 'cloud databases', 'collaborative code bases', 'SRE infrastructure'];

  const getCompany = () => {
    if (companyPattern && companyPattern !== 'General' && companyPattern !== 'null') return companyPattern;
    return defaultCompanies[Math.floor(Math.random() * defaultCompanies.length)];
  };

  const getThemeName = () => {
    if (theme && theme !== 'General' && theme !== 'null') return theme;
    return defaultThemes[Math.floor(Math.random() * defaultThemes.length)];
  };

  const company = getCompany();
  const themeName = getThemeName();

  const questionsList = [];

  if (category === 'Quantitative') {
    // Template 1: Developer velocity
    const d1 = [3, 4, 5, 6][Math.floor(Math.random() * 4)];
    const days1 = d1 === 3 ? 20 : d1 === 4 ? 15 : d1 === 5 ? 12 : 10;
    const d2 = d1 + 2;
    const days2 = (d1 * days1) / d2;
    questionsList.push({
      category: 'Quantitative',
      question: `A development team of ${d1} engineers at ${company} can build a microservice for ${themeName} in ${days1} days. If the team is expanded to ${d2} engineers of similar capability to speed up the release, how many days will it take the expanded team to complete the microservice?`,
      options: [`${days2 - 2} days`, `${days2} days`, `${days2 + 2} days`, `${days2 + 5} days`],
      correctAnswer: `${days2} days`,
      explanation: `Total work = ${d1} engineers * ${days1} days = ${d1 * days1} engineer-days. Working with ${d2} engineers, the duration is ${d1 * days1} / ${d2} = ${days2} days.`
    });

    // Template 2: DB Query linear scaling
    const ms1 = [80, 100, 120, 150][Math.floor(Math.random() * 4)];
    const ratio = [3, 4, 5][Math.floor(Math.random() * 3)];
    const ms2 = ms1 * ratio;
    const rows1 = '10,000';
    const rows2 = (10000 * ratio).toLocaleString();
    questionsList.push({
      category: 'Quantitative',
      question: `A database query at ${company} takes ${ms1} ms to execute a linear search O(N) over ${rows1} records for ${themeName} logs. If the records scale to ${rows2}, how long will the same search query take to complete?`,
      options: [`${ms2 - 50} ms`, `${ms2 - 20} ms`, `${ms2} ms`, `${ms2 + 100} ms`],
      correctAnswer: `${ms2} ms`,
      explanation: `Since complexity is linear O(N), execution time scales proportionally. The dataset size is multiplied by ${ratio} (${rows2} / ${rows1}), so the search will take ${ms1} ms * ${ratio} = ${ms2} ms.`
    });

    // Template 3: AWS SLA Downtime
    const slaPercent = [99.9, 99.99, 99.5][Math.floor(Math.random() * 3)];
    const downtime = slaPercent === 99.9 ? '43.2 minutes' : slaPercent === 99.99 ? '4.32 minutes' : '216.0 minutes';
    const slaOptions = slaPercent === 99.9 
      ? ['4.32 minutes', '21.6 minutes', '43.2 minutes', '86.4 minutes'] 
      : slaPercent === 99.99 
      ? ['0.43 minutes', '4.32 minutes', '10.8 minutes', '43.2 minutes'] 
      : ['108.0 minutes', '180.0 minutes', '216.0 minutes', '432.0 minutes'];
    questionsList.push({
      category: 'Quantitative',
      question: `An API gateway for ${company}'s ${themeName} system has a monthly uptime SLA of ${slaPercent}%. Over a standard 30-day billing cycle (43,200 minutes), what is the maximum allowed downtime?`,
      options: slaOptions,
      correctAnswer: downtime,
      explanation: `Allowed downtime percentage = 100% - ${slaPercent}% = ${(100 - slaPercent).toFixed(2)}%. Uptime calculation: 43,200 minutes * ${(100 - slaPercent) / 100} = ${downtime}.`
    });

    // Template 4: Server cluster ratios
    const r1 = [4, 5, 8][Math.floor(Math.random() * 3)];
    const db_count = [3, 4, 5][Math.floor(Math.random() * 3)];
    const req = [1000, 1500, 2000][Math.floor(Math.random() * 3)];
    const total_capacity = r1 * db_count * req;
    questionsList.push({
      category: 'Quantitative',
      question: `In ${company}'s ${themeName} cluster, the ratio of backend instances to database nodes is ${r1}:1. If there are ${db_count} database nodes and each backend instance is provisioned to handle ${req.toLocaleString()} requests/sec, what is the maximum capacity of the entire cluster in requests/sec?`,
      options: [
        `${(total_capacity - 10000).toLocaleString()} req/sec`,
        `${total_capacity.toLocaleString()} req/sec`,
        `${(total_capacity + 10000).toLocaleString()} req/sec`,
        `${(total_capacity * 1.5).toLocaleString()} req/sec`
      ],
      correctAnswer: `${total_capacity.toLocaleString()} req/sec`,
      explanation: `Total backend instances = ${db_count} database nodes * ${r1} = ${db_count * r1} instances. Total cluster throughput capacity = ${db_count * r1} instances * ${req.toLocaleString()} req/sec = ${total_capacity.toLocaleString()} req/sec.`
    });

    // Template 5: Checkout Discount
    const pct1 = [10, 20, 30][Math.floor(Math.random() * 3)];
    const amt = [100, 200, 300][Math.floor(Math.random() * 3)];
    const pct2 = 10;
    const price1 = amt - (amt * pct1) / 100;
    const finalPrice = price1 - (price1 * pct2) / 100;
    questionsList.push({
      category: 'Quantitative',
      question: `For a special ${themeName} launch campaign, ${company} offers a base discount of ${pct1}% on a resource package worth $${amt}. If you apply an additional coupon giving a further ${pct2}% off on the already discounted price, what is the final price?`,
      options: [
        `$${(amt - (amt * (pct1 + pct2)) / 100).toFixed(2)}`,
        `$${finalPrice.toFixed(2)}`,
        `$${(price1).toFixed(2)}`,
        `$${(finalPrice + 15).toFixed(2)}`
      ],
      correctAnswer: `$${finalPrice.toFixed(2)}`,
      explanation: `Original amount = $${amt}. First discount = ${pct1}% of $${amt} = $${(amt * pct1) / 100}, giving a subtotal of $${price1}. Additional discount = ${pct2}% of $${price1} = $${(price1 * pct2) / 100}. Final discounted price = $${price1} - $${(price1 * pct2) / 100} = $${finalPrice.toFixed(2)}.`
    });
  } else if (category === 'Logical') {
    // Template 1: CI/CD Pipeline
    questionsList.push({
      category: 'Logical',
      question: `In a deployment pipeline at ${company} for a ${themeName} microservice:
- 'Unit Tests' and 'Code Lint' run concurrently once 'Code Build' succeeds.
- 'Deploy Staging' requires both 'Unit Tests' and 'Code Lint' to pass.
- 'Integration Tests' run only after 'Deploy Staging' succeeds.
If 'Code Lint' fails, which tasks will NOT execute?`,
      options: [
        'Only Deploy Staging',
        'Only Integration Tests',
        'Deploy Staging and Integration Tests',
        'Unit Tests and Deploy Staging'
      ],
      correctAnswer: 'Deploy Staging and Integration Tests',
      explanation: 'Since Deploy Staging has a strict dependency on both Unit Tests and Code Lint passing, a failure in Code Lint will block Deploy Staging. Consequently, Integration Tests which depend on Deploy Staging will also not execute.'
    });

    // Template 2: IP Progression
    const patternType = Math.floor(Math.random() * 3);
    let sequenceText = '';
    let correctIP = '';
    let optionsIP = [];
    let explanationIP = '';

    if (patternType === 0) {
      sequenceText = '10, 12, 16, 24, 40';
      correctIP = '192.168.1.72';
      optionsIP = ['192.168.1.56', '192.168.1.72', '192.168.1.80', '192.168.1.88'];
      explanationIP = 'The increment between subsequent IP endings doubles at each step: +2, +4, +8, +16. The next increment must be +32, giving 40 + 32 = 72.';
    } else if (patternType === 1) {
      sequenceText = '2, 4, 8, 16, 32';
      correctIP = '192.168.1.64';
      optionsIP = ['192.168.1.48', '192.168.1.56', '192.168.1.60', '192.168.1.64'];
      explanationIP = 'The ending numbers double at each step (2, 4, 8, 16, 32). The next ending is 32 * 2 = 64.';
    } else {
      sequenceText = '5, 11, 23, 47, 95';
      correctIP = '192.168.1.191';
      optionsIP = ['192.168.1.143', '192.168.1.181', '192.168.1.191', '192.168.1.201'];
      explanationIP = 'The progression follows the logic (2x + 1) at each step. The next value is 95 * 2 + 1 = 191.';
    }

    questionsList.push({
      category: 'Logical',
      question: `A routing node at ${company} allocates IP addresses sequentially to nodes handling the ${themeName} workload: 192.168.1.${sequenceText.split(', ').join(', 192.168.1.')}, and ?. Find the next logical IP address in this sequence.`,
      options: optionsIP,
      correctAnswer: correctIP,
      explanation: explanationIP
    });

    // Template 3: Dependency scheduling
    questionsList.push({
      category: 'Logical',
      question: `A DevOps team at ${company} is scheduling tasks for a new ${themeName} system update. Task W must finish before Task X. Task Y must finish before Task Z. Task X must finish before Task Y. Which of the following represents a valid execution sequence?`,
      options: [
        'W -> X -> Y -> Z',
        'X -> W -> Y -> Z',
        'Y -> W -> X -> Z',
        'W -> Y -> X -> Z'
      ],
      correctAnswer: 'W -> X -> Y -> Z',
      explanation: 'Since the constraints specify W -> X, X -> Y, and Y -> Z, the topological order must be W -> X -> Y -> Z.'
    });

    // Template 4: DB Failover
    const replicas = [3, 5, 7][Math.floor(Math.random() * 3)];
    const allowedFail = replicas === 3 ? 1 : replicas === 5 ? 2 : 3;
    const currentFail = allowedFail - 1;
    const moreFail = allowedFail - currentFail;
    questionsList.push({
      category: 'Logical',
      question: `In ${company}'s distributed data store for ${themeName}, up to ${allowedFail} out of ${replicas} database replicas can fail and the database remains writable. If ${allowedFail + 1} replicas fail, it immediately falls back to read-only mode. If ${currentFail} replica is currently offline, how many additional replica failures can the system tolerate before becoming read-only?`,
      options: ['0 replicas', '1 replica', '2 replicas', '3 replicas'],
      correctAnswer: `${moreFail} replica${moreFail > 1 ? 's' : ''}`,
      explanation: `The system can tolerate up to ${allowedFail} total failures. With ${currentFail} already offline, the number of additional failures allowed is ${allowedFail} - ${currentFail} = ${moreFail} replica.`
    });

    // Template 5: Git Branch merges
    questionsList.push({
      category: 'Logical',
      question: `At ${company}, a developer working on a ${themeName} microservice creates branch 'Feature' from branch 'Staging', which was created from 'Main'. A hotfix commit is merged directly into 'Main'. Which process correctly propagates the hotfix to the 'Feature' branch?`,
      options: [
        'Merge Main into Staging, then merge Staging into Feature',
        'Merge Staging directly into Feature',
        'Merge Main directly into Feature',
        'Merge Feature into Main'
      ],
      correctAnswer: 'Merge Main into Staging, then merge Staging into Feature',
      explanation: 'To maintain codebase hierarchy and ensure proper staging tests, modifications in Main should flow through Staging to Feature rather than skipping branches.'
    });
  } else {
    // Verbal templates
    // Template 1: PR feedback
    questionsList.push({
      category: 'Verbal',
      question: `During code reviews at ${company} for the ${themeName} system, an engineer discovers a nested loop pattern with quadratic runtime. Which feedback comment demonstrates constructive professional communication?`,
      options: [
        'This nested loop is extremely inefficient. Rewrite this entire logic.',
        'This block is executing with O(N^2) complexity. We can achieve O(N) by mapping variables beforehand. What do you think about refactoring it?',
        'Avoid nested loops! You should have read our company style guide before submitting.',
        'I am blocking this pull request. Check standard performance algorithms and try again.'
      ],
      correctAnswer: 'This block is executing with O(N^2) complexity. We can achieve O(N) by mapping variables beforehand. What do you think about refactoring it?',
      explanation: 'Constructive review points out the issue objectively, explains the solution, and respects the author by posing it as a team collaboration.'
    });

    // Template 2: Professional email
    questionsList.push({
      category: 'Verbal',
      question: `A student who interviewed with the ${themeName} engineering group at ${company} wants to send a follow-up email after 5 business days of silence. Choose the most professionally framed email body:`,
      options: [
        'Hey there, did you guys make a decision on my interview? I have other options.',
        'Dear HR Team, I hope this email finds you well. I am following up on the status of my technical interview for the Software Engineer position. Thank you for your time.',
        'Hello. I have not received a reply from you regarding my interview. Please write back soon.',
        'Can you update me on my application status? It has been a long time since my interview.'
      ],
      correctAnswer: 'Dear HR Team, I hope this email finds you well. I am following up on the status of my technical interview for the Software Engineer position. Thank you for your time.',
      explanation: 'Professional messaging is polite, keeps a formal tone, asks clearly, and shows respect for the recipient\'s timeline.'
    });

    // Template 3: Vocab - mitigate
    questionsList.push({
      category: 'Verbal',
      question: `Choose the word that best completes the statement: 'The SRE team at ${company} implemented horizontal auto-scaling to ________ potential service disruptions during high-traffic ${themeName} seasons.'`,
      options: ['mitigate', 'aggravate', 'procrastinate', 'verify'],
      correctAnswer: 'mitigate',
      explanation: "'Mitigate' means to make less severe or serious. Scaling servers mitigates (reduces) system failures."
    });

    // Template 4: Subject-Verb Agreement
    questionsList.push({
      category: 'Verbal',
      question: `Identify the sentence that conforms to standard English grammar rules for ${company}'s ${themeName} developer documentation:`,
      options: [
        'Neither the system architect nor the backend engineers was able to identify the memory leak.',
        'Neither the system architect nor the backend engineers were able to identify the memory leak.',
        'Neither the system architect or the backend engineers was able to identify the memory leak.',
        'Neither the system architect nor the backend engineers is able to identify the memory leak.'
      ],
      correctAnswer: 'Neither the system architect nor the backend engineers were able to identify the memory leak.',
      explanation: 'With singular and plural subjects linked by neither/nor, the verb agrees with the closer subject ("engineers" is plural, requiring "were" or "are").'
    });

    // Template 5: Vocab - serialized
    questionsList.push({
      category: 'Verbal',
      question: `Choose the word that best completes the sentence: 'To prevent simultaneous updates and race conditions in the ${themeName} ledger, the technical leads at ${company} mandated that all write actions must be ________.'`,
      options: ['serialized', 'delegated', 'partitioned', 'synchronized'],
      correctAnswer: 'serialized',
      explanation: 'To avoid concurrency issues, operations must run sequentially, meaning they are serialized.'
    });
  }

  // Shuffle and return all 5 questions
  return questionsList.sort(() => 0.5 - Math.random());
};

// Main dynamic questions generator
export const generateAptitudeQuestions = async (category, companyPattern = 'General', theme = 'General') => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.log(`[AI Generator] No GEMINI_API_KEY found, running local fallback generator.`);
    return generateLocalAptitudeQuestions(category, companyPattern, theme);
  }

  const systemInstruction = `You are a professional technical assessment writer and examiner for major IT/Software/Management companies. Your task is to generate exactly 5 multiple choice questions in the "${category}" category. The questions must be tailored to the "${companyPattern}" pattern and "${theme}" real-world theme. The output must be valid JSON matching the schema and nothing else. Do not wrap in markdown code blocks.`;

  const prompt = `Generate exactly 5 multiple choice questions in the "${category}" category.
  The questions should be themed around the company pattern "${companyPattern}" and real-world theme/situation "${theme}".
  Each question must have exactly 4 options, a correct answer (matching one of the options exactly), and a detailed explanation explaining why the answer is correct.

  Format: A JSON array of 5 objects with exactly these keys:
  [
    {
      "category": "${category}",
      "question": "A detailed question text reflecting the real-world situation and pattern",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctAnswer": "Option A text",
      "explanation": "Detailed explanation of the solution"
    }
  ]`;

  try {
    const rawResult = await callGemini(prompt, systemInstruction, true);
    // Sanitize in case it has markdown format
    let cleanJson = rawResult.trim();
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```json/i, '').replace(/```$/i, '').trim();
    }
    const questions = JSON.parse(cleanJson);
    if (Array.isArray(questions) && questions.length > 0) {
      return questions;
    }
    throw new Error("Invalid output format from Gemini");
  } catch (error) {
    console.error('Failed to generate aptitude questions from Gemini, falling back to local:', error);
    return generateLocalAptitudeQuestions(category, companyPattern, theme);
  }
};

