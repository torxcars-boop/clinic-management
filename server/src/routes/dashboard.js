import express from 'express';
import prisma from '../config/prisma.js';
const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const totalPatients = await prisma.patient.count();
    const totalDoctors = await prisma.doctor.count();
    const totalAppointments = await prisma.appointment.count();
    const invoices = await prisma.invoice.findMany({ where: { status: 'PAID' } });
    const totalRevenue = invoices.reduce((acc, inv) => acc + (inv.amount || 0), 0);

    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { patient: true, doctor: { include: { user: true } } }
    });

    res.json({
      stats: { totalPatients, totalDoctors, totalAppointments, totalRevenue },
      recentAppointments
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
