<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/header/gradient.svg?title=NOCAP.AI&subtitle=See%20beyond%20the%20likes%20with%20AI&logo=nextdotjs&mode=dark&theme=zinc" />
    <img alt="NOCAP.AI" src="https://shieldcn.dev/header/gradient.svg?title=NOCAP.AI&subtitle=See%20beyond%20the%20likes%20with%20AI&logo=nextdotjs&mode=light&theme=zinc" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/nopal72/nocap.ai-FE/stargazers">
    <img src="https://shieldcn.dev/github/stars/nopal72/nocap.ai-FE.svg?variant=secondary" alt="GitHub stars" />
  </a>
  <a href="https://github.com/nopal72/nocap.ai-FE/commits/main">
    <img src="https://shieldcn.dev/github/last-commit/nopal72/nocap.ai-FE.svg?variant=secondary" alt="Last commit" />
  </a>
  <a href="https://nextjs.org">
    <img src="https://shieldcn.dev/badge/Next.js-16-000000.svg?variant=branded&logo=nextdotjs&logoColor=white" alt="Next.js" />
  </a>
  <a href="https://www.typescriptlang.org">
    <img src="https://shieldcn.dev/badge/TypeScript-TS-3178C6.svg?variant=branded&logo=typescript&logoColor=white" alt="TypeScript" />
  </a>
  <a href="https://tailwindcss.com">
    <img src="https://shieldcn.dev/badge/Tailwind-CSS-06B6D4.svg?variant=branded&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  </a>
  <a href="https://nocap-ai-ten.vercel.app/">
    <img src="https://shieldcn.dev/badge/demo-live-22c55e.svg?variant=branded&logo=vercel&logoColor=white" alt="Live demo" />
  </a>
  <a href="https://github.com/nopal72/nocap.ai-FE/blob/main/LICENSE">
    <img src="https://shieldcn.dev/github/license/nopal72/nocap.ai-FE.svg?variant=secondary" alt="License" />
  </a>
</p>

## Tentang

**NOCAP.AI** adalah platform berbasis web yang memanfaatkan kecerdasan buatan (AI) untuk menganalisis konten media sosial. Aplikasi ini membantu kamu mendapatkan wawasan lebih dalam dari foto dan caption, memprediksi engagement, serta memberi rekomendasi agar performa konten lebih maksimal.

**Live Demo:** [nocap-ai-ten.vercel.app](https://nocap-ai-ten.vercel.app/)

---

## ✨ Fitur Utama

- **Dual Core Engine**
  - **AI Copywriter**: Menghasilkan caption menarik secara instan berbasis analisis psikologis untuk mendorong interaksi.
  - **Predictive Analytics**: Memprediksi jangkauan (reach) dan skor viralitas konten sebelum dipublikasikan.
- **Analisis Media**: Unggah gambar (JPG/PNG), lalu biarkan AI menganalisis objek, konteks visual, dan sinyal sentimen.
- **Output Siap Pakai**: Dapatkan draft caption, rekomendasi hashtag, dan estimasi skor viralitas yang bisa langsung digunakan.
- **Autentikasi Pengguna**: Akses halaman analisis (dashboard) melalui sistem login.
- **Desain Responsif**: Tampilan nyaman di desktop maupun mobile.
- **Latar Belakang Interaktif**: Efek partikel dinamis untuk pengalaman visual yang lebih hidup.

---

## 🚀 Teknologi

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Bahasa**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Font**: Geist Sans & Geist Mono
- **Ikon**: Lucide React
- **Animasi**: Canvas API kustom untuk efek partikel
- **State (sederhana)**: React Hooks (`useState`, `useEffect`)
- **Autentikasi**: Better Auth dengan session cookie HttpOnly lewat BFF proxy; BFF memutar ulang session token sebagai `Authorization: Bearer` sesuai kontrak API
- **HTTP Client**: Axios
- **API Mocking (Development)**: MSW (Mock Service Worker)

### Struktur Singkat

```text
src/
├── app/                 # Routing, layout, dan komposisi halaman (_components)
├── components/          # Komponen shared (ui, feedback)
├── config/              # Validasi environment
├── features/            # Domain: auth, generate, history (api, components, hooks, types)
├── hooks/               # Hook lintas feature
├── lib/                 # API client, BFF proxy, DAL, utils
└── testing/             # MSW handlers dan provider
```

Alur import satu arah: `shared → features → app`. Tidak ada barrel `index.ts`, dan tidak ada import antar-feature.

---

## 🛠️ Menjalankan Proyek Secara Lokal

### Prasyarat

Pastikan sudah terpasang:

- Node.js v24 atau lebih baru
- npm 11 (repo menggunakan `package-lock.json`)

### Instalasi

1. **Clone repositori**

   ```bash
   git clone https://github.com/nopal72/nocap.ai-FE.git
   cd nocap.ai-FE
   ```

2. **Instal dependensi**

   ```bash
   npm install
   ```

3. **Siapkan environment**

   ```bash
   cp .env.example .env.local
   ```

   Isi `BACKEND_URL` dan `NEXT_PUBLIC_BASE_URL` sesuai URL backend. Jangan commit `.env.local`.

### Menjalankan Server Pengembangan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

### Skrip

```bash
npm run dev          # development
npm run build        # production build
npm run start        # jalankan hasil build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run format       # Prettier (tulis)
npm run format:check # Prettier (cek)
```

Proyek ini menggunakan [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) untuk mengoptimalkan dan memuat font [Geist](https://vercel.com/font).

---

## 📚 Referensi

- [Dokumentasi Next.js](https://nextjs.org/docs)
- [Belajar Next.js (Tutorial interaktif)](https://nextjs.org/learn)
- [Repositori Next.js di GitHub](https://github.com/vercel/next.js)

---

## 🚢 Deploy

Cara paling mudah deploy aplikasi Next.js adalah memakai [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme). Lihat juga [dokumentasi deployment Next.js](https://nextjs.org/docs/app/building-your-application/deploying).