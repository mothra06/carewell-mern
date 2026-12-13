import { Router } from 'express';
import { listDoctors, listUsers, createStaff, deleteUser } from '../controllers/userController.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();

router.use(protect); // every route below needs a logged-in user

router.get('/doctors', listDoctors);
router.get('/', allow('admin'), listUsers);
router.post('/staff', allow('admin'), createStaff);
router.delete('/:id', allow('admin'), deleteUser);

export default router;
