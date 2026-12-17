# AgroSmart Backend (Node.js + Express + MySQL)

## Struktur
```
agrosmart-backend/
├── database/        schema.sql (tabel), seed.sql (data awal)
├── scripts/         setup-db.js, demo-user.js
└── src/
    ├── config/      env.js (baca .env), db.js (koneksi MySQL)
    ├── routes/      daftar alamat API
    ├── controllers/ logika tiap alamat API
    ├── models/      perintah SQL
    ├── middleware/  penjaga login, batas percobaan, penanganan error
    ├── utils/       fungsi bantu kecil
    ├── app.js       pengaturan Express
    └── server.js    titik mulai
```
Alur satu permintaan: route -> controller -> model -> MySQL.

## Cara menjalankan
1. Buka XAMPP, tekan Start pada **MySQL**.
2. Salin `.env.example` menjadi `.env`.
3. `npm install`
4. `npm run secret`  -> salin hasilnya ke JWT_SECRET di `.env`
5. `npm run db:setup`  (membuat database + tabel)
6. `npm run db:demo`   (opsional: akun contoh 081234567890 / 123456)
7. `npm run dev`
8. Buka http://localhost:4000/api/health -> harus tampil status ok.

## Endpoint
| Method | Alamat | Isi |
|---|---|---|
| GET | /api/health | cek server & database |
| POST | /api/auth/register | name, phone, password, inviteCode |
| POST | /api/auth/login | phone, password |
| GET | /api/auth/me | butuh header Authorization: Bearer <token> |
| GET | /api/discussions | ?tag= &q= &sort=new/popular &limit= &offset= |
| POST | /api/discussions | text, tag (opsional) |
| GET | /api/discussions/:id | detail + daftar komentar |
| DELETE | /api/discussions/:id | pemilik atau pengurus |
| POST | /api/discussions/:id/like | toggle suka |
| POST | /api/discussions/:id/save | toggle simpan |
| POST | /api/discussions/:id/comments | text |
| DELETE | /api/discussions/:id/comments/:commentId | pemilik atau pengurus |

| GET | /api/articles | ?tag= &q= &sort=popular/new &favorites=1 &limit= &offset= |
| GET | /api/articles/:id | isi artikel (dihitung dibaca, sekali per anggota) |
| POST | /api/articles/:id/favorite | toggle favorit |
| GET | /api/plants | daftar tanaman |
| GET | /api/plants/mine | tanaman milikku + catatan perawatan |
| PUT/DELETE | /api/plants/mine/:plantId | tambah / hapus tanaman |
| PUT/DELETE | /api/plants/mine/:plantId/tasks/:taskId | tandai / batalkan tugas (pupuk, hama, gulma) |
| GET | /api/stats | jumlah artikel dibaca, diskusi, tanaman |

| POST | /api/diagnoses/analyze | image + thumb (JPEG data URL, dikompres di browser) -> hasil AI |
| GET | /api/diagnoses | riwayat yang disimpan |
| GET/DELETE | /api/diagnoses/:id | detail / hapus |
| POST | /api/diagnoses/:id/save | simpan ke riwayat |
| GET/POST | /api/care-plans | rencana perawatan penyakit / mulai dari diagnosis |
| DELETE | /api/care-plans/:id | hentikan |
| PUT/DELETE | /api/care-plans/:id/steps/:stepId | centang / batalkan langkah |

Semua alamat kecuali /health dan /auth butuh login.

## Diagnosis AI (Gemini)
1. Buat API key di https://aistudio.google.com/apikey, isi GEMINI_API_KEY di `.env`.
2. `npm run gemini:check` -> memastikan kunci & nama model (GEMINI_MODEL) bekerja.
3. Tanpa kunci / tanpa kuota: `npm run mock:gemini` menjalankan Gemini palsu untuk uji tampilan
   (isi GEMINI_API_BASE=http://localhost:4010/v1beta di `.env`).
Jika model utama sibuk (503), kuota penuh (429), atau tidak ada (404), server otomatis mencoba GEMINI_FALLBACK_MODELS.
Catatan: pada tier gratis, isi permintaan (termasuk foto) dapat dipakai Google untuk meningkatkan produknya.

## Menambah artikel
Sementara lewat phpMyAdmin (tabel `articles`). Isi `content`: pisahkan paragraf dengan baris kosong,
"## Judul" untuk subjudul, baris berawalan "- " untuk daftar. Layar khusus pengurus menyusul.
