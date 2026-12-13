import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verifies the JWT sent as "Authorization: Bearer <token>" and attaches req.user
export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not logged in', code: 'NO_TOKEN' });

  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id);
    if (!req.user) return res.status(401).json({ message: 'User no longer exists', code: 'NO_USER' });
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired, please log in again', code: 'BAD_TOKEN' });
  }
}

// Role check: allow('admin'), allow('doctor', 'admin') ...
export const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: 'You do not have permission for this', code: 'FORBIDDEN' });
