import express from 'express';
import prisma from '../config/prisma.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// التحقق من صلاحية Super Admin لكل مسارات الـ Admin
router.use(verifyToken, (req, res, next) => {
  if (req.user.role !== 'SUPER_ADMIN' && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'غير مسموح لك بالوصول لوحة التحكم الإدارية' });
  }
  next();
});

// جلب جميع المستخدمين/العيادات
router.get('/clinics', async (req, res) => {
  try {
    const clinics = await prisma.user.findMany({
      where: { role: { not: 'SUPER_ADMIN' } },
      select: { id: true, name: true, email: true, role: true, isActive: true, expiresAt: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ clinics });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// تفعيل أو إيقاف حساب عيادة
router.patch('/clinics/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive }
    });

    res.json({ message: 'تم تحديث حالة الحساب بنجاح', user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
