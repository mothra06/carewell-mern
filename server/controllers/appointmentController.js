import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { asyncHandler, httpError } from '../middleware/error.js';

// Clinic hours (Phase 0: fixed for every doctor; Phase 1 moves this to per-doctor schedules)
const SESSIONS = [
  { start: '10:00', end: '13:00' },
  { start: '14:00', end: '17:00' },
];

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function buildSlots(slotMinutes) {
  const slots = [];
  for (const s of SESSIONS) {
    for (let t = toMin(s.start); t + slotMinutes <= toMin(s.end); t += slotMinutes) slots.push(toHHMM(t));
  }
  return slots;
}

// GET /api/appointments/slots?doctor=<id>&date=YYYY-MM-DD
export const getFreeSlots = asyncHandler(async (req, res) => {
  const { doctor, date } = req.query;
  if (!doctor || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw httpError(400, 'doctor and date are required', 'VALIDATION');

  const doc = await User.findOne({ _id: doctor, role: 'doctor' });
  if (!doc) throw httpError(404, 'Doctor not found', 'NOT_FOUND');
  if (date < todayStr()) return res.json([]);

  const taken = await Appointment.find({ doctor, date, active: true }).distinct('slot');
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const free = buildSlots(doc.slotMinutes || 30).filter(
    (s) => !taken.includes(s) && !(date === todayStr() && toMin(s) <= nowMin)
  );
  res.json(free);
});

// POST /api/appointments  (patient) - CREATE
export const createAppointment = asyncHandler(async (req, res) => {
  const { doctor, date, slot, reason } = req.body;
  if (!doctor || !date || !slot) throw httpError(400, 'Doctor, date and slot are required', 'VALIDATION');

  const doc = await User.findOne({ _id: doctor, role: 'doctor' });
  if (!doc) throw httpError(404, 'Doctor not found', 'NOT_FOUND');
  if (!buildSlots(doc.slotMinutes || 30).includes(slot)) throw httpError(400, 'Not a valid slot', 'BAD_SLOT');
  if (date < todayStr()) throw httpError(400, 'Cannot book a past date', 'PAST_DATE');

  // If two patients race for the same slot, the unique index throws 11000 -> 409 "just taken"
  const appt = await Appointment.create({ patient: req.user._id, doctor, date, slot, reason });
  await appt.populate([
    { path: 'doctor', select: 'name specialization' },
    { path: 'patient', select: 'name email' },
  ]);
  res.status(201).json(appt);
});

// GET /api/appointments  - READ (what you see depends on your role)
export const listAppointments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'patient') filter.patient = req.user._id;
  if (req.user.role === 'doctor') filter.doctor = req.user._id;
  if (req.query.status) filter.status = req.query.status;

  const appts = await Appointment.find(filter)
    .populate('doctor', 'name specialization')
    .populate('patient', 'name email phone')
    .sort({ date: -1, slot: 1 });
  res.json(appts);
});

// Which status changes each role may make
const ALLOWED = {
  patient: ['cancelled'],
  doctor: ['confirmed', 'completed', 'no_show', 'cancelled'],
  admin: ['pending', 'confirmed', 'completed', 'no_show', 'cancelled'],
};

// PATCH /api/appointments/:id/status  - UPDATE
export const updateStatus = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;
  const appt = await Appointment.findById(req.params.id);
  if (!appt) throw httpError(404, 'Appointment not found', 'NOT_FOUND');

  const { role, _id } = req.user;
  if (role === 'patient' && !appt.patient.equals(_id)) throw httpError(403, 'Not your appointment', 'FORBIDDEN');
  if (role === 'doctor' && !appt.doctor.equals(_id)) throw httpError(403, 'Not your patient', 'FORBIDDEN');
  if (!ALLOWED[role].includes(status)) throw httpError(403, `A ${role} cannot set status "${status}"`, 'FORBIDDEN');
  if (['cancelled', 'completed'].includes(appt.status) && role !== 'admin') {
    throw httpError(400, `Appointment is already ${appt.status}`, 'LOCKED');
  }

  appt.status = status;
  appt.active = status !== 'cancelled'; // cancelling frees the slot
  if (notes !== undefined && role !== 'patient') appt.notes = notes;
  await appt.save();

  await appt.populate([
    { path: 'doctor', select: 'name specialization' },
    { path: 'patient', select: 'name email phone' },
  ]);
  res.json(appt);
});

// DELETE /api/appointments/:id  (admin) - DELETE
export const deleteAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByIdAndDelete(req.params.id);
  if (!appt) throw httpError(404, 'Appointment not found', 'NOT_FOUND');
  res.json({ message: 'Appointment deleted', id: appt._id });
});
