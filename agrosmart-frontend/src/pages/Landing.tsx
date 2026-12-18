import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CloudSun,
  Download,
  Leaf,
  MapPin,
  Menu,
  Minus,
  Plus,
  ScanLine,
  Smartphone,
  Sprout,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/images/Logo Agrosmart.svg";
import PlantIcon from "../components/ui/PlantIcon";
import { getPhoto } from "../components/ui/photos";
import { useToast } from "../components/ui/Toast";
import type { PlantInfo } from "../data/plants";

import { usePwaInstall } from "../hooks/usePwaInstall";

const HARVESTS: Array<{ id: string; name: string; photo: string; cycle: string; note: string; plant: PlantInfo }> = [
  {
    id: "cabai",
    name: "Cabai Rawit & Merah",
    photo: "chili",
    cycle: "Panen ±75–85 HST",
    note: "Komoditas unggulan kebun kelompok dan pekarangan anggota dengan pemantauan bercak daun & kutu daun.",
    plant: { id: "cabai", name: "Cabai", icon: "flame", color: "#e0523a", baseWater: 1, fertilizeEvery: 14, pestCheckEvery: 3, tip: "" },
  },
  {
    id: "tomat",
    name: "Tomat Sayur Polybag",
    photo: "tomato",
    cycle: "Panen ±60–70 HST",
    note: "Dibudidayakan di polybag dengan ajir bambu dan jadwal siram pangkal batang untuk cegah jamur.",
    plant: { id: "tomat", name: "Tomat", icon: "cherry", color: "#d9363e", baseWater: 1, fertilizeEvery: 14, pestCheckEvery: 3, tip: "" },
  },
  {
    id: "sayuran",
    name: "Kangkung, Sawi & Bayam",
    photo: "leaf",
    cycle: "Panen cepat ±25–30 HST",
    note: "Sayuran daun harian warga Patikraja dengan panen bergilir mingguan tanpa pestisida kimia berlebih.",
    plant: { id: "kangkung", name: "Kangkung", icon: "leaf", color: "#2f8f4e", baseWater: 2, fertilizeEvery: 10, pestCheckEvery: 3, tip: "" },
  },
  {
    id: "hidroponik",
    name: "Selada & Sayur Hidroponik",
    photo: "hydro",
    cycle: "Panen ±35–40 HST",
    note: "Sistem tanam hemat air di lahan pekarangan sempit yang bersih dan mudah dipantau nutrisinya.",
    plant: { id: "selada", name: "Selada", icon: "salad", color: "#7bb661", baseWater: 2, fertilizeEvery: 10, pestCheckEvery: 3, tip: "" },
  },
];

const EDU_PREVIEWS = [
  {
    id: "e1",
    tag: "Tips",
    photo: "chili",
    readMinutes: 4,
    title: "Tips Merawat Tanaman Cabai di Musim Hujan",
    summary: "Langkah sederhana menjaga drainase polybag dan mengurangi kelembapan agar cabai bebas jamur.",
    body: [
      "Pastikan lubang pembuangan polybag tidak tersumbat tanah agar akar cabai tidak tergenang saat hujan lebat.",
      "Pangkas daun bagian bawah yang menyentuh tanah dan atur jarak tanam supaya sirkulasi udara tetap lancar.",
      "Cek daun serta buah tiap 2–3 hari dan tunda pemupukan saat hujan deras agar nutrisi tidak hanyut.",
    ],
  },
  {
    id: "e2",
    tag: "Artikel",
    photo: "leaf",
    readMinutes: 6,
    title: "Mengenal Ciri Penyakit Daun pada Tanaman Sayur",
    summary: "Kenali bercak cokelat, tepung putih, dan daun menguning sejak dini sebelum menular.",
    body: [
      "Bercak bulat berwarna cokelat atau hitam dengan tepi kuning sering menjadi tanda awal infeksi jamur daun.",
      "Petik daun sakit dan buang jauh dari kebun (jangan dijadikan kompos), serta siram di pangkal batang, bukan membasahi daun.",
      "Gunakan fitur Diagnosis Foto AI di AgroSmart untuk melihat kemungkinan penyakit dan jadwal pemulihannya.",
    ],
  },
  {
    id: "e3",
    tag: "Tutorial",
    photo: "soil",
    readMinutes: 3,
    title: "Cara Mengukur Kelembapan & pH Tanah Kebun",
    summary: "Panduan praktis memakai soil tester sebelum menyiram dan memberi pupuk pada tanaman pekarangan.",
    body: [
      "Bersihkan ujung alat sebelum ditancapkan ke tanah dekat area perakaran, hindari menyentuh batu atau kerikil.",
      "Tunggu beberapa detik hingga jarum/angka stabil lalu ukur di 2–3 titik berbeda agar mendapat rata-rata yang pas.",
      "Sebagian besar sayuran daun tumbuh optimal pada pH tanah agak asam hingga netral (sekitar 6,0–7,0).",
    ],
  },
];

const TESTIMONIALS = [
  {
    name: "Ibu Sari",
    role: "Ketua Kelompok · KWT Dewi Sri",
    text: "Dulu kalau daun cabai keriting atau bercak, kami bingung cari penyebabnya. Sekarang tinggal foto lewat AgroSmart langsung keluar langkah perawatannya.",
  },
  {
    name: "Ibu Wati",
    role: "Anggota Kebun Pekarangan",
    text: "Jadwal siram dan cek hama di HP sangat membantu ibu-ibu yang punya banyak polybag. Tinggal centang tugas harian biar tidak terlewat.",
  },
  {
    name: "Pak Joko",
    role: "Pendamping Kebun Patikraja",
    text: "Prakiraan cuaca lokalnya membantu menentukan waktu penyemprotan dan pemupukan, ditambah bisa dipasang langsung ke layar HP tanpa Play Store.",
  },
];

const FAQS = [
  {
    q: "Apakah AgroSmart Dewi Sri gratis digunakan?",
    a: "Ya, seluruh fitur utama—mulai dari Diagnosis Penyakit Tanaman AI, cuaca pertanian Patikraja, jadwal perawatan berkala, hingga edukasi—dapat dipakai secara gratis setelah mendaftar akun.",
  },
  {
    q: "Bagaimana cara kerja Diagnosis Penyakit AI?",
    a: "Cukup unggah atau ambil foto daun/batang tanaman yang bermasalah lalu pilih jenis tanamannya. AI akan menganalisis gejala dan langsung membuatkan rencana perawatan harian.",
  },
  {
    q: "Apakah harus download dari Play Store atau App Store?",
    a: "Tidak perlu. AgroSmart menggunakan teknologi PWA (Progressive Web App), sehingga bisa langsung di-install menjadi ikon aplikasi di layar utama HP Android, iPhone, maupun laptop.",
  },
  {
    q: "Apa saja yang bisa dipantau setelah login?",
    a: "Anda bisa menyimpan daftar tanaman di kebun, mencatat progres perawatan rutin & pemulihan penyakit, membaca seluruh artikel dan video edukasi, serta berdiskusi bersama anggota KWT Dewi Sri.",
  },
];

export default function Landing() {
  const toast = useToast();
  const pwa = usePwaInstall();

  const [menuOpen, setMenuOpen] = useState(false);
  const [eduFilter, setEduFilter] = useState<"Semua" | "Tips" | "Artikel" | "Tutorial">("Semua");
  const [activeEdu, setActiveEdu] = useState<(typeof EDU_PREVIEWS)[number] | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  // Animasi muncul halus saat section masuk layar tanpa membuat web berat
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".lp-reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const handleInstall = async () => {
    if (pwa.installed) {
      toast("AgroSmart sudah terpasang di perangkat ini.");
      return;
    }
    const res = await pwa.triggerInstall();
    if (res === "accepted") {
      toast("AgroSmart berhasil dipasang ke perangkat!");
    } else if (res === "manual") {
      setShowInstallGuide((v) => !v);
    }
  };

  const filteredEdu = eduFilter === "Semua" ? EDU_PREVIEWS : EDU_PREVIEWS.filter((e) => e.tag === eduFilter);
  const bannerPhoto = getPhoto("hero");
  const leafPhoto = getPhoto("leaf");

  return (
    <div className="lp-page">
      {/* Navigasi atas */}
      <header className="lp-nav-wrap">
        <nav className="lp-nav" aria-label="Navigasi utama">
          <a href="#beranda" className="lp-logo-link">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="lp-logo" />
          </a>

          <div className="lp-nav-links">
            <a href="#beranda">Beranda</a>
            <a href="#keunggulan">Keunggulan</a>
            <a href="#panen">KWT &amp; Panen</a>
            <a href="#edukasi">Edukasi</a>
            <a href="#faq">FAQ</a>
          </div>

          <div className="lp-nav-actions">
            <Link to="/masuk" className="lp-btn-ghost">Masuk</Link>
            <Link to="/daftar" className="lp-btn-dark">
              <span>Mulai Sekarang</span>
              <span className="lp-arrow-badge"><ArrowUpRight size={14} /></span>
            </Link>
            <button
              type="button"
              className="lp-menu-toggle"
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="lp-mobile-menu">
            <a href="#beranda" onClick={() => setMenuOpen(false)}>Beranda</a>
            <a href="#keunggulan" onClick={() => setMenuOpen(false)}>Keunggulan</a>
            <a href="#panen" onClick={() => setMenuOpen(false)}>KWT &amp; Hasil Panen</a>
            <a href="#edukasi" onClick={() => setMenuOpen(false)}>Edukasi Pertanian</a>
            <a href="#pwa" onClick={() => setMenuOpen(false)}>Pasang Aplikasi (PWA)</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <div className="lp-mobile-cta">
              <Link to="/masuk" className="btn-outline full" onClick={() => setMenuOpen(false)}>Masuk Akun</Link>
              <Link to="/daftar" className="btn-green full" onClick={() => setMenuOpen(false)}>Daftar Sekarang</Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero dengan motif kontur organik */}
      <section id="beranda" className="lp-hero">
        <div className="lp-contour" aria-hidden="true" />
        <div className="lp-hero-inner">
          <a href="#pwa" className="lp-hero-pill">
            <span className="lp-pill-tag">PWA</span>
            <span>KWT Dewi Sri Patikraja · Bisa dipasang di HP</span>
            <ArrowRight size={13} />
          </a>

          <h1 className="lp-hero-title">
            Pertanian Cerdas,<br />Panen Berkualitas
          </h1>

          <p className="lp-hero-sub">
            Mendampingi petani dan anggota KWT Dewi Sri Patikraja merawat tanaman dengan Diagnosis Penyakit AI,
            cuaca pertanian realtime, dan jadwal perawatan berkala dalam satu website.
          </p>

          <div className="lp-hero-actions">
            <Link to="/daftar" className="lp-btn-primary">
              <span>Mulai Sekarang</span>
              <span className="lp-arrow-badge light"><ArrowUpRight size={15} /></span>
            </Link>
            <Link to="/masuk" className="lp-btn-outline">
              <span>Masuk ke Beranda</span>
              <span className="lp-arrow-badge green"><ArrowUpRight size={15} /></span>
            </Link>
            <button type="button" className="lp-btn-soft" onClick={handleInstall}>
              <Download size={16} />
              <span>{pwa.installed ? "Aplikasi Terpasang" : "Install ke HP"}</span>
            </button>
          </div>

          {showInstallGuide && (
            <div className="lp-install-hint" role="region" aria-label="Panduan pasang aplikasi">
              <b>Cara Pasang AgroSmart ke Layar Utama HP:</b>
              <span>
                {pwa.isIos
                  ? "Di Safari iPhone: ketuk ikon Bagikan (Share) di bawah -> pilih 'Tambah ke Layar Utama'."
                  : "Di Chrome Android: ketuk ikon titik tiga (⋮) di pojok kanan atas -> pilih 'Tambahkan ke layar utama' atau 'Install aplikasi'."}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Bento Grid Keunggulan */}
      <section id="keunggulan" className="lp-section lp-reveal">
        <div className="lp-kicker">Fitur Utama</div>
        <h2 className="lp-h2">Mengapa <em>AgroSmart Dewi Sri?</em></h2>

        <div className="lp-bento">
          {/* Kartu 1: Lime */}
          <div className="lp-bento-card lp-bento-lime">
            <div className="lp-bento-graphic" aria-hidden="true">
              <div className="lp-24-badge">
                <ScanLine size={24} />
                <span>AI 24/7</span>
              </div>
            </div>
            <div>
              <h3>Diagnosis Penyakit AI</h3>
              <p>Foto daun atau batang tanaman yang bermasalah dan dapatkan analisis serta saran perawatan instan kapan saja.</p>
            </div>
          </div>

          {/* Kartu 2: Soft Organik */}
          <div className="lp-bento-card lp-bento-soft lp-bento-organic">
            <div className="lp-organic-stamp" aria-hidden="true">
              <Leaf size={26} />
              <span>RAMAH ALAMI</span>
            </div>
            <div>
              <h3>Fokus Perawatan Aman</h3>
              <p>Rekomendasi penanganan hama dan penyakit terstruktur yang ramah lingkungan untuk kebun pekarangan.</p>
            </div>
          </div>

          {/* Kartu 3: Tall Deep Green (span 2 baris di desktop) */}
          <div className="lp-bento-card lp-bento-dark">
            <div className="lp-dark-emblem" aria-hidden="true">
              <div className="lp-orbit-ring">
                <Sprout size={54} strokeWidth={1.7} />
              </div>
            </div>
            <div>
              <h3>Perawatan Berkelanjutan</h3>
              <p>
                Jadwal penyiraman, pemupukan, dan pemulihan penyakit dihitung otomatis agar anggota KWT tidak
                melewatkan perawatan harian dan hasil panen tetap terjaga.
              </p>
            </div>
          </div>

          {/* Kartu 4: Wide Soft Teknologi */}
          <div className="lp-bento-card lp-bento-soft lp-bento-wide">
            <div className="lp-wide-copy">
              <h3>Cuaca Lokal &amp; Pantauan Kebun</h3>
              <p>
                Prakiraan cuaca Kecamatan Patikraja secara realtime untuk membantu menentukan waktu penyiraman,
                pemupukan, dan pencegahan jamur di musim hujan.
              </p>
            </div>
            <div className="lp-wide-art" aria-hidden="true">
              <div className="lp-weather-orb">
                <CloudSun size={38} />
                <span>28°C · Patikraja</span>
              </div>
            </div>
          </div>

          {/* Kartu 5: Foto Tanaman */}
          <div className="lp-bento-card lp-bento-photo">
            {leafPhoto ? (
              <img src={leafPhoto} alt="Daun tanaman kebun KWT Dewi Sri" />
            ) : (
              <div className="lp-photo-fallback"><Leaf size={36} /></div>
            )}
            <span className="lp-photo-caption">Pemantauan Daun Realistis</span>
          </div>
        </div>
      </section>

      {/* Mengenal KWT Dewi Sri & Hasil Panen */}
      <section id="panen" className="lp-section lp-reveal">
        <div className="lp-statement">
          <div className="lp-kicker"><MapPin size={12} /> Patikraja, Banyumas</div>
          <p className="lp-statement-text">
            Mendukung <strong>Kelompok Wanita Tani (KWT) Dewi Sri Patikraja</strong> dalam memberdayakan kebun
            kelompok dan pekarangan rumah warga. Kami menggabungkan <span>kearifan lokal bertani</span> dengan
            teknologi AI untuk <span>menekan risiko gagal panen</span> dan menjaga kualitas sayur keluarga.
          </p>
        </div>

        <div className="lp-subhead">
          <div>
            <div className="lp-kicker">Kebun Kelompok</div>
            <h2 className="lp-h2">Hasil Panen &amp; Komoditas</h2>
          </div>
          <Link to="/daftar" className="lp-inline-link">Kelola tanaman Anda <ArrowRight size={15} /></Link>
        </div>

        <div className="lp-harvest-grid">
          {HARVESTS.map((h) => {
            const pic = getPhoto(h.photo);
            return (
              <article key={h.id} className="lp-harvest-card">
                <div className="lp-harvest-thumb">
                  {pic && <img src={pic} alt={h.name} loading="lazy" />}
                  <span className="lp-harvest-badge">{h.cycle}</span>
                </div>
                <div className="lp-harvest-body">
                  <div className="lp-harvest-title">
                    <PlantIcon plant={h.plant} size={32} />
                    <h3>{h.name}</h3>
                  </div>
                  <p>{h.note}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Edukasi Pertanian Terbuka */}
      <section id="edukasi" className="lp-section lp-reveal">
        <div className="lp-subhead">
          <div>
            <div className="lp-kicker">Edukasi Terbuka</div>
            <h2 className="lp-h2">Pelajari Cara Merawat Kebun</h2>
          </div>
          <div className="lp-filter-row" role="tablist" aria-label="Kategori edukasi">
            {(["Semua", "Tips", "Artikel", "Tutorial"] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`lp-chip ${eduFilter === t ? "on" : ""}`}
                onClick={() => setEduFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="lp-edu-grid">
          {filteredEdu.map((item) => {
            const pic = getPhoto(item.photo);
            return (
              <article key={item.id} className="lp-edu-card">
                <div className="lp-edu-thumb">
                  {pic && <img src={pic} alt={item.title} loading="lazy" />}
                  <span className="lp-edu-tag">{item.tag}</span>
                </div>
                <div className="lp-edu-body">
                  <small>{item.readMinutes} menit baca</small>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <button type="button" className="lp-edu-read" onClick={() => setActiveEdu(item)}>
                    <BookOpen size={14} /> Baca ringkasan
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bagian PWA (Website + Aplikasi HP) */}
      <section id="pwa" className="lp-section lp-reveal">
        <div className="lp-pwa-card">
          <div className="lp-pwa-copy">
            <div className="lp-kicker"><Smartphone size={12} /> Teknologi PWA</div>
            <h2 className="lp-h2">Satu Website, Bisa Di-install Seperti Aplikasi HP</h2>
            <p>
              AgroSmart Dewi Sri menggunakan teknologi <strong>Progressive Web App (PWA)</strong>. Cukup sekali pasang
              dari browser, ikon AgroSmart langsung hadir di layar utama HP Android, iPhone, maupun laptop Anda tanpa
              perlu mengunduh aplikasi terpisah.
            </p>
            <div className="lp-pwa-points">
              <span>✓ Ringan &amp; cepat tanpa penuh memori HP</span>
              <span>✓ Tampilan layar penuh seperti aplikasi native</span>
              <span>✓ Otomatis terbarui saat ada fitur baru</span>
            </div>
            <div className="lp-pwa-actions">
              <button type="button" className="lp-btn-primary" onClick={handleInstall}>
                <Download size={16} />
                <span>{pwa.installed ? "Sudah Terpasang di Perangkat" : "Pasang Aplikasi AgroSmart"}</span>
              </button>
              <Link to="/masuk" className="lp-btn-outline">Buka Versi Web</Link>
            </div>
          </div>

          <div className="lp-pwa-preview" aria-hidden="true">
            <div className="lp-phone-mock">
              <div className="lp-phone-notch" />
              <img src="/pwa-192.png" alt="" className="lp-phone-appicon" />
              <b>AgroSmart</b>
              <small>KWT Dewi Sri</small>
              <span className="lp-phone-pill">Siap Dipasang</span>
            </div>
          </div>
        </div>
      </section>

      {/* Testimoni Anggota KWT */}
      <section className="lp-section lp-reveal">
        <div className="lp-subhead">
          <div>
            <div className="lp-kicker">Cerita Pengguna</div>
            <h2 className="lp-h2">Kata Anggota <em>KWT Dewi Sri</em></h2>
          </div>
          <div className="lp-carousel-btns">
            <button
              type="button"
              className="lp-round-btn"
              aria-label="Testimoni sebelumnya"
              onClick={() => setActiveTestimonial((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="lp-round-btn dark"
              aria-label="Testimoni berikutnya"
              onClick={() => setActiveTestimonial((i) => (i + 1) % TESTIMONIALS.length)}
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <div className="lp-testi-grid">
          {TESTIMONIALS.map((t, idx) => (
            <article key={t.name} className={`lp-testi-card ${idx === activeTestimonial ? "is-active" : ""}`}>
              <div className="lp-stars" aria-label="Rating 5 bintang">
                {[0, 1, 2, 3, 4].map((n) => (
                  <Star key={n} size={14} fill="#1d6b35" color="#1d6b35" />
                ))}
                <span>5.0</span>
              </div>
              <p>“{t.text}”</p>
              <div className="lp-testi-author">
                <span className="lp-avatar-dot">{t.name.slice(0, 1)}</span>
                <div>
                  <b>{t.name}</b>
                  <small>{t.role}</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ Interaktif */}
      <section id="faq" className="lp-section lp-reveal">
        <div className="lp-faq-layout">
          <div className="lp-faq-intro">
            <div className="lp-kicker">Tanya Jawab</div>
            <h2 className="lp-h2">Pertanyaan yang Sering Diajukan</h2>
            <p>Masih bingung cara mulai pakai atau memasang aplikasinya di HP? Simak jawaban singkat di samping.</p>
          </div>

          <div className="lp-faq-list">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className={`lp-faq-item ${open ? "open" : ""}`}>
                  <button
                    type="button"
                    className="lp-faq-q"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    {open ? <Minus size={18} /> : <Plus size={18} />}
                  </button>
                  {open && <p className="lp-faq-a">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Banner Penutup CTA */}
      <section className="lp-section lp-reveal">
        <div
          className="lp-cta-banner"
          style={
            bannerPhoto
              ? { backgroundImage: `linear-gradient(120deg, rgba(11, 56, 28, .86), rgba(22, 92, 46, .72)), url(${bannerPhoto})` }
              : undefined
          }
        >
          <h2>Siap Merawat Kebun Lebih Cerdas<br />Bersama KWT Dewi Sri?</h2>
          <div className="lp-cta-actions">
            <Link to="/daftar" className="lp-btn-primary">
              <span>Daftar Akun Gratis</span>
              <span className="lp-arrow-badge light"><ArrowUpRight size={15} /></span>
            </Link>
            <Link to="/masuk" className="lp-btn-glass">
              <span>Masuk Sekarang</span>
              <span className="lp-arrow-badge"><ArrowUpRight size={15} /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer & Wordmark */}
      <footer className="lp-footer">
        <div className="lp-footer-top">
          <div className="lp-footer-brand">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="lp-logo" />
            <p>
              Platform diagnosis penyakit tanaman AI, cuaca pertanian realtime, dan edukasi kebun untuk KWT Dewi Sri
              Patikraja, Banyumas.
            </p>
          </div>
          <div className="lp-footer-cols">
            <div>
              <b>Navigasi</b>
              <a href="#beranda">Beranda</a>
              <a href="#keunggulan">Keunggulan</a>
              <a href="#panen">Hasil Panen</a>
              <a href="#edukasi">Edukasi</a>
              <a href="#faq">FAQ</a>
            </div>
            <div>
              <b>Aplikasi</b>
              <Link to="/masuk">Masuk Akun</Link>
              <Link to="/daftar">Daftar Baru</Link>
              <a href="#pwa">Install Aplikasi (PWA)</a>
            </div>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <span>© 2026 AgroSmart · KWT Dewi Sri Patikraja</span>
          <span>https://agrosmartdewisri.my.id</span>
        </div>
        <div className="lp-giant-wordmark" aria-hidden="true">AgroSmart</div>
      </footer>

      {/* Modal baca ringkasan edukasi */}
      {activeEdu && (
        <div className="lp-modal-bg" role="dialog" aria-modal="true" onClick={() => setActiveEdu(null)}>
          <div className="lp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lp-modal-head">
              <span className="lp-edu-tag inline">{activeEdu.tag} · {activeEdu.readMinutes} menit</span>
              <button type="button" className="icon-btn" onClick={() => setActiveEdu(null)} aria-label="Tutup">
                <X size={18} />
              </button>
            </div>
            <h3>{activeEdu.title}</h3>
            <div className="lp-modal-body">
              {activeEdu.body.map((p) => <p key={p}>{p}</p>)}
            </div>
            <div className="lp-modal-foot">
              <Link to="/daftar" className="btn-green" onClick={() => setActiveEdu(null)}>
                Lihat Artikel &amp; Video Lengkap di AgroSmart
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
