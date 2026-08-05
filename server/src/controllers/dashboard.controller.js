import prisma from '../config/prisma.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [totalPatients, totalDoctors, totalAppointments, revenueData] = await Promise.all([
      prisma.patient.count(),
      prisma.doctor.count(),
      prisma.appointment.count(),
      prisma.invoice.aggregate({
        _sum: { amount: true },
        where: { status: 'PAID' },
      }),
    ]);

    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: {
        patient: { select: { name: true } },
        doctor: {
          include: {
            user: { select: { name: true } },
          },
        },
      },
    });

    res.status(200).json({
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalRevenue: revenueData._sum.amount || 0,
      },
      recentAppointments,
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
