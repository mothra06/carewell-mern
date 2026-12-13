import { Router } from 'express';
import {
  getFreeSlots,
  createAppointment,
  listAppointments,
  updateStatus,
  deleteAppointment,
} from '../controllers/appointmentController.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/slots', getFreeSlots);                               // free slots for doctor + date
router.post('/', allow('patient'), createAppointment);            // CREATE
router.get('/', listAppointments);                                // READ (scoped by role)
router.patch('/:id/status', updateStatus);                        // UPDATE
router.delete('/:id', allow('admin'), deleteAppointment);         // DELETE

export default router;
