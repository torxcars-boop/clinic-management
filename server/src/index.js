import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';
import adminRoutes from './routes/admin.js';
// ... داخل الملف أضف:
app.use('/api/admin', adminRoutes);

const app = express();

// 1. حماية رؤوس التطبيق (Security Headers)
app.use(helmet());

// 2. تفعيل CORS للسماح لل frontend بالاتصال
app.use(cors());
app.use(express.json());

// 3. تحديد عدد الطلبات المسموحة لمنع الهجمات (Rate Limiting)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 100, // أقصى عدد طلبات لكل آيبي
  message: { error: 'تم تجاوز الحد الأقصى للطلبات، يرجى المحاولة لاحقاً' }
});
app.use('/api/', limiter);

// 4. مسارات الـ API
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Secure Server running on port ${PORT}`);
});
