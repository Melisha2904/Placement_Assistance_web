# AI Placement Assistant & Interview Prep Dashboard ⭐

A modern, high-end web application that helps college students prepare for technical and HR placement processes.

## Features
- **Aptitude Test Generator**: Generates 5-minute timed quizzes across Quantitative, Logical, and Verbal topics. Details exact score results with structured explanations for every answer.
- **AI Mock Interview Simulator**: Interactive chat interface with interviewer avatar states ("Speaking", "Listening", "Thinking"). Features a simulated Speech-to-Text transcriber to type out voice recordings, and serves thorough technical evaluations (Technical Correctness, Communication Flow, Grammar accuracy, Strengths, and Weakness feedback lists).
- **ATS Resume Analyzer**: Drag-and-drop text file uploader or copy-paste text console that parses your resume against a target position. Scores matching and missing keyword densities, structural omissions, and generates direct bullet improvement suggestions.
- **Company Preparation Roadmaps**: Visual timeline timelines mapping assessment patterns, durations, and syllabus items for recruiters like Google, Amazon, TCS, and Infosys.
- **Performance Analytics Dashboard**: Displays statistical aggregations of your tests, interviews, and resume uploads alongside a visual history trend bar graph and personalized recommendations.

---

## Tech Stack
- **Frontend**: React (Vite) + Custom Vanilla CSS + Lucide Icons
- **Backend**: Node.js + Express + Multer (for resume uploads) + JWT Auth + bcryptjs
- **Database**: MongoDB (via Mongoose) with an **automatic fallback** to local JSON-based storage (`data.json`) if MongoDB is unavailable.
- **AI Engine**: Google Gemini 1.5 Flash API connector with an **automatic fallback** to an NLP rule-based simulator if no API key is provided.

---

## Installation & Startup

### Step 1: Clone or Open Workspace
Make sure you are in the project root folder.

### Step 2: Configure Environment Variables (Optional)
If you want to use live AI instead of the local NLP simulators, open the `backend/.env` file and insert your API key:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/placement_assistant
JWT_SECRET=placement_assistant_secret_key_123
GEMINI_API_KEY=your_gemini_api_key_here
```

### Step 3: Run the Backend Server
Open a terminal in the `backend` folder and run:
```bash
npm start
```
The console will notify you if MongoDB connected successfully or if it is running in local-sync mode.

### Step 4: Run the Frontend Dev Server
Open a separate terminal in the `frontend` folder and run:
```bash
npm run dev
```
Vite will serve the app (usually at `http://localhost:5173`). Open it in your web browser.

---

## Usage Guide
1. **Register or Login**: Create a mock student account. The credentials are encrypted and stored locally.
2. **Dashboard**: View your performance history.
3. **Practice**: Take tests or simulate mock conversations.
4. **Scans**: Upload resumes in plain text (`.txt`) format or copy-paste text to run ATS keyword checks.
