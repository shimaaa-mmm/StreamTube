# StreamTube — کلون یوتیوب با Next.js

اسکلت کامل یک پلتفرم ویدیویی شبیه یوتیوب، ساخته‌شده با Next.js 16 (App Router)، TypeScript و Tailwind CSS v4.

## استک فنی

| بخش | تکنولوژی |
|---|---|
| فریم‌ورک | Next.js 16 (App Router, Server Components) |
| زبان | TypeScript |
| استایل | Tailwind CSS v4 + کامپوننت‌های دستی به سبک shadcn/ui |
| State مدیریت داده | TanStack Query (کش، `useInfiniteQuery` برای اسکرول بی‌نهایت) |
| State ساده UI | Zustand (سایدبار، تنظیمات پلیر) — با `persist` در localStorage |
| دیتابیس | PostgreSQL (پیشنهاد: [Neon](https://neon.tech)) |
| ORM | Drizzle ORM + Drizzle Kit |
| احراز هویت | NextAuth.js v5 (Auth.js) — Google OAuth + ایمیل/پسورد |
| آپلود و استریم ویدیو | Mux (Direct Upload + Playback) |
| هوش مصنوعی | OpenAI (خلاصه‌سازی ویدیو + تگ‌گذاری خودکار) |

## ساختار پوشه‌ها

```
src/
  app/
    (main)/          صفحات عمومی: خانه، تماشا، جستجو، کانال، پلی‌لیست
    (auth)/          ورود / ثبت‌نام
    studio/          داشبورد سازنده (آپلود، مدیریت ویدیوها، آنالیتیکس)
    api/             تمام Route Handlerها (videos, comments, ai, studio, auth, webhooks)
  components/
    ui/              کامپوننت‌های پایه (Button, Dialog, Tabs, ...)
    layout/          Header, Sidebar
    video/            VideoCard, VideoGrid, VideoPlayer, ...
    comments/        CommentList, CommentItem (تو در تو), CommentForm
  db/
    schema.ts        اسکیمای کامل Drizzle
    index.ts         کلاینت دیتابیس
    seed.ts           دیتای اولیه نمونه
  hooks/             هوک‌های TanStack Query (use-videos, use-comments, ...)
  store/             استورهای Zustand (سایدبار، پلیر)
  lib/                auth.ts, utils.ts, constants.ts
```

## شروع سریع

### ۱. نصب پکیج‌ها

```bash
npm install
```

### ۲. متغیرهای محیطی

```bash
cp .env.example .env.local
```

سپس مقادیر زیر را پر کن:

- **`DATABASE_URL`** — یک دیتابیس رایگان در [neon.tech](https://neon.tech) بساز و connection string را کپی کن.
- **`AUTH_SECRET`** — با دستور `npx auth secret` بساز.
- **`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`** (اختیاری) — برای ورود با گوگل، از [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
- **`MUX_TOKEN_ID` / `MUX_TOKEN_SECRET`** — برای آپلود و استریم ویدیو، از [Mux Dashboard](https://dashboard.mux.com/settings/access-tokens).
- **`OPENAI_API_KEY`** — برای فیچرهای AI (خلاصه‌سازی و تگ خودکار).

### ۳. ساخت جداول دیتابیس

```bash
npm run db:push
```

برای دیدن/ویرایش دیتا با یک UI گرافیکی:

```bash
npm run db:studio
```

### ۴. (اختیاری) دیتای نمونه

```bash
npm run db:seed
```

### ۵. اجرا

```bash
npm run dev
```

برنامه روی http://localhost:3000 بالا می‌آید.

## نکات مهم پیاده‌سازی

- **اسکرول بی‌نهایت** با `useInfiniteQuery` + `IntersectionObserver` (هوک `useInfiniteScroll`) هم در فید خانه و هم در نظرات پیاده شده.
- **کامنت‌های تو در تو**: هر کامنت می‌تواند `parentId` داشته باشد؛ ریپلای‌ها فقط با کلیک روی «نمایش پاسخ‌ها» لود می‌شوند (lazy).
- **لایک/دیس‌لایک**: با Optimistic Update در TanStack Query، بلافاصله در UI آپدیت می‌شود و در پس‌زمینه با سرور سینک می‌شود.
- **آپلود ویدیو**: از Mux Direct Upload استفاده شده — فایل مستقیم از مرورگر به Mux می‌رود (نه از سرور Next.js عبور می‌کند)، و با webhook (`/api/webhooks/mux`) وضعیت ویدیو به `ready` تغییر می‌کند.
- **AI**: دو Route جدا برای خلاصه‌سازی (`/api/ai/summary`) و تگ خودکار (`/api/ai/tags`) با مدل `gpt-4o-mini`.
- **میدلور احراز هویت**: مسیرهای `/studio` و `/feed/*` نیاز به لاگین دارند (`src/middleware.ts`).

## قدم‌های بعدی پیشنهادی

این یک اسکلت کاملاً کاربردی است، ولی چند جا عمداً ساده نگه داشته شده تا خودت بر اساس نیازت گسترشش بدی:

1. **Shorts**: مسیر `/shorts` در ناوبری هست ولی صفحه‌اش هنوز ساخته نشده — فرمت عمودی + اسکرول با `snap` مناسبه.
2. **صفحه‌ی Playlists لیست‌شده برای کاربر** (فعلاً فقط صفحه‌ی جزئیات یک پلی‌لیست هست).
3. **جستجوی لحظه‌ای (debounced autocomplete)** در هدر.
4. **Real-time**: برای لایک/کامنت آنی بین کاربران مختلف، یک لایه‌ی WebSocket/Pusher/Supabase Realtime اضافه کن (فعلاً فقط optimistic برای همون کاربره).
5. **تولید خودکار AI Summary از ترنسکریپت واقعی**: الان از توضیحات ویدیو استفاده می‌شه؛ برای دقت بیشتر، از Mux Auto-generated captions یا Whisper استفاده کن.
6. **تست‌ها و rate limiting** روی API Routeها، مخصوصاً `/api/comments` و `/api/videos/[id]/like`.
