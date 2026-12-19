# Game Top-Up Platform — Frontend Requirements

> **DOCUMENT STATUS: HISTORICAL FRONTEND MVP SPECIFICATION**
>
> - Dokumen ini merekam spesifikasi awal MVP untuk web frontend (`topup-game-frontend`).
> - Implementasi aktual telah berkembang melampaui scope MVP (termasuk pemindahan route checkout, penambahan 8 halaman Admin Panel, smart polling, demo transparency, security headers, dan CI).
> - Lihat [README Frontend](../README.md) serta bagian **Current Implementation Alignment** di bagian akhir dokumen ini untuk acuan kondisi terkini. Status portfolio: **`READY FOR PORTFOLIO DEMONSTRATION WITH LIMITATIONS`**.

---

Dokumen ini melengkapi `REQUIREMENTS.md` di repo backend, khusus membahas
bagian web frontend (Next.js). Backend sudah selesai dan menyediakan
seluruh endpoint yang dibutuhkan frontend ini.

---

## 1. Tech Stack

| Bagian | Teknologi |
|---|---|
| Framework | Next.js (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui (Base UI, preset Nova — Lucide icons, Geist font) |
| Data Fetching/Cache | TanStack Query |
| HTTP Client | Axios |
| Form | React Hook Form + Zod |
| Auth | Token-based (Bearer token dari Laravel Sanctum), disimpan di `localStorage` |

---

## 2. Backend yang Dikonsumsi

Base URL diatur lewat env var `NEXT_PUBLIC_API_URL` (lokal:
`http://127.0.0.1:8000/api`).

Endpoint yang sudah tersedia di backend dan siap dikonsumsi:

```
POST   /auth/register
POST   /auth/login
POST   /auth/logout
GET    /me
PUT    /profile
PUT    /profile/password
POST   /auth/forgot-password
POST   /auth/reset-password
GET    /email/verify/{id}/{hash}
POST   /email/resend

GET    /games
GET    /games/{slug}
GET    /products

POST   /games/{game}/validate-account
GET    /orders
POST   /orders
GET    /orders/{order}
POST   /orders/{order}/cancel

POST   /payments
POST   /webhooks/payment   (dipanggil Midtrans, bukan dari frontend)
```

Semua response sukses berbentuk `{ "data": ..., "message"?: ... }`.
Semua response error berbentuk `{ "message": ..., "errors"?: {...} }`
dengan status code sesuai (`401`, `403`, `404`, `422`, dst).

---

## 3. Scope MVP Frontend

### 3.1 Halaman yang dibangun

| Route | Deskripsi | Endpoint terkait |
|---|---|---|
| `/` | Home, daftar game | `GET /games` |
| `/games/[slug]` | Detail game + daftar produk | `GET /games/{slug}` |
| `/login` | Form login | `POST /auth/login` |
| `/register` | Form register | `POST /auth/register` |
| `/forgot-password` | Form minta reset password | `POST /auth/forgot-password` |
| `/reset-password` | Form set password baru (dari link email) | `POST /auth/reset-password` |
| `/checkout/[productId]` | Input User ID/Server ID, validasi, buat order | `POST /games/{game}/validate-account`, `POST /orders` |
| `/payment/[orderId]` | Trigger Snap popup | `POST /payments` |
| `/orders` | Riwayat transaksi (butuh login) | `GET /orders` |
| `/orders/[id]` | Detail satu transaksi | `GET /orders/{order}` |
| `/profile` | Lihat/update profil, ganti password | `GET /me`, `PUT /profile`, `PUT /profile/password` |

### 3.2 Di luar scope MVP frontend

- Halaman admin (kelola game/produk) — menyusul setelah backend admin
  endpoint selesai
- Dark mode toggle manual (ikut preferensi sistem saja)
- Notifikasi realtime status order (polling manual sudah cukup untuk MVP)
- Multi-bahasa

---

## 4. Alur Autentikasi

1. Login/register berhasil → simpan `token` dari response ke `localStorage`
2. Axios instance (`src/lib/axios.ts`) otomatis menempelkan header
   `Authorization: Bearer <token>` ke setiap request lewat interceptor
3. Route yang butuh login (`/orders`, `/profile`, `/checkout`, dst) dicek
   di client: kalau tidak ada token, redirect ke `/login`
4. Logout → panggil `POST /auth/logout`, lalu hapus token dari
   `localStorage` dan redirect ke `/`

---

## 5. Alur Pembayaran (Snap)

1. User submit checkout → `POST /orders` → dapat `order.id`
2. Redirect ke `/payment/[orderId]`
3. Halaman itu memanggil `POST /payments` dengan `order_id` → dapat
   `snap_token`
4. Load Midtrans Snap.js (`https://app.sandbox.midtrans.com/snap/snap.js`)
   dengan `data-client-key` dari `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`
5. Panggil `window.snap.pay(snap_token, { onSuccess, onPending, onError })`
   untuk memunculkan popup pembayaran
6. Setelah user menyelesaikan/menutup popup, arahkan ke halaman riwayat
   order (`/orders/[id]`) — status final ditentukan oleh webhook di
   backend, bukan oleh callback Snap di frontend, karena callback Snap
   hanya mencerminkan status sisi client

---

## 6. Environment Variables

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=<client_key_sandbox>
```

`NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` ditambahkan saat halaman pembayaran
mulai dikerjakan. Client Key aman diekspos ke browser (bukan Server Key).

---

## 7. Struktur Folder

```
src/
├── app/                    → routes (App Router)
├── components/
│   ├── providers/          → QueryProvider, dll
│   └── ui/                 → komponen shadcn/ui
├── lib/
│   ├── axios.ts            → instance axios terpusat
│   └── utils.ts
└── types/                  → tipe TypeScript bersama (Game, Product, Order, dst)
```

---

## 8. Urutan Pengerjaan

1. Setup project, axios, TanStack Query (selesai)
2. Halaman Login & Register
3. Halaman Home (list game) & Detail Game (list produk)
4. Halaman Checkout (validasi akun + buat order)
5. Halaman Payment (Snap integration)
6. Halaman Riwayat Order
7. Halaman Profil
8. Polish: loading state, error handling, responsive

---

## 9. Current Implementation Alignment

Bagian ini menyelaraskan spesifikasi MVP awal di atas dengan kondisi implementasi repository `topup-game-frontend` saat ini (**Target Portfolio Status:** `READY FOR PORTFOLIO DEMONSTRATION WITH LIMITATIONS`):

- **Route Group & Checkout Aktual:** Halaman utama dan transaksi pelanggan kini dikelompokkan dalam route group `(customer)` (`src/app/(customer)/`, dilengkapi `layout.tsx`, `loading.tsx`, dan `games/[slug]/loading.tsx` agar `AppShell` tetap persisten saat navigasi). Route checkout menggunakan `/checkout` (`src/app/(customer)/checkout/page.tsx`) dengan query parameter `?game=<slug>&product=<id>`, **bukan** `/checkout/[productId]`.
- **Halaman Customer & Auth Aktual (12 Routes di `src/app/`):** `/`, `/games/[slug]`, `/login`, `/register`, **`/verify-email`**, `/forgot-password`, `/reset-password`, `/checkout`, `/payment/[orderId]`, `/orders`, `/orders/[id]`, `/profile`.
- **Branding `GAMEVO STORE` & Animated Hero:** Menggunakan komponen logo **`BrandLogo`** (`src/components/brand/brand-logo.tsx`, `src/app/icon.svg`, `public/images/brand/gamevo-mark.svg`) serta hero homepage **`FloatingGameLogos`** (4 baris animasi CSS marquee bolak-balik dengan support `prefers-reduced-motion`, `50svh` di mobile agar katalog langsung terlihat, `calc(100svh - 4rem)` di desktop, dan area navbar bersih tanpa tumpang tindih).
- **Email Verification UI (`verify-email/page.tsx`, `EmailVerificationBanner`, `email-verification.ts`):** Mendukung konfirmasi manual signed verification URL tanpa Bearer token, cooldown resend berbasis header `Retry-After` dari `src/lib/axios.ts`, reset status saat email profil berubah, serta sinkronisasi lintas tab lewat `AuthProvider`.
- **Order Expiration Countdown, Manual Cancellation, & Late Settlement UI:** Halaman `/orders/[id]` dan `/payment/[orderId]` menampilkan `OrderCountdown` berbasis `expires_at` server (terpisah dari eligibilitas cancel), tombol `CancelOrderButton` (`POST /api/orders/{order}/cancel`) sesuai `can_cancel`, serta peringatan *late settlement* (`order-expiration.ts`, `payment-flow.ts`) ketika pembayaran terlambat masuk pada order `cancelled`/`expired`.
- **Admin Panel (8 Halaman Aktual di `src/app/admin/`):** Scope admin (`GAMEVO ADMIN`) yang pada MVP berada di luar scope kini telah diimplementasikan sebanyak 8 halaman:
  1. `/admin` (Dashboard)
  2. `/admin/games`
  3. `/admin/products`
  4. `/admin/orders` *(termasuk filter `cancelled`, info kedaluwarsa/pembatalan, & warning late settlement)*
  5. `/admin/payments` *(termasuk `snap_session_expires_at` & penanda `late_settlement_requires_review`)*
  6. `/admin/top-ups`
  7. `/admin/users`
  8. `/admin/audit-logs`
  *(Catatan: API backend `/api/admin/provider-mappings` belum memiliki halaman UI pada frontend.)*
- **Auto-Polling Order & Payment (`src/features/orders/utils/order-polling.ts`):** Halaman `/payment/[orderId]` dan `/orders/[id]` menggunakan smart polling untuk status transisional dengan interval **3 detik** (`ORDER_POLL_INTERVAL_MS = 3_000`) dan batas durasi maksimum **2 menit** (`ORDER_POLL_MAX_DURATION_MS = 120_000`), serta otomatis berhenti ketika status menjadi terminal atau melewati timeout.
- **Autentikasi Aktual:** Menggunakan **Bearer token Laravel Sanctum** yang disimpan di `localStorage` browser dengan key `'token'` (`src/lib/token-storage.ts`), disisipkan lewat Axios interceptor (`src/lib/axios.ts`), dan disinkronkan oleh `AuthProvider` (`src/components/providers/auth-provider.tsx`) — **bukan** `httpOnly` cookie.
- **Transparansi Simulasi Demo (`is_simulated`):** Menggunakan helper `isSimulatedTopUp()` (`src/features/orders/utils/order-display.ts`) yang memeriksa `is_simulated === true` secara ketat untuk menampilkan badge `Simulasi Demo` dan pemberitahuan simulasi hanya pada transaksi mock/simulasi tanpa false positive pada transaksi historis/non-simulasi.
- **Midtrans & Security Headers:** Integrasi Midtrans hanya menggunakan **Sandbox** (`app.sandbox.midtrans.com` & `api.sandbox.midtrans.com`). Security headers dikonfigurasi di `next.config.ts` dan `src/lib/security-headers.ts` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`), sedangkan **Content Security Policy (CSP) masih berstatus `Content-Security-Policy-Report-Only`** (belum enforced).
- **Quality Gates, Testing, & Batasan Verifikasi:** GitHub Actions CI (`.github/workflows/ci.yml`) menjalankan `next typegen`, `tsc --noEmit`, ESLint (`pnpm lint`), **14 unit test suite** berbasis `node --test`, dan production build (`pnpm build`). **Catatan keterbatasan:** belum tersedia automated browser E2E test suite di CI untuk seluruh skenario interaktif.
- **Dokumen Terkait:** [README Frontend](../README.md), [Design Notes](design.md), dan [Hero Floating Logos Sources](../public/images/hero-logos/SOURCES.md).