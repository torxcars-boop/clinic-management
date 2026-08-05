import express from 'express';
import prisma from '../config/prisma.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const patients = await prisma.patient.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ patients });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, phone, birthDate, gender, medicalHistory } = req.body;
    const patient = await prisma.patient.create({
      data: {
        name,
        phone,
        gender: gender || 'MALE',
        birthDate: birthDate ? new Date(birthDate) : null,
        medicalHistory
      }
    });
    res.status(201).json({ patient });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await prisma.patient.delete({ where: { id: req.params.id } });
    res.json({ message: 'تم حذف المريض بنجاح' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
