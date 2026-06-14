import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api.js';
import { connectDB } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Vite port (usually 5173, but we allow all origins for easy local setup)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to DB (with automatic local file fallback)
connectDB();

// API Routes
app.use('/api', apiRouter);

// Base route
app.get('/', (req, res) => {
  res.send('🚀 Placement Assistance AI API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong on the server!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`🚀 Server running on: http://localhost:${PORT}`);
  console.log(`✨ Press Ctrl+C to stop.`);
  console.log(`===================================================`);
});

export default app;
