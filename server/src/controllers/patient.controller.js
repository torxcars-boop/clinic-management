import prisma from '../config/prisma.js';

// 1. إضافة مريض جديد
export const createPatient = async (req, res) => {
  try {
    const { name, phone, dob, gender, address } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }

    const existingPatient = await prisma.patient.findUnique({ where: { phone } });
    if (existingPatient) {
      return res.status(400).json({ error: 'Patient with this phone already exists' });
    }

    const patient = await prisma.patient.create({
      data: {
        name,
        phone,
        dob: dob ? new Date(dob) : null,
        gender,
        address,
      },
    });

    res.status(201).json({ message: 'Patient created successfully', patient });
  } catch (error) {
    console.error('Create Patient Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. جلب جميع المرضى (مع إمكانية البحث بالاسم أو الهاتف)
export const getPatients = async (req, res) => {
  try {
    const { search } = req.query;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search } },
          ],
        }
      : {};

    const patients = await prisma.patient.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ patients });
  } catch (error) {
    console.error('Get Patients Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. جلب بيانات مريض بالـ ID
export const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: true,
        invoices: true,
      },
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.status(200).json({ patient });
  } catch (error) {
    console.error('Get Patient By ID Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 4. تحديث بيانات مريض
export const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, dob, gender, address } = req.body;

    const existingPatient = await prisma.patient.findUnique({ where: { id } });
    if (!existingPatient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const updatedPatient = await prisma.patient.update({
      where: { id },
      data: {
        name,
        phone,
        dob: dob ? new Date(dob) : undefined,
        gender,
        address,
      },
    });

    res.status(200).json({ message: 'Patient updated successfully', patient: updatedPatient });
  } catch (error) {
    console.error('Update Patient Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 5. حذف مريض (مخصص للـ ADMIN فقط)
export const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;

    const existingPatient = await prisma.patient.findUnique({ where: { id } });
    if (!existingPatient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    await prisma.patient.delete({ where: { id } });

    res.status(200).json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Delete Patient Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
