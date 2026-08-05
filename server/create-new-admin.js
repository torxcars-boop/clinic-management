import prisma from './src/config/prisma.js';
import bcrypt from 'bcrypt';

async function main() {
  const email = 'admin@clinic.com';      // البريد الجديد
  const password = 'admin123456';        // كلمة المرور الجديدة

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { password: hashedPassword, role: 'ADMIN' },
    create: {
      name: 'المدير العام',
      email,
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log('\n========================================');
  console.log('✅ تم إنشاء وتفعيل الحساب الجديد بنجاح!');
  console.log('📧 البريد الإلكتروني: ' + email);
  console.log('🔑 كلمة المرور: ' + password);
  console.log('========================================\n');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ حدث خطأ:', err);
    process.exit(1);
  });
