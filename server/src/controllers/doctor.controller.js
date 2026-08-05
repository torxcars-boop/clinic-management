import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

// 1. إضافة طبيب جديد (إنشاء User + Doctor معاً)
export const createDoctor = async (req, res) => {
  try {
    const { name, email, password, specialty, specialization, phone } = req.body;
    const spec = specialization || specialty;

    if (!name || !email || !spec) {
      return res.status(400).json({ error: 'Name, email, and specialization are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password || 'Doctor123456!', 10);

    const doctor = await prisma.doctor.create({
      data: {
        specialization: spec,
        phone,
        user: {
          create: {
            name,
            email,
            password: hashedPassword,
            role: 'DOCTOR',
          },
        },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    res.status(201).json({ message: 'Doctor created successfully', doctor });
  } catch (error) {
    console.error('Create Doctor Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. عرض جميع الأطباء مع بيانات الحسابات المربوطة
export const getDoctors = async (req, res) => {
  try {
    const { search } = req.query;

    const where = search
      ? {
          OR: [
            { specialization: { contains: search, mode: 'insensitive' } },
            { user: { name: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    res.status(200).json({ doctors });
  } catch (error) {
    console.error('Get Doctors Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. جلب طبيب بالـ ID
export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
        appointments: true,
      },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.status(200).json({ doctor });
  } catch (error) {
    console.error('Get Doctor By ID Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 4. تحديث بيانات طبيب
export const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, specialty, specialization, phone } = req.body;
    const spec = specialization || specialty;

    const doctor = await prisma.doctor.findUnique({ where: { id } });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const updatedDoctor = await prisma.doctor.update({
      where: { id },
      data: {
        specialization: spec,
        phone,
        user: {
          update: {
            name,
            email,
          },
        },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    res.status(200).json({ message: 'Doctor updated successfully', doctor: updatedDoctor });
  } catch (error) {
    console.error('Update Doctor Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 5. حذف طبيب
export const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await prisma.doctor.findUnique({ where: { id } });
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    await prisma.user.delete({ where: { id: doctor.userId } });

    res.status(200).json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Delete Doctor Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
