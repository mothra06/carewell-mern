import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { asyncHandler, httpError } from '../middleware/error.js';

// GET /api/users/doctors  (any logged-in user) - READ
export const listDoctors = asyncHandler(async (req, res) => {
  const doctors = await User.find({ role: 'doctor' })
    .select('name specialization consultationFee slotMinutes')
    .sort({ name: 1 });
  res.json(doctors);
});

// GET /api/users  (admin) - READ all users
export const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ role: 1, name: 1 });
  res.json(users);
});

// POST /api/users/staff  (admin) - CREATE a doctor or admin account
export const createStaff = asyncHandler(async (req, res) => {
  const { name, email, password, role, specialization, consultationFee, phone } = req.body;
  if (!['doctor', 'admin'].includes(role)) throw httpError(400, 'Role must be doctor or admin', 'VALIDATION');
  const user = await User.create({ name, email, password, role, specialization, consultationFee, phone });
  const { password: _hidden, ...safe } = user.toObject(); // never send the hash back
  res.status(201).json(safe);
});

// DELETE /api/users/:id  (admin) - DELETE
export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw httpError(400, 'You cannot delete your own account', 'SELF_DELETE');

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw httpError(404, 'User not found', 'NOT_FOUND');

  // Remove that user's appointments too, so no orphaned records remain
  const { deletedCount } = await Appointment.deleteMany({ $or: [{ patient: user._id }, { doctor: user._id }] });
  res.json({ message: `Deleted ${user.name}`, appointmentsRemoved: deletedCount });
});
