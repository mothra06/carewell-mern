import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD
    slot: { type: String, required: true, match: /^\d{2}:\d{2}$/ }, // HH:mm
    reason: { type: String, trim: true, maxlength: 300 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'],
      default: 'pending',
    },
    notes: { type: String, trim: true, maxlength: 2000 }, // doctor's visit notes
    active: { type: Boolean, default: true }, // false once cancelled -> frees the slot
  },
  { timestamps: true }
);

// One active booking per doctor + date + slot.
// The database itself rejects double-booking, even for simultaneous requests.
appointmentSchema.index(
  { doctor: 1, date: 1, slot: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);

export default mongoose.model('Appointment', appointmentSchema);
