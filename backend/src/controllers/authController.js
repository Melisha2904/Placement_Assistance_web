import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/Schemas.js';
import { isLocalDBEnabled } from '../config/db.js';
import { localDB } from '../services/localDb.js';

const JWT_SECRET = process.env.JWT_SECRET || 'placement_assistant_secret_key_123';

// Register User
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please provide all fields' });
  }

  try {
    const isLocal = isLocalDBEnabled();
    let existingUser = null;

    if (isLocal) {
      existingUser = localDB.findOne('users', { email });
    } else {
      existingUser = await User.findOne({ email });
    }

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let newUser = null;
    if (isLocal) {
      newUser = localDB.insert('users', {
        name,
        email,
        password: hashedPassword
      });
    } else {
      newUser = new User({
        name,
        email,
        password: hashedPassword
      });
      await newUser.save();
    }

    const token = jwt.sign(
      { id: isLocal ? newUser.id : newUser._id.toString() },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: isLocal ? newUser.id : newUser._id.toString(),
        name: newUser.name,
        email: newUser.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Login User
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please fill in all fields' });
  }

  try {
    const isLocal = isLocalDBEnabled();
    let user = null;

    if (isLocal) {
      user = localDB.findOne('users', { email });
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: isLocal ? user.id : user._id.toString() },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      token,
      user: {
        id: isLocal ? user.id : user._id.toString(),
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Get current user details
export const getMe = async (req, res) => {
  try {
    const isLocal = isLocalDBEnabled();
    let user = null;

    if (isLocal) {
      user = localDB.findOne('users', { id: req.user.id });
    } else {
      user = await User.findById(req.user.id).select('-password');
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      id: isLocal ? user.id : user._id.toString(),
      name: user.name,
      email: user.email
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
