#!/bin/bash

echo "🚀 بدء تثبيت وتجهيز نظام عيادات كنز..."

# 1. إعداد الـ Server
echo "📦 تثبيت تبعيات الخلفية (Server)..."
cd server
npm install
npx prisma generate
npx prisma db push
node seed.js

# 2. إعداد الـ Client
echo "🎨 تثبيت وتجهيز الواجهة الأمامية (Client)..."
cd ../client
npm install
npm run build

echo "=================================================="
echo "✅ تم تثبيت وبناء النظام بنجاح تام للعميل!"
echo " لتشغيل السيرفر: cd server && npm run dev"
echo " لتشغيل الواجهة: cd client && npm run dev"
echo "=================================================="
