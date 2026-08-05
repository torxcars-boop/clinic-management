import express from 'express';
import prisma from '../config/prisma.js';
import bcrypt from 'bcrypt';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// حماية كل المسارات القادمة عبر التحقق من التوكن
router.use(verifyToken);

// --- المرضى Patients ---
router.get('/patients', async (req, res) => {
  const patients = await prisma.patient.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ patients });
});

router.post('/patients', async (req, res) => {
  try {
    const { name, phone, medicalHistory } = req.body;
    const patient = await prisma.patient.create({
      data: { name, phone, medicalHistory }
    });
    res.json({ patient });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- الأطباء Doctors (الإنشاء مخصص للأدمن فقط) ---
router.get('/doctors', async (req, res) => {
  const doctors = await prisma.doctor.findMany({ include: { user: true } });
  res.json({ doctors });
});

router.post('/doctors', requireAdmin, async (req, res) => {
  try {
    const { name, email, password, specialty, phone } = req.body;
    const hashedPassword = await bcrypt.hash(password || '123456', 10);
    
    const doctor = await prisma.doctor.create({
      data: {
        specialty,
        phone,
        user: {
          create: { name, email, password: hashedPassword, role: 'DOCTOR' }
        }
      },
      include: { user: true }
    });
    res.json({ doctor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- المواعيد Appointments ---
router.get('/appointments', async (req, res) => {
  const appointments = await prisma.appointment.findMany({
    include: { patient: true, doctor: { include: { user: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ appointments });
});

router.post('/appointments', async (req, res) => {
  try {
    const { patientId, doctorId, date, notes } = req.body;
    const appointment = await prisma.appointment.create({
      data: { patientId, doctorId, date: new Date(date), notes }
    });
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- الفواتير Invoices ---
router.get('/invoices', async (req, res) => {
  const invoices = await prisma.invoice.findMany({
    include: { patient: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ invoices });
});

router.post('/invoices', async (req, res) => {
  try {
    const { patientId, amount, status } = req.body;
    const invoice = await prisma.invoice.create({
      data: { patientId, amount: parseFloat(amount), status: status || 'UNPAID' }
    });
    res.json({ invoice });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
