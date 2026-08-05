import express from 'express';
import prisma from '../config/prisma.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      include: { patient: true, doctor: { include: { user: true } } }
    });
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
