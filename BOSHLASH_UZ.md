# ABUBAKR.DEV — Ishga tushirish qo‘llanmasi

Bu loyiha Next.js asosida tayyorlangan. Sayt kompyuteringizda ishga tushadi; Supabase ulanishini bir marta sozlash kerak.

## 1. Kerakli dasturlar

- Node.js 20.9 yoki undan yangiroq (Node.js 22 tavsiya qilinadi).
- Visual Studio Code.
- Supabase hisobingiz va yangi project.

## 2. ZIP faylni ochish

1. ZIP ichidagi `abubakr-dev` papkasini kompyuteringizga chiqaring.
2. VS Code → **File → Open Folder** orqali shu papkani oching.
3. VS Code terminalini oching: **Terminal → New Terminal**.

## 3. Kutubxonalarni o‘rnatish

Terminalga yozing:

```bash
npm install
```

## 4. Supabase ulash

1. Papkadagi `.env.example` faylidan nusxa oling va nomini `.env.local` qiling.
2. Supabase project ichidan **Project URL** va **Publishable key** ni oling.
3. `.env.local` ichiga quyidagicha kiriting:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
# Eski Supabase loyihalarida publishable key o‘rniga anon key ishlatilishi mumkin:
# NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_LEGACY_ANON_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`YOUR_PROJECT` va `YOUR_KEY` o‘rniga o‘zingizning Supabase ma’lumotlaringizni yozing. **service_role** yoki secret key ishlatmang. `.env.local` o‘zgarganidan keyin terminalda `Ctrl+C` bosing va `npm run dev` bilan serverni qayta ishga tushiring.

## 5. Database yaratish

1. Supabase → **SQL Editor** bo‘limiga kiring.
2. Loyihadagi `supabase/schema.sql` faylini oching.
3. Ichidagi SQL kodning hammasini SQL Editor’ga joylab, **Run** bosing.

Bu jadvallar, RLS xavfsizlik qoidalari, public profil, ijtimoiy havolalar va rasm saqlash bucketini yaratadi.

## 6. Admin hisob va parolni to‘g‘ri sozlash

**Muhim:** Admin paroli kodda yoki SQL ichida bo‘lmaydi. Parol Supabase Authentication’da saqlanadi. `admins.user_id` maydoniga parol emas, foydalanuvchining UUID raqami (yoki email orqali topilgan ID) yoziladi.

1. Supabase → **Authentication → Users → Add user** bo‘limiga kiring.
2. Admin email va o‘zingiz tanlagan parolni belgilang. Mahalliy development uchun foydalanuvchini tasdiqlash (Auto Confirm) imkoniyati bo‘lsa, yoqing.
3. Loyihadagi `supabase/grant-admin-by-email.sql` faylini oching.
4. `YOUR_ADMIN_EMAIL@example.com` matnini 2 joyda o‘zingizning Supabase user emailingiz bilan almashtiring.
5. SQL Editor’da shu SQL faylni ishga tushiring.
6. Natijada user ID va email chiqsa, admin huquqi berilgan.

Yoki UUID bilan qo‘lda berish usuli:

```sql
insert into public.admins (user_id)
values ('BU_YERGA_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

Parolni unutgan bo‘lsangiz, Supabase → Authentication → Users ichida foydalanuvchini tanlab parolni yangilang/reset qiling. Bu SQL orqali bajarilmaydi.

Ochiq admin ro‘yxatdan o‘tish sahifasi yo‘q. Faqat `admins` jadvaliga qo‘shilgan hisob `/admin` sahifasiga kira oladi.

## 7. Saytni ishga tushirish

```bash
npm run dev
```

Brauzerda `http://localhost:3000` ni oching.

- Portfolio: `http://localhost:3000`
- Admin kirish: `http://localhost:3000/admin/login`
- Admin panel: `http://localhost:3000/admin`

## 8. Admin panelda nimalar qilish mumkin?

- Profil ma’lumotlari va profil rasmini yangilash.
- Projects, Skills, Experience, Education, Achievements qo‘shish, tahrirlash va o‘chirish.
- Creative work rasmlarini yuklash va tartibini belgilash.
- Telegram, Instagram va GitHub havolalarini o‘zgartirish.
- Contact form’dan kelgan xabarlarni ko‘rish, o‘qilgan deb belgilash va o‘chirish.
- SEO title, description va social preview rasmini boshqarish.

Saytda hozircha siz tasdiqlamagan texnologiya, universitet, ish joyi, mukofot yoki loyiha nomi ko‘rsatilmaydi. Ularni o‘zingiz admin paneldan qo‘shasiz. Telefon raqami umuman public profil yoki database sxemasiga kiritilmagan.

## 9. Tekshiruv

```bash
npm run lint
npm run typecheck
npm run build
```

Eslatma: contact form xabarlarni Supabase bazasiga yozadi va ular admin panelda ko‘rinadi. Hozircha email notification yuborish xizmati ulanmagan.
