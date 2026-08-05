import prisma from './src/config/prisma.js';
import bcrypt from 'bcrypt';

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.upsert({
    where: { email: 'admin@konoz.com' },
    update: { password: hashedPassword, role: 'ADMIN' },
    create: {
      name: 'مدير النظام',
      email: 'admin@konoz.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });
  
  console.log('✅ تم تجهيز حساب الأدمن بنجاح!');
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
