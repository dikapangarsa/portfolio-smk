# 🌐 Portfolio Website — Dika Pangarsa

Website portofolio pribadi siswa SMK yang menampilkan profil, keahlian, proyek, dan mini game interaktif **Ular Tangga 10 x 10 (100 kotak)**. Dibangun menggunakan HTML, CSS, dan JavaScript murni tanpa framework.

🔗 **Live Demo Website Laporan PKL:** [laporan-a846otj7a-dikapangarse-4358.vercel.app](https://laporan-a846otj7a-dikapangarse-4358.vercel.app/)

---

## 📋 Deskripsi Proyek

Portofolio ini dibuat sebagai presentasi diri digital oleh **Dika Pangarsa**, siswa jurusan Rekayasa Perangkat Lunak di **SMK TI Bali Global Denpasar**. Website menampilkan:

- Profil dan foto diri
- Keahlian teknis (skill bars)
- Halaman proyek dengan kartu interaktif
- Mini game Ular Tangga (Player vs Bot) 10x10
- Halaman kontak dengan tautan ke semua platform

---

## 🛠️ Teknologi yang Digunakan

| Teknologi | Keterangan |
|-----------|-----------|
| HTML5 | Struktur halaman semantik |
| CSS3 | Styling, animasi, responsive design |
| JavaScript (ES6+) | Logika interaktif, game, animasi |
| [Lenis](https://github.com/studio-freight/lenis) v1.0.42 | Smooth scroll halus via CDN |
| [GSAP](https://greensock.com/gsap/) 3.12.5 + ScrollTrigger | Animasi scroll dan elemen via CDN |
| [Remix Icon](https://remixicon.com/) 4.2.0 | Icon library via CDN |
| [Google Fonts](https://fonts.google.com/) — Inter | Font utama |

> Tidak menggunakan build tools atau Node.js — murni static website.

---

## 📂 Struktur Folder

```
portfolio-smk-v2/
├── index.html          # Halaman utama (satu halaman / SPA)
├── README.md           # Dokumentasi proyek ini
├── .gitignore          # File yang dikecualikan dari Git
├── assets/
│   └── foto-dika.jpg   # Foto profil (hero section)
├── css/
│   ├── style.css       # Style utama (navbar, hero, about, skills, contact)
│   └── game.css        # Style khusus papan Ular Tangga 10x10
└── js/
    ├── main.js         # Script utama (navigasi, animasi, Lenis, GSAP)
    └── game.js         # Logika penuh game Ular Tangga 10x10
```

---

## ✨ Fitur Utama

### 🎨 Tampilan & Navigasi
- **Smooth scroll** dengan Lenis — perpindahan antar section terasa halus
- **Scroll spy** — menu aktif berubah otomatis sesuai section yang sedang dilihat
- **GSAP ScrollTrigger** — animasi fade-in pada elemen saat masuk viewport
- **Responsive** — tampil optimal di desktop maupun mobile

### 🎮 Game Ular Tangga (Section: Game)
- Papan **10x10 (100 kotak)** — Player vs Bot
- Animasi **jalan pion** kotak per kotak (step-by-step)
- Animasi **naik tangga** per anak tangga (hop per rung)
- Animasi **turun ular** — pion meluncur mengikuti kurva Bezier
- **Aturan dadu 6** → giliran bonus, lempar lagi setelah pion selesai jalan
- **Overlay kemenangan** + konfeti saat salah satu pemain mencapai kotak 100
- Reset instan — semua animasi dibatalkan seketika

### 📁 Halaman Projects
- Kartu **Website Laporan PKL** — klik langsung menuju situs Vercel

### 📬 Halaman Contact
- Tombol langsung ke: Email, GitHub, LinkedIn, Instagram

---

## 🚀 Cara Menjalankan Proyek

Karena ini adalah **static website** (tidak membutuhkan server), caranya sangat mudah:

### Cara 1 — Buka Langsung di Browser
1. Buka folder proyek di File Explorer
2. Klik dua kali file `index.html`
3. Website langsung terbuka di browser

### Cara 2 — Live Server (VS Code)
1. Buka folder proyek di VS Code
2. Install ekstensi **Live Server** (jika belum ada)
3. Klik kanan `index.html` → **"Open with Live Server"**
4. Browser otomatis terbuka di `http://127.0.0.1:5500`

---

## 📦 Cara Instalasi (Clone dari GitHub)

```bash
# 1. Clone repository
git clone https://github.com/dikapangarsa/portfolio-smk.git

# 2. Masuk ke folder proyek
cd portfolio-smk

# 3. Buka index.html di browser atau gunakan Live Server di VS Code
```

Tidak ada dependensi yang perlu di-install — semua library diambil via CDN.

---

## 🌍 Deployment

Website ini dapat di-deploy ke platform static hosting seperti:
- **Vercel** — [vercel.com](https://vercel.com) (drag & drop folder atau hubungkan ke GitHub)
- **Netlify** — [netlify.com](https://netlify.com) (sama seperti Vercel)
- **GitHub Pages** — langsung dari repository GitHub

---

## 👨‍💻 Tentang Pengembang

| Info | Detail |
|------|--------|
| Nama | Dika Pangarsa |
| Sekolah | SMK TI Bali Global Denpasar |
| Jurusan | Rekayasa Perangkat Lunak |
| Email | dikapangarse@gmail.com |
| GitHub | [github.com/dikapangarsa](https://github.com/dikapangarsa) |
| LinkedIn | [linkedin.com/in/dika-pangarsa-510457453](https://www.linkedin.com/in/dika-pangarsa-510457453) |
| Instagram | [@dic.kaaaaaa](https://www.instagram.com/dic.kaaaaaa) |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan portofolio pribadi dan pembelajaran.  
© 2026 Dika Pangarsa — SMK TI Bali Global Denpasar
