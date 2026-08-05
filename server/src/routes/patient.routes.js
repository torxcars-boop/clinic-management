import express from 'express';
import {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} from '../controllers/patient.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

// جميع عمليات المرضى تتطلب تسجيل الدخول
router.use(authenticate);

router.post('/', createPatient);
router.get('/', getPatients);
router.get('/:id', getPatientById);
router.put('/:id', updatePatient);

// الحذف مقتصر على الـ ADMIN فقط
router.delete('/:id', authorize('ADMIN'), deletePatient);

export default router;
