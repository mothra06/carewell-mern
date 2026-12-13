// Creates demo accounts. Run once:  npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Appointment from './models/Appointment.js';

const users = [
  { name: 'Admin', email: 'admin@carewell.com', password: 'admin123', role: 'admin' },
  { name: 'Dr. Ananya Rao', email: 'ananya@carewell.com', password: 'doctor123', role: 'doctor', specialization: 'General Physician', consultationFee: 400, slotMinutes: 30 },
  { name: 'Dr. Vikram Shetty', email: 'vikram@carewell.com', password: 'doctor123', role: 'doctor', specialization: 'Dermatologist', consultationFee: 600, slotMinutes: 20 },
  { name: 'Dr. Temp Staff', email: 'temp@carewell.com', password: 'doctor123', role: 'doctor', specialization: 'ENT', consultationFee: 500, slotMinutes: 30 },
  { name: 'Rahul Kumar', email: 'rahul@carewell.com', password: 'patient123', role: 'patient', phone: '9876543210' },
  { name: 'Priya Nair', email: 'priya@carewell.com', password: 'patient123', role: 'patient', phone: '9876500000' },
];

await mongoose.connect(process.env.MONGO_URI);
await Appointment.deleteMany({});
await User.deleteMany({});
for (const u of users) await User.create(u); // create() runs the password-hash hook
await Appointment.syncIndexes();
console.log(`Seeded ${users.length} users:`);
users.forEach((u) => console.log(`  ${u.role.padEnd(8)} ${u.email.padEnd(22)} ${u.password}`));
await mongoose.disconnect();
