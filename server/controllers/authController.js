import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler, httpError } from '../middleware/error.js';

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone,
  specialization: u.specialization,
});

// POST /api/auth/register  -> public sign-up always creates a PATIENT
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required', 'VALIDATION');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters', 'VALIDATION');

  const user = await User.create({ name, email, password, phone, role: 'patient' });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required', 'VALIDATION');

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw httpError(401, 'Wrong email or password', 'BAD_LOGIN');
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// GET /api/auth/me
export const me = (req, res) => res.json({ user: publicUser(req.user) });
