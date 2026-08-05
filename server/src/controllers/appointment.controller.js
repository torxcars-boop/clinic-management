import prisma from '../config/prisma.js';

// 1. حجز موعد جديد
export const createAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, status, notes } = req.body;

    if (!patientId || !doctorId || !date) {
      return res.status(400).json({ error: 'patientId, doctorId, and date are required' });
    }

    const patient = await prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        date: new Date(date),
        status: status || 'SCHEDULED',
        notes,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    });

    res.status(201).json({ message: 'Appointment created successfully', appointment });
  } catch (error) {
    console.error('Create Appointment Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. جلب المواعيد (مع إمكانية الفلترة حسب الطبيب أو المريض أو الحالة)
export const getAppointments = async (req, res) => {
  try {
    const { doctorId, patientId, status } = req.query;

    const where = {};
    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { date: 'asc' },
    });

    res.status(200).json({ appointments });
  } catch (error) {
    console.error('Get Appointments Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. جلب تفاصيل موعد محدد
export const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.status(200).json({ appointment });
  } catch (error) {
    console.error('Get Appointment By ID Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 4. تحديث حالة أو تفاصيل الموعد
export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, status, notes } = req.body;

    const existingAppointment = await prisma.appointment.findUnique({ where: { id } });
    if (!existingAppointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id },
      data: {
        date: date ? new Date(date) : undefined,
        status,
        notes,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    });

    res.status(200).json({ message: 'Appointment updated successfully', appointment: updatedAppointment });
  } catch (error) {
    console.error('Update Appointment Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 5. إلغاء / حذف موعد
export const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const existingAppointment = await prisma.appointment.findUnique({ where: { id } });
    if (!existingAppointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    await prisma.appointment.delete({ where: { id } });

    res.status(200).json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Delete Appointment Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
