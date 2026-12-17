import PageHeader from "../components/ui/PageHeader";

const faqs = [
  { q: "Bagaimana cara mendiagnosis tanaman?", a: "Buka Diagnosis (tombol hijau di tengah), foto daun yang sakit dari dekat dengan cahaya cukup, lalu tekan Analisis Sekarang." },
  { q: "Seberapa akurat hasil diagnosis?", a: "Hasil dari AI adalah saran awal. Jika ragu atau tanaman makin parah, tanyakan ke anggota KWT atau penyuluh pertanian." },
  { q: "Bagaimana mengatur tanaman saya?", a: "Buka Akun lalu Tanaman Saya untuk menambah atau menghapus tanaman. Jadwal perawatan dan saran penyiraman mengikuti daftar itu." },
  { q: "Dari mana data cuaca berasal?", a: "Prakiraan cuaca bersumber dari BMKG untuk wilayah Patikraja." },
  { q: "Siapa yang bisa bergabung di komunitas?", a: "Komunitas ini untuk anggota KWT Dewi Sri Patikraja." },
];

export default function Help() {
  return (
    <div className="page narrow">
      <PageHeader title="Bantuan & FAQ" />
      {faqs.map((f) => (
        <details key={f.q} className="card faq">
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}