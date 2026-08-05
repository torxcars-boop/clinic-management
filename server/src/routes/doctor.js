import express from 'express';
import prisma from '../config/prisma.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({ include: { user: true } });
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
