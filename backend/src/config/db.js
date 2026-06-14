import mongoose from 'mongoose';

let useLocalDB = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.5.1:27017/placement_assistant';
  
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000 // Timeout fast so we can fallback
    });
    console.log('✨ MongoDB Connected successfully!');
    useLocalDB = false;
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed. Falling back to local file storage.');
    console.warn(`Error detail: ${error.message}`);
    useLocalDB = true;
  }
};

export const isLocalDBEnabled = () => {
  return useLocalDB;
};
