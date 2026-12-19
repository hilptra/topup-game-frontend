# GAMEVO STORE (TopUp Game) — Frontend Web Application

> **Status Proyek:** **`READY FOR PORTFOLIO DEMONSTRATION WITH LIMITATIONS`**
>
> Frontend **GAMEVO STORE** ini terhubung ke backend Laravel + **Midtrans Snap Sandbox** dan menampilkan status fulfillment simulasi **`MockTopUpProvider`** secara transparan. Proyek ini **belum siap produksi** untuk transaksi nyata dengan vendor eksternal.

Aplikasi web **Next.js App Router** (React 19 + TypeScript) untuk storefront pelanggan (**GAMEVO STORE**) dan Admin Panel (**GAMEVO ADMIN**), lengkap dengan verifikasi email terantre, countdown kedaluwarsa & pembatalan order, pemisahan status pembayaran vs status top-up, integrasi popup Midtrans Snap Sandbox, serta indikator transparansi simulasi demo.

---

## Daftar Isi

- [A. Ringkasan Proyek](#a-ringkasan-proyek)
- [B. Stack Teknologi](#b-stack-teknologi)
- [C. Arsitektur Frontend](#c-arsitektur-frontend)
- [D. Fitur Utama](#d-fitur-utama)
- [E. Instalasi Lokal](#e-instalasi-lokal)
- [F. Alur Demo & Transparansi Simulasi](#f-alur-demo--transparansi-simulasi)
- [G. Daftar Route Aktual](#g-daftar-route-aktual)
- [H. Testing & CI](#h-testing--ci)
- [I. Keterbatasan yang Diketahui](#i-keterbatasan-yang-diketahui)
- [J. Indeks Dokumentasi](#j-indeks-dokumentasi)

---

## A. Ringkasan Proyek

- Menyediakan antarmuka **Customer (`GAMEVO STORE`)** untuk menjelajah katalog game, memvalidasi format akun game, melakukan checkout, memantau countdown pembayaran / membatalkan pesanan yang belum dibayar, membayar melalui **Midtrans Snap Sandbox**, memverifikasi email akun, dan memantau progres order serta status top-up secara real-time (polling otomatis).
- Menyediakan **Admin Panel** (8 halaman) untuk analitik dashboard, manajemen Game dan Product, serta pemantauan Orders, Payments, Top-Up Transactions, Users, dan Audit Logs.
- Menampilkan transparansi **`Simulasi Demo`** hanya saat backend mengonfirmasi `is_simulated === true`.

---

## B. Stack Teknologi

Terverifikasi dari [`package.json`](package.json):

| Komponen | Teknologi / Versi |
| --- | --- |
| Framework | Next.js `16.3.8` (App Router) |
| UI Library | React `19.2.8` |
| Bahasa | TypeScript `^5` |
| Styling | Tailwind CSS `^4` (`@tailwindcss/postcss`) |
| Komponen UI | `shadcn/ui` + `@base-ui/react` `^1.8.0` + `lucide-react` `^1.52.0` |
| Charts | Recharts `^3.11.3` |
| Data Fetching & Cache | TanStack Query `^5.104.1` |
| HTTP Client | Axios `^1.20.0` |
| Form & Validasi | React Hook Form `^7.89.0` + Zod `^4.6.5` (`@hookform/resolvers ^5.9.1`) |
| Package Manager | `pnpm` (`packageManager: pnpm@10.33.4`, `engines.node: >=20.9.0`; CI: Node.js `24`) |

---

## C. Arsitektur Frontend

- **Next.js App Router & Route Group (`src/app/`):** Route customer dikelompokkan dalam `(customer)` (`src/app/(customer)/layout.tsx`, `loading.tsx`, dan `games/[slug]/loading.tsx`) untuk menjaga `AppShell` tetap persisten saat navigasi, dipadukan dengan `Admin` (`src/app/admin/loading.tsx`) serta guard autentikasi client-side (`RequireAuth` dan `RequireAdmin`).
- **Branding & Animated Hero (`src/components/brand/`, `src/components/home/`):** Komponen logo **`BrandLogo`** (`GAMEVO STORE` / `GAMEVO ADMIN` beserta `src/app/icon.svg` dan `public/images/brand/gamevo-mark.svg`) serta **`FloatingGameLogos`** pada hero homepage (4 baris animasi logo game CSS marquee bolak-balik yang menghormati `prefers-reduced-motion`, dengan area navbar bersih tanpa tumpang tindih dan transisi warna menyatu ke `GlobalAnimatedBackground`).
- **Prefetching & Cache Tuning (`GameCard`, `use-catalog.ts`):** `GameCard` melakukan prefetch route detail game dan data produk, sementara hook TanStack Query (`use-catalog.ts`) menyesuaikan `staleTime`/`gcTime` untuk mempercepat navigasi katalog.
- **Feature-Based Modules (`src/features/`):** Terorganisasi menjadi lima modul domain: `admin`, `auth`, `catalog`, `orders`, dan `payments` (masing-masing berisi `components`, `hooks`, `services`, `utils`, `validations`, dan `__tests__`).
- **Shared Components & Utilities (`src/components/`, `src/lib/`):** UI primitives (`Badge`, `Button`, `Card`, `Alert`, `Dialog`, `StatePanel`), query keys terstruktur (`src/lib/query-keys.ts`), dan helper format.
- **API Client (`src/lib/axios.ts`):** Axios instance dengan timeout `15.000 ms`, pembatalan request (`signal`), pembacaan header `Retry-After` pada HTTP `429`, serta pemetaan error terstandar (`ApiError`).
- **Autentikasi & Cross-Tab Synchronization (`src/lib/token-storage.ts`, `AuthProvider`):** Menggunakan **Bearer token Laravel Sanctum** yang disimpan di **`localStorage`** browser dengan key `'token'` (bukan httpOnly cookie), disisipkan via interceptor Axios, dan menyinkronkan perubahan status login maupun verifikasi email antar-tab melalui event `storage`.
- **Data Fetching & Smart Polling (`src/features/orders/`):** Halaman detail order dan pembayaran melakukan polling otomatis setiap **3 detik** (maksimal **2 menit**) untuk status transisional (`pending`, `paid`, `processing`) sebelum berhenti otomatis.
- **Validasi Form:** Skema **Zod** + **React Hook Form** untuk form login/register, validasi checkout (termasuk aturan `requires_server_id`), dan CRUD Game/Product Admin.
- **Security Headers & CSP (`next.config.ts`, `src/lib/security-headers.ts`):** Menerapkan `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, dan `Content-Security-Policy-Report-Only` yang hanya mengizinkan origin Midtrans Sandbox dan origin backend API.

---

## D. Fitur Utama

### 1. Customer Storefront (`GAMEVO STORE`)
- **Authentication & Queued Email Verification:** Registrasi, login, logout, lupa password, reset password, proteksi route pelanggan, halaman `/verify-email` (konfirmasi manual signed URL tanpa mewajibkan Bearer token), `EmailVerificationBanner`, resend cooldown berbasis `Retry-After`, reset verifikasi otomatis saat mengganti email profil, serta sinkronisasi profil lintas tab.
- **Animated Hero & Catalog (`/` & `/games/[slug]`):** Hero homepage dengan 4 baris `FloatingGameLogos` (`50svh` di mobile agar katalog game langsung terlihat di layar awal, `calc(100svh - 4rem)` di desktop), daftar game dengan filter platform/genre/tag & pencarian, serta detail produk per game beserta harga dan tipe produk.
- **Checkout & Validasi Akun:** Pemilihan produk, pengisian User ID dan Server ID (kondisional sesuai konfigurasi game), validasi format via backend, dan pembuatan order.
- **Midtrans Sandbox Payment, Order Countdown, & Pembatalan Manual:** Pemuatan script Midtrans Snap Sandbox (memblokir Server Key di frontend), tampilan hitung mundur batas waktu pembayaran (`OrderCountdown` berbasis `expires_at` server, terpisah dari eligibilitas cancel), serta tombol pembatalan manual (`CancelOrderButton`, `POST /api/orders/{order}/cancel`) yang menghormati `can_cancel`.
- **Order History, Detail, & Late Settlement Notice:** Daftar pesanan dan halaman detail yang memisahkan **Status Pembayaran** vs **Status Top-Up**, status `cancelled`/`expired`, penjelasan edge case (paid-but-failed, *late settlement requires review*, refund after success), dan badge **`Simulasi Demo`**.
- **Profile:** Lihat profil, ubah data profil (memicu ulang verifikasi bila email berubah), dan ganti password.

### 2. Admin Panel (`GAMEVO ADMIN`)
- **Dashboard:** Ringkasan order, pendapatan, transaksi yang membutuhkan rekonsiliasi, tren transaksi, dan aktivitas admin terbaru.
- **Games Management:** Daftar, tambah, edit, aktif/nonaktif, dan hapus game (terproteksi jika memiliki produk/order).
- **Products Management:** Daftar, filter, tambah, edit, aktif/nonaktif, dan hapus produk beserta `base_price` internal.
- **Orders Management (Read-Only):** Pencarian, filter status order (termasuk `cancelled`), payment, top-up, rekonsiliasi, & tanggal; modal detail menampilkan `expires_at`, `cancelled_at`, `cancellation_reason`, serta peringatan *late settlement*.
- **Payments Management (Read-Only):** Monitoring percobaan pembayaran Midtrans, `snap_session_expires_at`, filter metode/status/rekonsiliasi, serta indikator `late_settlement_requires_review`.
- **Top-Up Transactions (Read-Only):** Monitoring eksekusi provider, `provider_reference_id`, jumlah percobaan, dan indikator rekonsiliasi.
- **Users Management (Read-Only):** Daftar pengguna, status verifikasi, jumlah order, dan total spending.
- **Audit Logs (Read-Only):** Jejak aktivitas admin dengan filter aksi, admin, dan rentang tanggal.

> **Catatan Scope Admin:** Manajemen **Admin Provider Mapping** (`/api/admin/provider-mappings`) tersedia melalui **Backend API saja** dan **belum memiliki halaman UI** di frontend.

---

## E. Instalasi Lokal

1. **Clone repository:**
   ```bash
   git clone <repository-url> topup-game-frontend
   cd topup-game-frontend
   ```
2. **Install dependency menggunakan `pnpm`:**
   ```bash
   pnpm install
   ```
3. **Salin template environment:**
   ```bash
   cp .env.example .env.local
   ```
4. **Isi `.env.local`:**
   ```dotenv
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=<midtrans_sandbox_client_key_anda>
   ```
   > **Peringatan Keamanan:** Jangan pernah memasukkan **Midtrans Server Key** (`MIDTRANS_SERVER_KEY` / `Mid-server-...`) ke variabel environment frontend. Frontend secara eksplisit menolak Client Key berformat Server Key.
5. **Jalankan development server:**
   ```bash
   pnpm dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) setelah backend Laravel (dan queue worker) berjalan.

> **Deployment Vercel (Build-Time Environment):**
> - Variabel `NEXT_PUBLIC_API_URL` (wajib HTTPS backend aktual, mis. `https://<backend-domain>/api`) dan `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` (Midtrans Sandbox Client Key) di-embed pada saat **build time** (`next build`), termasuk untuk header CSP `connect-src` di [`next.config.ts`](next.config.ts).
> - Keduanya **wajib dikonfigurasi di Vercel Project Settings sebelum build dijalankan**; setiap perubahan nilai memerlukan **Redeploy** agar bundle client dan header diperbarui.
> - **Jangan pernah** menyimpan secret server-side (seperti `MIDTRANS_SERVER_KEY` atau kredensial backend) pada variabel `NEXT_PUBLIC_*`.

---

## F. Alur Demo & Transparansi Simulasi

- **Pembayaran Midtrans Sandbox:** Seluruh transaksi pembayaran menggunakan URL & Client Key Sandbox.
- **Fulfillment Simulasi (`MockTopUpProvider`):** Backend menyertakan metadata `is_simulated` (`boolean`) dan `environment` (`"demo" | null`) pada `OrderResource`, `AdminOrderResource` (`top_up_transaction`), dan `AdminTopUpResource`.
- **Aturan Ketat `isSimulatedTopUp()`:** Helper frontend di [`src/features/orders/utils/order-display.ts`](src/features/orders/utils/order-display.ts) hanya mengembalikan `true` jika `item?.is_simulated === true`. Nilai `environment === 'demo'` tanpa `is_simulated === true` maupun transaksi historis tanpa metadata tetap diperlakukan sebagai non-simulasi (`false`).
- **Badge & Notice `Simulasi Demo`:** Ditampilkan pada `OrderCard`, `OrderStatusBreakdown`, `/orders/[id]`, `AdminOrdersTable`, `AdminOrderDetailModal`, `AdminTopUpsTable`, dan `AdminTopUpDetailModal` hanya ketika `is_simulated === true`.
- **Pemisahan Status:** Status Pembayaran (`Lunas` / `PAID`) selalu ditampilkan terpisah dari Status Top-Up (`Mengirim Item`, `Memverifikasi Provider`, `Top-Up Berhasil`, atau `Top-Up Gagal`) sehingga `PAID` tidak pernah dianggap otomatis `SUCCESS`.
- **Steam Wallet:** Baik pada mode simulasi maupun non-simulasi, UI tidak mengklaim bahwa kode voucher PIN/SN telah diterbitkan.

---

## G. Daftar Route Aktual

Terverifikasi langsung dari struktur [`src/app/`](src/app):

### Customer & Public Routes (12 Routes)

Halaman utama, game, checkout, pembayaran, riwayat order, dan profil berada pada route group `src/app/(customer)/`, sementara auth & verifikasi email berada langsung di `src/app/`:

| Route | Fungsi |
| --- | --- |
| `/` | Halaman utama (hero `GAMEVO STORE` & `FloatingGameLogos`) serta katalog game |
| `/games/[slug]` | Detail game, daftar produk, & filter |
| `/login` | Login pengguna & admin |
| `/register` | Registrasi akun customer baru |
| `/verify-email` | Konfirmasi verifikasi email dari tautan signed backend |
| `/forgot-password` | Permintaan tautan reset password |
| `/reset-password` | Set ulang password dari tautan email |
| `/checkout` | Pengisian akun game & konfirmasi buat order |
| `/payment/[orderId]` | Pembayaran order via Midtrans Snap Sandbox, countdown, & opsi batal |
| `/orders` | Riwayat pesanan customer |
| `/orders/[id]` | Detail transaksi, breakdown status, countdown/pembatalan, & timeline order |
| `/profile` | Pengaturan profil, status/resend verifikasi email, & ganti password customer |

### Admin Routes (`/admin/*`)

| Route | Fungsi |
| --- | --- |
| `/admin` | Dashboard analitik & perhatian rekonsiliasi |
| `/admin/games` | Manajemen Game (CRUD + toggle status) |
| `/admin/products` | Manajemen Product (CRUD + toggle status) |
| `/admin/orders` | Monitoring Orders (read-only + detail modal) |
| `/admin/payments` | Monitoring Payments (read-only + detail modal) |
| `/admin/top-ups` | Monitoring Top-Up Transactions (read-only + detail modal) |
| `/admin/users` | Monitoring Users (read-only + detail modal) |
| `/admin/audit-logs` | Monitoring Audit Logs Admin (read-only + detail modal) |

---

## H. Testing & CI

Berdasarkan [`package.json`](package.json) dan [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

```bash
# 1. Generate route types Next.js (diperlukan sebelum tsc --noEmit pada runner bersih)
pnpm exec next typegen

# 2. TypeScript type check
pnpm exec tsc --noEmit

# 3. ESLint check
pnpm lint

# 4. Unit tests (14 test files — Node.js built-in test runner dengan experimental strip-types + alias hook)
node --experimental-strip-types \
  --import "data:text/javascript,import { registerHooks } from 'node:module'; import { existsSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; registerHooks({ resolve(specifier, ctx, next) { if (specifier.startsWith('@/')) { const base = resolve('src', specifier.slice(2)); for (const candidate of [base + '.ts', base + '.tsx', base + '/index.ts', base]) { if (existsSync(candidate)) return next(pathToFileURL(candidate).href, ctx); } } return next(specifier, ctx); } });" \
  --test \
  src/features/admin/audit-logs/__tests__/admin-audit-logs.test.ts \
  src/features/admin/games/__tests__/admin-games.test.ts \
  src/features/admin/orders/__tests__/admin-orders.test.ts \
  src/features/admin/payments/__tests__/admin-payments.test.ts \
  src/features/admin/products/__tests__/admin-products.test.ts \
  src/features/admin/top-ups/__tests__/admin-top-ups.test.ts \
  src/features/admin/users/__tests__/admin-users.test.ts \
  src/features/admin/__tests__/admin-dashboard.test.ts \
  src/features/auth/__tests__/email-verification.test.ts \
  src/features/catalog/__tests__/catalog-metadata.test.ts \
  src/features/orders/__tests__/order-expiration-cancellation.test.ts \
  src/features/orders/__tests__/order-phase-4-6.test.ts \
  src/features/payments/__tests__/payment-phase-4-6.test.ts \
  src/lib/__tests__/security-headers.test.ts

# 5. Production build (membutuhkan akses jaringan ke Google Fonts untuk font Geist)
pnpm build
```

**Catatan Cakupan Testing:** Suite unit test menggunakan `node:test` untuk menguji service, query keys/params, skema Zod, helper status & simulasi, loader Midtrans, dan security headers. Proyek **tidak** menyertakan React DOM component rendering test maupun automated browser E2E test di CI.

---

## I. Keterbatasan yang Diketahui

1. **Validasi akun game di backend masih stub:** Belum memverifikasi UID/nickname akun langsung ke server publisher game.
2. **Fulfillment adalah simulasi Mock Provider:** Tidak ada item game nyata yang masuk ke akun pelanggan.
3. **Tidak ada pengiriman voucher Steam Wallet nyata:** Tidak tersedia PIN/SN voucher pada transaksi Steam Wallet.
4. **IAK belum terhubung ke fulfillment:** Hanya disiapkan di backend sebagai fondasi integrasi masa depan.
5. **Pembayaran hanya Midtrans Sandbox:** Bukan jalur pembayaran produksi.
6. **CSP masih dalam mode `Content-Security-Policy-Report-Only`:** Belum beralih ke mode enforcing.
7. **Automated browser E2E di CI belum tersedia:** Alur email verification (Mailpit), countdown/cancel order, dan responsivitas hero `GAMEVO STORE` telah diverifikasi secara lokal via browser, namun proyek belum menjalankan suite browser E2E otomatis di CI maupun pengujian seluruh variasi skenario interaktif Midtrans Snap.

---

## J. Indeks Dokumentasi

- [Design Guide](docs/design.md) — Aturan visual, tipografi, dan copywriting UI/UX.
- [Frontend Requirements (Historical MVP Spec)](docs/frontend-requirements.md) — Catatan spesifikasi awal frontend (sebagian cakupan awal sudah terlampaui oleh implementasi Admin Panel & auto-polling).
- [Game Thumbnail Sources](public/images/games/SOURCES.md) — Atribusi sumber resmi 20 aset thumbnail katalog game.
- [Hero Floating Logos Sources](public/images/hero-logos/SOURCES.md) — Atribusi sumber resmi 11 aset logo SVG/PNG animasi hero `FloatingGameLogos`.
