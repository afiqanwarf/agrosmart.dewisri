import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Download,
  MapPin,
  Menu,
  Minus,
  Plus,
  ShieldCheck,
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
    note: "Komoditas unggulan kebun kelompok dengan pemantauan bercak daun & kutu daun.",
    plant: { id: "cabai", name: "Cabai", icon: "flame", color: "#e0523a", baseWater: 1, fertilizeEvery: 14, pestCheckEvery: 3, tip: "" },
  },
  {
    id: "tomat",
    name: "Tomat Sayur Polybag",
    photo: "tomato",
    cycle: "Panen ±60–70 HST",
    note: "Dibudidayakan di polybag dengan ajir bambu dan siram pangkal batang.",
    plant: { id: "tomat", name: "Tomat", icon: "cherry", color: "#d9363e", baseWater: 1, fertilizeEvery: 14, pestCheckEvery: 3, tip: "" },
  },
  {
    id: "sayuran",
    name: "Kangkung, Sawi & Bayam",
    photo: "leaf",
    cycle: "Panen cepat ±25–30 HST",
    note: "Sayuran daun harian warga Patikraja dengan panen bergilir mingguan.",
    plant: { id: "kangkung", name: "Kangkung", icon: "leaf", color: "#2f8f4e", baseWater: 2, fertilizeEvery: 10, pestCheckEvery: 3, tip: "" },
  },
  {
    id: "hidroponik",
    name: "Selada & Hidroponik",
    photo: "hydro",
    cycle: "Panen ±35–40 HST",
    note: "Sistem tanam hemat air untuk lahan pekarangan sempit yang bersih.",
    plant: { id: "selada", name: "Selada", icon: "salad", color: "#7bb661", baseWater: 2, fertilizeEvery: 10, pestCheckEvery: 3, tip: "" },
  },
];

const EDU_PREVIEWS = [
  {
    id: "e1",
    tag: "Tips",
    photo: "chili",
    readMinutes: 4,
    title: "Tips Merawat Cabai di Musim Hujan",
    summary: "Jaga drainase polybag dan kurangi kelembapan agar tanaman cabai tetap bebas jamur.",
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
    title: "Mengenal Ciri Penyakit Daun Sayuran",
    summary: "Kenali bercak cokelat, tepung putih, dan daun menguning sejak dini sebelum menular.",
    body: [
      "Bercak bulat berwarna cokelat atau hitam dengan tepi kuning sering menjadi tanda awal infeksi jamur daun.",
      "Petik daun sakit dan buang jauh dari kebun (jangan dijadikan kompos), serta siram di pangkal batang.",
      "Gunakan fitur Diagnosis Foto AI di AgroSmart untuk melihat kemungkinan penyakit dan jadwal pemulihannya.",
    ],
  },
  {
    id: "e3",
    tag: "Tutorial",
    photo: "soil",
    readMinutes: 3,
    title: "Cara Mengukur Kelembapan & pH Tanah",
    summary: "Panduan praktis memakai soil tester sebelum menyiram dan memberi pupuk pekarangan.",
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
    a: "Ya, seluruh fitur utama—mulai dari Diagnosis Penyakit Tanaman AI, cuaca pertanian Patikraja, jadwal perawatan berkala, hingga edukasi—dapat dipakai gratis setelah mendaftar akun.",
  },
  {
    q: "Bagaimana cara kerja Diagnosis Penyakit AI?",
    a: "Cukup unggah atau ambil foto daun/batang tanaman yang bermasalah lalu pilih jenis tanamannya. AI akan menganalisis gejala dan langsung membuatkan rencana perawatan harian.",
  },
  {
    q: "Bagaimana cara memasang AgroSmart sebagai aplikasi di HP?",
    a: "Buka agrosmartdewisri.my.id lewat Chrome (Android) atau Safari (iPhone), lalu klik 'Install Aplikasi' atau pilih 'Tambahkan ke Layar Utama' di menu browser.",
  },
  {
    q: "Apa saja yang bisa dipantau setelah masuk akun?",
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
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Animasi muncul halus saat section masuk layar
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
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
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
      setInstallModalOpen(true);
    }
  };

  const copySiteUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      toast("Alamat website disalin.");
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast("Salin alamat dari kolom browser Anda.", "info");
    }
  };

  const filteredEdu = eduFilter === "Semua" ? EDU_PREVIEWS : EDU_PREVIEWS.filter((e) => e.tag === eduFilter);
  const heroPhoto = getPhoto("hero");
  const leafPhoto = getPhoto("leaf");
  const chiliPhoto = getPhoto("chili");
  const tomatoPhoto = getPhoto("tomato");
  const ricePhoto = getPhoto("rice");
  const pestPhoto = getPhoto("pest");

  return (
    <div className="lp-page">
      {/* Navigasi Pill (gaya Farmguard) */}
      <header className="lp-nav-wrap">
        <nav className="lp-nav" aria-label="Navigasi utama">
          <a href="#beranda" className="lp-logo-link">
            <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="lp-logo" />
          </a>

          <div className="lp-nav-pill">
            <a href="#beranda" className="active">Beranda</a>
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
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <div className="lp-mobile-cta">
              <Link to="/masuk" className="btn-outline full" onClick={() => setMenuOpen(false)}>Masuk</Link>
              <Link to="/daftar" className="btn-green full" onClick={() => setMenuOpen(false)}>Mulai Sekarang</Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero + Mozaik 5 Kolom */}
      <section id="beranda" className="lp-hero">
        <div className="lp-contour" aria-hidden="true" />
        <div className="lp-hero-inner">
          <h1 className="lp-hero-title">
            Pertanian <span className="lp-highlight">Berkelanjutan</span><br />
            untuk Kebun KWT Dewi Sri
          </h1>

          <p className="lp-hero-sub">
            Mendampingi petani dan warga Patikraja merawat tanaman lebih cerdas lewat Diagnosis Penyakit AI,
            cuaca lokal realtime, dan jadwal perawatan rutin.
          </p>

          <div className="lp-hero-actions">
            <Link to="/daftar" className="lp-btn-primary">
              <span>Mulai Sekarang</span>
              <span className="lp-arrow-badge light"><ArrowUpRight size={15} /></span>
            </Link>
            <button type="button" className="lp-btn-outline" onClick={handleInstall}>
              <span>{pwa.installed ? "Aplikasi Terpasang" : "Install Aplikasi"}</span>
              <span className="lp-arrow-badge green"><Download size={14} /></span>
            </button>
          </div>

          {/* 5 Kartu Mozaik (referensi Farmguard, responsif 2 kolom di HP) */}
          <div className="lp-mosaic">
            {/* Kolom 1: Kartu Sage + Pill Gelap */}
            <div className="lp-m-col tall">
              <div className="lp-m-card sage">
                <div className="lp-m-stat">96%</div>
                <p>Akurasi analisis foto daun untuk deteksi dini jamur, hama, &amp; layu tanaman.</p>
                <Link to="/daftar" className="lp-m-pill-btn">
                  <span>Coba Diagnosis</span>
                  <span className="lp-mini-dot"><ArrowUpRight size={12} /></span>
                </Link>
              </div>
              <div className="lp-m-chip">
                <Sprout size={15} />
                <span>12+ Panduan Komoditas KWT</span>
              </div>
            </div>

            {/* Kolom 2: Kartu Foto Petani/Hama */}
            <div className="lp-m-col mid">
              <div className="lp-m-photo dark-grad">
                {(pestPhoto || heroPhoto) && (
                  <img src={pestPhoto || heroPhoto} alt="Pemeriksaan daun tanaman KWT Dewi Sri" />
                )}
                <p className="lp-m-caption">
                  Pendampingan kebun pekarangan anggota KWT Dewi Sri Patikraja agar panen lebih terjaga.
                </p>
              </div>
            </div>

            {/* Kolom 3: Foto Lahan Tengah */}
            <div className="lp-m-col low">
              <div className="lp-m-photo solo">
                {(ricePhoto || heroPhoto) && <img src={ricePhoto || heroPhoto} alt="Lahan hijau Patikraja" />}
              </div>
            </div>

            {/* Kolom 4: Kartu Pasang Aplikasi Ringkas */}
            <div className="lp-m-col mid">
              <div className="lp-m-card soft-green">
                <p className="lp-m-lead">Buka langsung dari layar utama HP Android &amp; iPhone</p>
                <div className="lp-m-row">
                  <span className="lp-m-tag">Aplikasi Web</span>
                  <button type="button" className="lp-mini-round" onClick={handleInstall} aria-label="Install Aplikasi">
                    <Download size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Kolom 5: Foto Bibit + Pill Cuaca */}
            <div className="lp-m-col tall">
              <div className="lp-m-photo top-tall">
                {(tomatoPhoto || chiliPhoto) && <img src={tomatoPhoto || chiliPhoto} alt="Tanaman sehat polybag" />}
                <Link to="/masuk" className="lp-m-float-btn">
                  <span>Pantau Kebun</span>
                  <span className="lp-mini-dot"><ArrowUpRight size={12} /></span>
                </Link>
              </div>
              <div className="lp-m-chip">
                <ShieldCheck size={15} />
                <span>Cuaca Patikraja Realtime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Statement dengan Inline Photo Pills (gaya Farmguard) */}
      <section className="lp-section lp-reveal">
        <p className="lp-editorial">
          BERSAMA{" "}
          {heroPhoto && <img src={heroPhoto} alt="" className="lp-inline-pic" />}{" "}
          KELOMPOK WANITA TANI DEWI SRI PATIKRAJA, KAMI MENJAGA PERTUMBUHAN{" "}
          {leafPhoto && <img src={leafPhoto} alt="" className="lp-inline-pic" />}{" "}
          TANAMAN PEKARANGAN MELALUI EDUKASI PRAKTIS, PANTAUAN CUACA, DAN{" "}
          {chiliPhoto && <img src={chiliPhoto} alt="" className="lp-inline-pic" />}{" "}
          SOLUSI DIAGNOSIS AI UNTUK PANEN SEHAT SETIAP MUSIM.
        </p>

        {/* Intro & 4 Angka Kunci */}
        <div className="lp-metrics-head">
          <h2>Wujudkan kebun pekarangan yang lebih produktif &amp; terukur</h2>
          <p>
            AgroSmart menyatukan pencatatan tanaman harian, deteksi gejala penyakit berbasis foto, dan pengetahuan
            budidaya ramah lingkungan dalam satu tempat.
          </p>
        </div>

        <div className="lp-metrics-grid">
          <div className="lp-metric">
            <small>Komoditas</small>
            <b>12+ Jenis</b>
            <span>Cabai, tomat, sayur daun &amp; buah</span>
          </div>
          <div className="lp-metric">
            <small>Diagnosis AI</small>
            <b>24/7 Aktif</b>
            <span>Analisis foto gejala penyakit cepat</span>
          </div>
          <div className="lp-metric">
            <small>Prakiraan Cuaca</small>
            <b>Realtime</b>
            <span>Data cuaca wilayah Patikraja</span>
          </div>
          <div className="lp-metric">
            <small>Akses Warga</small>
            <b>100% Gratis</b>
            <span>Bisa di web maupun install di HP</span>
          </div>
        </div>
      </section>

      {/* Bento Grid 5 Kartu dengan Ilustrasi Motion Vektor & Foto Real (gaya Agrotive) */}
      <section id="keunggulan" className="lp-section lp-reveal">
        <div className="lp-kicker">Keunggulan</div>
        <h2 className="lp-h2">Mengapa <em>AgroSmart Dewi Sri?</em></h2>

        <div className="lp-bento">
          <div className="lp-bento-card lp-bento-lime">
            <div className="lp-bento-art" aria-hidden="true">
              <svg viewBox="0 0 180 100" className="lp-svg-scan" fill="none">
                <rect x="18" y="10" width="144" height="80" rx="16" fill="rgba(255,255,255,0.42)" />
                <path d="M44 26H34V36M136 26H146V36M44 74H34V64M136 74H146V64" stroke="#114620" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M90 70C90 50 104 34 122 30C122 50 108 68 90 70Z" fill="#15632D" />
                <path d="M90 70C80 56 68 48 56 46C58 60 72 70 90 70Z" fill="#238641" />
                <g className="lp-anim-beam">
                  <rect x="44" y="28" width="92" height="3" rx="1.5" fill="#0E3E1C" />
                  <rect x="44" y="31" width="92" height="12" fill="url(#lpLimeBeam)" />
                </g>
                <rect x="114" y="14" width="42" height="18" rx="9" fill="#0E3E1C" />
                <text x="135" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">24/7</text>
                <defs>
                  <linearGradient id="lpLimeBeam" x1="90" y1="31" x2="90" y2="43" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#15632D" stopOpacity="0.34" />
                    <stop offset="1" stopColor="#15632D" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <h3>Diagnosis AI 24/7</h3>
              <p>Foto daun atau batang yang sakit dan dapatkan hasil analisis serta saran perawatan dalam hitungan detik.</p>
            </div>
          </div>

          <div className="lp-bento-card lp-bento-soft lp-bento-organic">
            <div className="lp-bento-seal" aria-hidden="true">
              <svg viewBox="0 0 132 132" className="lp-svg-seal" fill="none">
                <circle cx="66" cy="66" r="56" stroke="#78B84E" strokeWidth="2.5" strokeDasharray="6 5" className="lp-anim-spin" />
                <circle cx="66" cy="66" r="44" fill="#EAF6E2" stroke="#64A83B" strokeWidth="1.5" />
                <path d="M66 86V52" stroke="#2D6E23" strokeWidth="3" strokeLinecap="round" />
                <path d="M66 68C52 68 46 56 48 44C60 44 66 54 66 68Z" fill="#59A83B" className="lp-anim-leaf-l" />
                <path d="M66 62C78 62 85 52 84 40C72 40 66 49 66 62Z" fill="#3B872B" className="lp-anim-leaf-r" />
                <rect x="33" y="75" width="66" height="17" rx="8.5" fill="#2D6E23" />
                <text x="66" y="86.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800" letterSpacing="0.8">ALAMI</text>
              </svg>
            </div>
            <div>
              <h3>Fokus Perawatan Aman</h3>
              <p>Panduan pengendalian hama dan penyakit yang ramah lingkungan untuk tanaman sayur pekarangan.</p>
            </div>
          </div>

          <div className="lp-bento-card lp-bento-dark">
            <div className="lp-dark-emblem" aria-hidden="true">
              <svg viewBox="0 0 210 210" className="lp-svg-cycle" fill="none">
                <g className="lp-anim-spin-rev">
                  <path d="M105 22A83 83 0 0 1 182 74" stroke="#8CE25A" strokeWidth="6" strokeLinecap="round" />
                  <path d="M170 74L185 78L188 63" stroke="#8CE25A" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M105 188A83 83 0 0 1 28 136" stroke="#8CE25A" strokeWidth="6" strokeLinecap="round" />
                  <path d="M40 136L25 132L22 147" stroke="#8CE25A" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g className="lp-anim-breathe">
                  <path d="M105 144V92" stroke="#D5F8BD" strokeWidth="5.5" strokeLinecap="round" />
                  <path d="M105 112C78 112 66 90 68 68C90 68 105 84 105 112Z" fill="#8CE25A" />
                  <path d="M105 100C132 100 144 78 142 56C120 56 105 72 105 100Z" fill="#A9ED7D" />
                </g>
              </svg>
            </div>
            <div>
              <h3>Perawatan Berkelanjutan</h3>
              <p>
                Jadwal penyiraman, pemupukan, dan pemulihan penyakit berjalan teratur setiap hari agar tanaman tetap
                sehat dan hasil panen optimal.
              </p>
            </div>
          </div>

          <div className="lp-bento-card lp-bento-soft lp-bento-wide">
            <div className="lp-wide-copy">
              <h3>Cuaca &amp; Teknologi Kebun</h3>
              <p>
                Prakiraan cuaca Kecamatan Patikraja secara realtime untuk membantu menentukan waktu menyiram,
                memupuk, dan mencegah jamur saat musim hujan.
              </p>
            </div>
            <div className="lp-wide-art" aria-hidden="true">
              <svg viewBox="0 0 156 144" className="lp-svg-flask" fill="none">
                <circle cx="122" cy="30" r="14" fill="#FDE68A" className="lp-anim-bob" />
                <circle cx="122" cy="30" r="8" fill="#F59E0B" className="lp-anim-bob" />
                <path d="M62 48V34H94V48L114 96C118 106 111 118 100 118H56C45 118 38 106 42 96L62 48Z" fill="#E6F2FA" stroke="#B7D7EA" strokeWidth="2.5" />
                <path d="M47 95H109L112 102C115 109 109 116 101 116H55C47 116 41 109 44 102L47 95Z" fill="#7AD44E" />
                <circle cx="67" cy="105" r="3" fill="#FFFFFF" className="lp-anim-bubble1" />
                <circle cx="84" cy="108" r="2.5" fill="#FFFFFF" className="lp-anim-bubble2" />
                <circle cx="94" cy="102" r="2" fill="#FFFFFF" className="lp-anim-bubble1" />
                <g className="lp-anim-breathe">
                  <path d="M78 96V24" stroke="#2D7E38" strokeWidth="3.2" strokeLinecap="round" />
                  <path d="M78 44C62 44 54 32 56 20C68 20 78 29 78 44Z" fill="#63BE42" />
                  <path d="M78 36C92 36 100 24 98 12C86 12 78 21 78 36Z" fill="#419D32" />
                </g>
              </svg>
            </div>
          </div>

          <div className="lp-bento-card lp-bento-photo">
            {leafPhoto && <img src={leafPhoto} alt="Daun tanaman sehat kebun KWT Dewi Sri Patikraja" />}
          </div>
        </div>
      </section>

      {/* Hasil Panen KWT Dewi Sri */}
      <section id="panen" className="lp-section lp-reveal">
        <div className="lp-subhead">
          <div>
            <div className="lp-kicker"><MapPin size={12} /> KWT Dewi Sri Patikraja</div>
            <h2 className="lp-h2">Hasil Panen &amp; <span className="lp-highlight">Komoditas</span></h2>
          </div>
          <Link to="/daftar" className="lp-inline-link">Kelola tanaman Anda <ArrowRight size={15} /></Link>
        </div>

        <div className="lp-harvest-grid">
          {HARVESTS.map((h) => {
            const pic = getPhoto(h.photo);
            return (
              <article key={h.id} className="lp-fg-card">
                <div className="lp-fg-thumb">
                  {pic && <img src={pic} alt={h.name} loading="lazy" />}
                  <span className="lp-harvest-badge">{h.cycle}</span>
                </div>
                <div className="lp-fg-body">
                  <div className="lp-harvest-title">
                    <PlantIcon plant={h.plant} size={30} />
                    <h3>{h.name}</h3>
                  </div>
                  <p>{h.note}</p>
                  <Link to="/daftar" className="lp-fg-link">
                    <span>Pantau tanaman</span>
                    <ArrowUpRight size={13} />
                  </Link>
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
            <h2 className="lp-h2">Pelajari Cara <span className="lp-highlight">Merawat Kebun</span></h2>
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
              <article key={item.id} className="lp-fg-card">
                <div className="lp-fg-thumb tall">
                  {pic && <img src={pic} alt={item.title} loading="lazy" />}
                  <span className="lp-edu-tag">{item.tag} · {item.readMinutes} mnt</span>
                </div>
                <div className="lp-fg-body">
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <button type="button" className="lp-fg-link" onClick={() => setActiveEdu(item)}>
                    <BookOpen size={13} />
                    <span>Baca ringkasan</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </article>
            );
          })}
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
            heroPhoto
              ? { backgroundImage: `linear-gradient(120deg, rgba(11, 56, 28, .86), rgba(22, 92, 46, .72)), url(${heroPhoto})` }
              : undefined
          }
        >
          <h2>Siap Merawat Kebun Lebih Cerdas<br />Bersama KWT Dewi Sri?</h2>
          <div className="lp-cta-actions">
            <Link to="/daftar" className="lp-btn-primary">
              <span>Mulai Sekarang</span>
              <span className="lp-arrow-badge light"><ArrowUpRight size={15} /></span>
            </Link>
            <button type="button" className="lp-btn-glass" onClick={handleInstall}>
              <span>{pwa.installed ? "Aplikasi Terpasang" : "Install Aplikasi"}</span>
              <span className="lp-arrow-badge"><Download size={14} /></span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer & Giant Wordmark */}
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
              <Link to="/daftar">Mulai Sekarang</Link>
              <button type="button" className="lp-footer-btn" onClick={handleInstall}>Install Aplikasi</button>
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

      {/* Modal panduan install jika browser belum memunculkan prompt otomatis */}
      {installModalOpen && (
        <div className="lp-modal-bg" role="dialog" aria-modal="true" onClick={() => setInstallModalOpen(false)}>
          <div className="lp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="lp-modal-head">
              <span className="lp-edu-tag inline">Pasang ke Layar Utama</span>
              <button type="button" className="icon-btn" onClick={() => setInstallModalOpen(false)} aria-label="Tutup">
                <X size={18} />
              </button>
            </div>
            <h3>Cara Install AgroSmart di HP</h3>
            <div className="lp-install-steps">
              <div className="lp-install-step">
                <b>1. Buka di Chrome (Android) atau Safari (iPhone)</b>
                <p>Jika membuka link dari WhatsApp/Instagram, ketuk menu lalu pilih <em>Buka di browser</em> dahulu.</p>
              </div>
              <div className="lp-install-step">
                <b>2. Pilih menu Pasang / Tambahkan ke Layar Utama</b>
                <p>
                  {pwa.isIos
                    ? "Di Safari iPhone: ketuk ikon Bagikan (kotak dengan panah ke atas) -> pilih 'Tambah ke Layar Utama'."
                    : "Di Chrome Android: ketuk ikon titik tiga (⋮) di kanan atas -> pilih 'Tambahkan ke layar utama' atau 'Install aplikasi'."}
                </p>
              </div>
            </div>
            <div className="lp-install-copyrow">
              <button type="button" className="btn-outline" onClick={copySiteUrl}>
                {copiedUrl ? <><Check size={15} /> Tersalin</> : <><Copy size={15} /> Salin Link</>}
              </button>
              <button type="button" className="btn-green" onClick={() => setInstallModalOpen(false)}>
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
