import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, '..', '..', 'data.json');

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

// Pre-seeded Aptitude Questions
const defaultAptitudeQuestions = [
  {
    id: 'q1',
    category: 'Quantitative',
    question: 'A train 120 m long passes a telegraph post in 6 seconds. Find the speed of the train in km/h.',
    options: ['50 km/h', '60 km/h', '72 km/h', '80 km/h'],
    correctAnswer: '72 km/h',
    explanation: 'Speed = Distance / Time = 120m / 6s = 20 m/s. To convert m/s to km/h, multiply by 18/5: 20 * (18 / 5) = 72 km/h.'
  },
  {
    id: 'q2',
    category: 'Quantitative',
    question: 'A sum of money at simple interest amounts to $815 in 3 years and to $854 in 4 years. What is the sum?',
    options: ['Simple interest for 1 year = $39. Principal = $698', 'Simple interest for 1 year = $40. Principal = $700', 'Simple interest for 1 year = $39. Principal = $650', 'Simple interest for 1 year = $45. Principal = $680'],
    correctAnswer: 'Simple interest for 1 year = $39. Principal = $698',
    explanation: 'S.I. for 1 year = $854 - $815 = $39. S.I. for 3 years = $39 * 3 = $117. Principal (Sum) = Amount - S.I. = $815 - $117 = $698.'
  },
  {
    id: 'q3',
    category: 'Logical',
    question: 'Find the missing number in the sequence: 3, 5, 9, 17, 33, ?',
    options: ['50', '65', '48', '64'],
    correctAnswer: '65',
    explanation: 'The pattern is: the difference between consecutive terms doubles. 5 - 3 = 2; 9 - 5 = 4; 17 - 9 = 8; 33 - 17 = 16. The next difference should be 32. So, 33 + 32 = 65.'
  },
  {
    id: 'q4',
    category: 'Logical',
    question: 'If code for "COMPUTER" is "RFUVQNPC", what is the code for "MEDICINE"?',
    options: ['EOJDJEFM', 'EOJDEJFM', 'MFEJDJOE', 'DJFMEOJD'],
    correctAnswer: 'EOJDEJFM',
    explanation: 'The first and last letters are swapped and written in reverse order (or modified), and the inner letters are incremented by 1. For MEDICINE, swap M and E (ends become E...M), and shift middle letters: E->F, D->E, I->J, C->D, I->J, N->O, then reverse. Correct coded form is EOJDEJFM.'
  },
  {
    id: 'q5',
    category: 'Verbal',
    question: 'Choose the word that is most nearly opposite in meaning to: ABSURD',
    options: ['Rational', 'Foolish', 'Ridiculous', 'Crazy'],
    correctAnswer: 'Rational',
    explanation: 'Absurd means wild, illogical, or ridiculous. Its opposite is rational, logical, or sensible.'
  },
  {
    id: 'q6',
    category: 'Verbal',
    question: 'Identify the grammatically correct sentence:',
    options: [
      'Each of the students have completed their assignment.',
      'Each of the students has completed his or her assignment.',
      'Each of the students has completed their assignment.',
      'Each of the student has completed their assignment.'
    ],
    correctAnswer: 'Each of the students has completed his or her assignment.',
    explanation: '"Each" is a singular pronoun and requires a singular verb ("has") and singular possessive pronouns ("his or her").'
  }
];

// Pre-seeded Roadmaps
const defaultRoadmaps = {
  Google: {
    rating: 4.8,
    difficulty: 'Hard',
    review: 'Google is highly technical and focus-driven. The interviewers evaluate structural thinking, complexity boundaries, and scalability deeply. Compensation and work culture remain top tier.',
    rounds: [
      { name: 'Online Assessment (OA)', duration: '90 Mins', topics: 'Data Structures, Algorithms (Graphs, DP, Trees)' },
      { name: 'Technical Interview 1', duration: '45 Mins', topics: 'Coding round focusing on complex data structures' },
      { name: 'Technical Interview 2', duration: '45 Mins', topics: 'Coding round with optimization & scalability questions' },
      { name: 'Googleyness (HR/Behavioral)', duration: '45 Mins', topics: 'Cultural fit, conflict resolution, leadership principles' }
    ],
    tips: 'Focus heavily on Big-O analysis, Graph traversals (DFS/BFS), and Dynamic Programming. Practice explaining your thoughts out loud.'
  },
  Amazon: {
    rating: 4.3,
    difficulty: 'Hard',
    review: 'Amazon places equal weight on algorithmic coding and Leadership Principles. Expect to demonstrate ownership and customer obsession in all answers.',
    rounds: [
      { name: 'Online Assessment', duration: '120 Mins', topics: 'Debugging, Coding (2 questions), Work Style Assessment' },
      { name: 'Technical Round 1 (DSA)', duration: '60 Mins', topics: 'Data structures (Trees, Heaps, Hashing), Amazon Leadership Principles' },
      { name: 'Technical Round 2 (System Design/DSA)', duration: '60 Mins', topics: 'Low-level design / System design, coding, Leadership Principles' },
      { name: 'Bar Raiser (Mixed)', duration: '60 Mins', topics: 'Deep dive into leadership qualities, architectural decisions' }
    ],
    tips: 'Memorize and practice the 16 Amazon Leadership Principles. Every single question will be evaluated against them.'
  },
  Microsoft: {
    rating: 4.6,
    difficulty: 'Hard',
    review: 'Microsoft focuses on coding correctness, optimization, and collaboration. It offers a solid work-life balance and supportive engineering culture.',
    rounds: [
      { name: 'Online Assessment', duration: '90 Mins', topics: '2-3 coding tasks focusing on basic logic and array/string manipulation' },
      { name: 'Technical Interview 1', duration: '45 Mins', topics: 'Data Structures and Algorithms (linked lists, trees, recursion)' },
      { name: 'Technical Interview 2', duration: '45 Mins', topics: 'System design basics and multi-threaded scaling concepts' },
      { name: 'Asappropriate (AA) Final Round', duration: '45 Mins', topics: 'Executive interaction, cultural fitment, project deep dives' }
    ],
    tips: 'Brush up on basic data structures (linked lists, trees) and be prepared to write clean, modular, bug-free code.'
  },
  Meta: {
    rating: 4.7,
    difficulty: 'Hard',
    review: 'Meta expects fast coding and optimal answers. Autonomy, impact, and scaling are highly prioritized.',
    rounds: [
      { name: 'Screening Round', duration: '45 Mins', topics: '2 medium-level LeetCode coding questions' },
      { name: 'Coding Loop 1', duration: '45 Mins', topics: 'Fast-paced coding checking space-time trade-offs' },
      { name: 'Coding Loop 2', duration: '45 Mins', topics: 'Complex algorithm implementation (Graphs/DP)' },
      { name: 'System Design / Behavioral', duration: '45 Mins', topics: 'Large-scale product architecture and collaborative values' }
    ],
    tips: 'Speed is key. Aim to solve 2 medium coding questions in 40 minutes, talking through your code as you write it.'
  },
  Netflix: {
    rating: 4.6,
    difficulty: 'Hard',
    review: 'Netflix evaluates alignment with its Freedom and Responsibility memo. Technical bar is very high, but cash packages are outstanding.',
    rounds: [
      { name: 'Technical Screening', duration: '60 Mins', topics: 'Live programming, systems scripting, and general architecture' },
      { name: 'Onsite Coding Round', duration: '60 Mins', topics: 'Advanced algorithm design and data mapping' },
      { name: 'System Design Round', duration: '60 Mins', topics: 'End-to-end service scalability, load balancing, caching' },
      { name: 'Culture & Director Round', duration: '60 Mins', topics: 'Behavioral alignment with Netflix culture memo' }
    ],
    tips: 'Study the Netflix Culture Memo. They will reject highly qualified candidates if they do not fit the cultural values.'
  },
  Apple: {
    rating: 4.7,
    difficulty: 'Hard',
    review: 'Apple recruitment is team-specific. They value hardware-software integration, precision, and passion for elegant user experiences.',
    rounds: [
      { name: 'Technical Screen', duration: '45 Mins', topics: 'Fundamental language questions (C++/Java/Swift) and simple DSA' },
      { name: 'Team Onsite 1 (Coding)', duration: '60 Mins', topics: 'Low-level software optimizations, pointers, recursion' },
      { name: 'Team Onsite 2 (System)', duration: '60 Mins', topics: 'Under-the-hood OS topics, concurrency, memory management' },
      { name: 'Managerial Round', duration: '45 Mins', topics: 'Project history, cross-team collaboration, design aesthetics' }
    ],
    tips: 'Be prepared for low-level concepts (memory allocation, threading, caching). Apple values engineers who understand how things work under the hood.'
  },
  TCS: {
    rating: 3.7,
    difficulty: 'Medium',
    review: 'TCS is a massive IT services provider. TCS NQT is the primary entry route, checking quantitative math, logic, verbal, and basic coding.',
    rounds: [
      { name: 'NQT Aptitude Round', duration: '120 Mins', topics: 'Numerical Ability, Verbal Ability, Reasoning Ability, Coding' },
      { name: 'Technical Interview', duration: '30 Mins', topics: 'Core Java/C++, DBMS/SQL, OOPs concepts, Final Year Project' },
      { name: 'HR & Managerial Round', duration: '20 Mins', topics: 'Strengths/Weaknesses, relocation, service agreements' }
    ],
    tips: 'Ensure your basics in programming (C++, Java, or Python) and DBMS are solid. Be ready to explain your college project in detail.'
  },
  Infosys: {
    rating: 3.6,
    difficulty: 'Medium',
    review: 'Infosys assessments focus on fundamentals, OOPs, SQL, and logical problem solving. Excellent training program for freshers.',
    rounds: [
      { name: 'Infytq / HackWithInfy Exam', duration: '180 Mins', topics: 'Advanced coding problems, SQL MCQ, Java/Python MCQ' },
      { name: 'Technical Interview', duration: '30-40 Mins', topics: 'Data structures basics, OOPs, project explanation, basic coding' },
      { name: 'HR Round', duration: '15 Mins', topics: 'Intro, hobbies, night shifts suitability, location preferences' }
    ],
    tips: 'Strong understanding of Object-Oriented Programming (OOP) principles and basic database SQL queries is highly recommended.'
  },
  Wipro: {
    rating: 3.5,
    difficulty: 'Medium',
    review: 'Wipro Elite NTH is widely accessible. The selection evaluates quantitative speed, english grammar, and basic script coding.',
    rounds: [
      { name: 'Wipro Elite Online Test', duration: '120 Mins', topics: 'Aptitude (Logical & Quantitative), Written English test, Basic Coding' },
      { name: 'Technical Interview', duration: '25 Mins', topics: 'Core subjects (networking, OS), basic code debugging' },
      { name: 'HR Round', duration: '15 Mins', topics: 'Relocation, work shifts, background checks, career objectives' }
    ],
    tips: 'Focus on writing clear, grammatically correct responses in the essay section. Use standard algorithms for the coding round.'
  },
  Cognizant: {
    rating: 3.6,
    difficulty: 'Medium',
    review: 'Cognizant GenC assessments are game-based or standard logic. GenC Next targets advanced developers with coding challenges.',
    rounds: [
      { name: 'Aptitude & Debugging Test', duration: '90 Mins', topics: 'Quantitative problems, logical puzzles, code debugging MCQs' },
      { name: 'Technical Discussion', duration: '30 Mins', topics: 'Project architectures, database keys, OOPs fundamentals' },
      { name: 'HR Interview', duration: '15 Mins', topics: 'Communication check, shifts availability, location preferences' }
    ],
    tips: 'Be sound with basic database keys (Primary/Foreign) and normalizations. Explain your project flow clearly.'
  },
  Accenture: {
    rating: 3.9,
    difficulty: 'Medium',
    review: 'Accenture has a modern assessment format focusing on cognitive capability and general coding. Well structured career pathways.',
    rounds: [
      { name: 'Cognitive & Technical Assessment', duration: '90 Mins', topics: 'English ability, Critical Thinking, MS Office basics, pseudocode' },
      { name: 'Coding Assessment', duration: '45 Mins', topics: '2 programming problems (arrays, string manipulations, math)' },
      { name: 'Communication Assessment', duration: '30 Mins', topics: 'Reading, listening, and speaking modules' },
      { name: 'HR / Learning Round', duration: '20 Mins', topics: 'Situational judgment, teamwork challenges, learning goals' }
    ],
    tips: 'Speed through the pseudocode section as it has high weightage. The communication round requires clear pronunciation.'
  },
  Capgemini: {
    rating: 3.7,
    difficulty: 'Medium',
    review: 'Capgemini evaluates game-based puzzles, pseudocode structure, and behavioral logic. Training is collaborative and structured.',
    rounds: [
      { name: 'Pseudocode & Logic Test', duration: '75 Mins', topics: 'Pseudocode logic execution, data structure operations' },
      { name: 'Game-based Aptitude', duration: '30 Mins', topics: 'Grid challenge, motion challenge, deductive puzzles' },
      { name: 'Technical Round', duration: '25 Mins', topics: 'Java/Python fundamentals, final year project, basic algorithms' },
      { name: 'HR Round', duration: '15 Mins', topics: 'Behavioral questions, shifting flexibility, documentation verification' }
    ],
    tips: 'Practice game-based aptitude tests online. They test cognitive processing speed, and can be tricky if not attempted before.'
  },
  HCLTech: {
    rating: 3.6,
    difficulty: 'Medium',
    review: 'HCLTech focuses on infrastructure services and software roles. Runtimes are stable and work life balance is generally good.',
    rounds: [
      { name: 'Aptitude & Tech MCQ Test', duration: '90 Mins', topics: 'Quantitative math, logical reasoning, core computer science MCQs' },
      { name: 'Technical Round', duration: '30 Mins', topics: 'Programming logic, operating systems basics, database queries' },
      { name: 'HR Round', duration: '15 Mins', topics: 'Career aspiration, relocation, shift work agreement' }
    ],
    tips: 'Understand SQL concepts like Joins, Group By, and basic database operations. Focus on fundamental programming syntax.'
  },
  TechMahindra: {
    rating: 3.5,
    difficulty: 'Medium',
    review: 'Tech Mahindra assesses general logical skills, english proficiency, and basic programming. Major telecom partner projects.',
    rounds: [
      { name: 'Online Assessment', duration: '90 Mins', topics: 'English language, quantitative logic, basic technical concepts' },
      { name: 'Technical Panel Interview', duration: '30 Mins', topics: 'Data structures, OOPs, project design, basics of cloud/web' },
      { name: 'HR Discussion', duration: '15 Mins', topics: 'Service bond clauses, location allocation, behavioral check' }
    ],
    tips: 'English verbal ability plays a major role in the first round. Keep your communication clear and structured during interviews.'
  }
};

// Initialize DB file
const initializeFile = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [],
      aptitudeTests: [],
      mockInterviews: [],
      resumeAnalyses: [],
      questions: defaultAptitudeQuestions,
      roadmaps: defaultRoadmaps
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
};

initializeFile();

// Core DB operations
export const readData = () => {
  try {
    initializeFile();
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const data = JSON.parse(raw);
    
    // Auto-update/sync roadmaps if they change or new ones are added
    let updated = false;
    if (!data.roadmaps || Object.keys(data.roadmaps).length !== Object.keys(defaultRoadmaps).length) {
      data.roadmaps = defaultRoadmaps;
      updated = true;
    } else {
      // Check if reviews/ratings are present, if not, update
      const firstCompany = Object.keys(defaultRoadmaps)[0];
      if (!data.roadmaps[firstCompany] || !data.roadmaps[firstCompany].review) {
        data.roadmaps = defaultRoadmaps;
        updated = true;
      }
    }
    if (updated) {
      writeData(data);
    }
    return data;
  } catch (error) {
    console.error('Error reading local DB:', error);
    return { users: [], aptitudeTests: [], mockInterviews: [], resumeAnalyses: [], questions: defaultAptitudeQuestions, roadmaps: defaultRoadmaps };
  }
};

export const writeData = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing local DB:', error);
    return false;
  }
};

export const localDB = {
  find: (collection, query = {}) => {
    const data = readData();
    const items = data[collection] || [];
    return items.filter(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  findOne: (collection, query = {}) => {
    const data = readData();
    const items = data[collection] || [];
    return items.find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    }) || null;
  },

  insert: (collection, doc) => {
    const data = readData();
    if (!data[collection]) data[collection] = [];
    const newDoc = { id: generateId(), ...doc, createdAt: new Date().toISOString() };
    data[collection].push(newDoc);
    writeData(data);
    return newDoc;
  },

  update: (collection, query, updateObj) => {
    const data = readData();
    if (!data[collection]) return null;
    let updatedDoc = null;
    data[collection] = data[collection].map(item => {
      let matches = true;
      for (let key in query) {
        if (item[key] !== query[key]) {
          matches = false;
          break;
        }
      }
      if (matches) {
        updatedDoc = { ...item, ...updateObj, updatedAt: new Date().toISOString() };
        return updatedDoc;
      }
      return item;
    });
    writeData(data);
    return updatedDoc;
  },

  delete: (collection, query) => {
    const data = readData();
    if (!data[collection]) return false;
    const initialLength = data[collection].length;
    data[collection] = data[collection].filter(item => {
      let matches = true;
      for (let key in query) {
        if (item[key] !== query[key]) {
          matches = false;
          break;
        }
      }
      return !matches;
    });
    writeData(data);
    return data[collection].length < initialLength;
  }
};
