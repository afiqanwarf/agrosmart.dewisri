# AgroSmart Frontend (React + TypeScript + Vite)

## Cara menjalankan
0. (Foto) lihat src/assets/images/photos/README.txt
1. Install Node.js 18+ dari nodejs.org
2. Buka folder ini di VS Code → Terminal → New Terminal
3. `npm install`
4. `npm run dev` lalu buka http://localhost:5173
5. Tekan F12 → ikon device toolbar untuk melihat tampilan HP (navbar bawah). Layar ≥1024px = sidebar.

## Struktur
- `src/assets/images/`  → taruh logo & foto (ganti placeholder di `components/ui/Thumb.tsx`)
- `src/components/layout/` → Layout, Sidebar (laptop), BottomNav (HP), Topbar
- `src/components/ui/`  → komponen kecil yang dipakai ulang
- `src/pages/`          → satu file per halaman
- `src/data/mock.ts`    → data dummy (nanti diganti API Express)
- `src/styles/global.css` → seluruh style + warna (variabel di :root)
- `src/types/`          → tipe TypeScript

## Langkah berikutnya
Diagnosis AI: di `pages/Diagnosis.tsx` ada fungsi `handleAnalyze` — nanti panggil `POST /api/diagnosis` (Express) yang meneruskan foto ke model AI.

## Buka di HP
Jalankan `npm run dev`, lalu buka alamat **Network** (mis. http://192.168.1.5:5173) di HP. HP & laptop harus 1 WiFi.
