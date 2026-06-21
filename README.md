# Undangan Engine

Platform undangan pernikahan digital multi-tenant untuk agensi. Satu codebase, banyak klien.

## Tech Stack

- **Next.js 14+** (App Router, TypeScript strict)
- **Supabase** (Postgres + Realtime)
- **Tailwind CSS** + **Framer Motion**
- **Deploy target**: Vercel

## Setup

### 1. Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka SQL Editor, paste seluruh isi `schema.sql`, jalankan
3. Pastikan Realtime sudah aktif untuk tabel `wishes` (cek di Database → Replication)
4. Catat URL project dan kedua API key (anon + service role)

### 2. Environment Variables

Salin `.env.local.example` ke `.env.local` dan isi: