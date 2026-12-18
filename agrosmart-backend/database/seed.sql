-- Data awal tanaman & kode undangan. Pilih database tujuan terlebih dulu sebelum import.
-- Kode undangan contoh. Ganti dengan kode rahasia dari pengurus sebelum dipakai sungguhan.
INSERT IGNORE INTO invite_codes (code) VALUES ('DEWISRI');

-- Daftar tanaman. Jadwal bersifat UMUM; sesuaikan dengan saran penyuluh pertanian / pengurus KWT.
INSERT IGNORE INTO plants (id, name, icon, color, base_water, fertilize_every, pest_check_every, tip) VALUES
('cabai',    'Cabai',          'flame',  '#e0523a', 1, 14, 3, 'Saat musim hujan, pastikan drainase baik agar akar tidak busuk.'),
('tomat',    'Tomat',          'cherry', '#d9363e', 1, 14, 3, 'Siram di pangkal batang, hindari membasahi daun agar tidak mudah berjamur.'),
('terong',   'Terong',         'sprout', '#7b4fa8', 1, 14, 4, 'Beri ajir saat tanaman mulai berbuah.'),
('kangkung', 'Kangkung',       'leaf',   '#2f8f4e', 2, 10, 3, 'Butuh air cukup, jangan biarkan tanah kering.'),
('sawi',     'Sawi',           'leaf',   '#5aa02c', 2, 10, 3, 'Panen sebelum berbunga agar daun tidak pahit.'),
('selada',   'Selada',         'salad',  '#7bb661', 2, 10, 3, 'Hindari terik matahari siang hari.'),
('bayam',    'Bayam',          'leaf',   '#1f7a3c', 2, 10, 3, 'Tanah harus selalu lembap, tapi tidak tergenang.'),
('wortel',   'Wortel',         'carrot', '#f08a24', 1, 14, 5, 'Gunakan tanah gembur agar umbi tumbuh lurus.'),
('kacang',   'Kacang Panjang', 'bean',   '#8aa328', 1, 14, 4, 'Sediakan lanjaran (rambatan) sejak awal.'),
('jagung',   'Jagung',         'wheat',  '#e0b020', 1, 14, 5, 'Butuh sinar matahari penuh dan penyiraman teratur saat berbunga.'),
('timun',    'Timun',          'sprout', '#3f9f5f', 2, 10, 3, 'Siram rutin, kekurangan air membuat buah pahit.'),
('pisang',   'Pisang',         'banana', '#e0a800', 1, 30, 7, 'Pangkas anakan berlebih agar buah lebih besar.');
