import express from 'express';
import prisma from '../config/prisma.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const invoices = await prisma.invoice.findMany({ include: { patient: true } });
    res.json({ invoices });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
