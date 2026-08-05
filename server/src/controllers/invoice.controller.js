import prisma from '../config/prisma.js';

// 1. إنشاء فاتورة جديدة
export const createInvoice = async (req, res) => {
  try {
    const { patientId, amount, status } = req.body;

    if (!patientId || amount === undefined) {
      return res.status(400).json({ error: 'patientId and amount are required' });
    }

    const patient = await prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const invoice = await prisma.invoice.create({
      data: {
        patientId,
        amount: parseFloat(amount),
        status: status || 'PENDING',
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
      },
    });

    res.status(201).json({ message: 'Invoice created successfully', invoice });
  } catch (error) {
    console.error('Create Invoice Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 2. عرض جميع الفواتير
export const getInvoices = async (req, res) => {
  try {
    const { patientId, status } = req.query;

    const where = {};
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        patient: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { date: 'desc' },
    });

    res.status(200).json({ invoices });
  } catch (error) {
    console.error('Get Invoices Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 3. جلب تفاصيل فاتورة محددة
export const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        patient: true,
      },
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.status(200).json({ invoice });
  } catch (error) {
    console.error('Get Invoice By ID Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 4. تحديث حالة الفاتورة أو المبلغ
export const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, status } = req.body;

    const existingInvoice = await prisma.invoice.findUnique({ where: { id } });
    if (!existingInvoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        amount: amount !== undefined ? parseFloat(amount) : undefined,
        status,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
      },
    });

    res.status(200).json({ message: 'Invoice updated successfully', invoice: updatedInvoice });
  } catch (error) {
    console.error('Update Invoice Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// 5. حذف فاتورة
export const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const existingInvoice = await prisma.invoice.findUnique({ where: { id } });
    if (!existingInvoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    await prisma.invoice.delete({ where: { id } });

    res.status(200).json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Delete Invoice Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
