# 🚀 Personal Portfolio Website Siswa SMK

Website portofolio profesional dan interaktif yang dibangun khusus untuk menampilkan profil kejuruan, keterampilan teknis, hasil karya proyek, serta fitur mini game Ular Tangga (8 x 8: Pemain vs Bot).

---

## 🎯 Tujuan Proyek
1. Menjadi portofolio publik yang dapat dibagikan kepada guru penguji, rekan, dan calon mitra industri untuk program Praktik Kerja Lapangan (PKL) / Magang.
2. Mendemonstrasikan penguasaan dasar-dasar web standar industri: **HTML5 Semantik**, **Modern CSS3 (Flexbox, CSS Grid & Variables)**, serta **Logika Pemrograman Vanilla JavaScript**.
3. Menampilkan fitur gamifikasi interaktif ("Game") yang membuktikan pemahaman logika *event-driven*, algoritma giliran (*turn-based*), dan manipulasi DOM secara murni.

---

## 🛠️ Tech Stack & Alasan "Zero Dependency"
- **HTML5**: Struktur semantik yang ramah mesin pencari (SEO) dan standar aksesibilitas.
- **CSS3 Modern**: Desain responsif (*mobile-first*) dengan CSS Grid, Flexbox, dan variabel warna.
- **Vanilla JavaScript (ES6+)**: Logika pemrograman murni tanpa framework eksternal.
- **Remix Icon (CDN)**: Kumpulan ikon modern yang ringan dan cepat dimuat.
- **Vercel**: Platform hosting statis gratis dengan integrasi otomatis dari repositori GitHub.

> **Mengapa Tanpa Backend / Database?**  
> Proyek ini berfokus pada performa tinggi, kemudahan pemeliharaan, serta keamanan data siswa SMK. Website statis murni tidak membutuhkan server aktif, tidak rentan terhadap serangan database injection, bebas biaya langganan, dan dapat di-*deploy* dalam hitungan detik.

---

## 📁 Struktur Folder Proyek

```text
portfolio-smk-v2/
├── index.html              # Berkas utama portofolio & wadah seluruh section
├── css/
│   ├── style.css           # Styling dasar, tema warna, tipografi & layout umum
│   ├── responsive.css      # Aturan media queries untuk HP, tablet & desktop
│   └── game.css            # Styling papan 8x8, animasi dadu & bidak
├── js/
│   ├── main.js             # Navigasi smooth scroll, menu hamburger & tahun otomatis
│   └── game.js             # Logika papan 8x8, pergerakan bidak & kecerdasan Bot
├── assets/
│   ├── images/             # Folder foto profil, favicon, screenshot proyek
│   └── icons/              # Ikon lokal opsional
├── .gitignore              # Mengabaikan file sistem lokal yang tidak perlu di Git
└── README.md               # Dokumentasi panduan proyek
```

---

## 💻 Cara Menjalankan di Komputer Lokal

Karena proyek ini berbasis teknologi web murni, **Anda tidak perlu menginstal Node.js atau dependency yang berat**.

### Cara 1: Buka Langsung (Paling Cepat)
1. Buka folder `portfolio-smk-v2`.
2. Klik 2x pada file `index.html`.
3. Halaman portofolio akan langsung terbuka di browser (Google Chrome, Microsoft Edge, Mozilla Firefox, dll.).

### Cara 2: Menggunakan VS Code "Live Server" (Direkomendasikan)
1. Buka folder `portfolio-smk-v2` di aplikasi **VS Code**.
2. Pasang ekstensi **Live Server** (oleh *Ritwick Dey*) dari menu Extensions.
3. Klik kanan pada file `index.html`, lalu pilih **"Open with Live Server"**.
4. Browser akan terbuka otomatis di alamat `http://127.0.0.1:5500`. Setiap kali Anda menyimpan perubahan kode (`Ctrl + S`), halaman browser akan otomatis ter-refresh.

---

## 🔍 Cara Memverifikasi Proyek Berjalan dengan Baik

1. **Uji Navigasi Menu**: Klik tautan *Home*, *About*, *Skills*, *Projects*, *Game*, dan *Contact*. Pastikan halaman menggulir (*scroll*) secara halus ke section terkait.
2. **Uji Responsivitas Mobile**: Buka Developer Tools di browser (`F12` atau `Ctrl + Shift + I`), aktifkan mode perangkat mobile (klik ikon HP). Pastikan menu hamburger dapat dibuka-tutup dan papan game tidak terpotong.
3. **Uji Fitur Game**:
   - Tekan tombol **"Kocok Dadu"**.
   - Perhatikan animasi dadu dan pergerakan bidak biru (Pemain).
   - Pastikan setelah giliran Anda, Bot (bidak merah) secara otomatis mengocok dadu setelah jeda singkat 1,2 detik.
   - Uji tombol **"Mulai Ulang Game"** untuk memastikan posisi bidak kembali ke kotak 1.
4. **Uji Tautan Kontak**:
   - Klik tombol **"Kirim Pesan ke Email Saya"** untuk memastikan aplikasi email terbuka (`mailto:`).
   - Pastikan tidak ada nomor telepon yang tercantum demi menjaga privasi siswa.

---

## ✏️ Panduan Mengubah Data Pribadi

Sebelum mengunggah ke GitHub, sesuaikan data diri di `index.html`:
1. **Nama & Gelar**: Ganti `[Nama Siswa]` dengan nama lengkap Anda.
2. **Sekolah & Jurusan**: Sesuaikan `SMK Negeri [Nama Sekolah]` dan nama jurusan Anda.
3. **Email**: Ubah `emailanda@example.com` di bagian tombol email menjadi alamat email aktif Anda.
4. **Media Sosial**: Ganti `https://github.com`, `https://linkedin.com`, dan `https://instagram.com` dengan tautan profil asli Anda.

---

## ☁️ Panduan Deploy ke Vercel via GitHub

1. Buat repositori baru di akun GitHub Anda (misal: `portfolio-smk`).
2. Jalankan perintah Git berikut di terminal folder ini:
   ```bash
   git add .
   git commit -m "feat: inisialisasi awal portofolio siswa SMK"
   git branch -M main
   git remote add origin https://github.com/USERNAME-ANDA/portfolio-smk.git
   git push -u origin main
   ```
3. Buka [Vercel.com](https://vercel.com) dan login menggunakan akun GitHub Anda.
4. Klik tombol **"Add New..."** -> **"Project"**.
5. Pilih repositori `portfolio-smk` Anda, lalu klik **"Deploy"**.
6. Selesai! Website portofolio Anda langsung aktif dan memiliki tautan HTTPS gratis (contoh: `portfolio-smk.vercel.app`).
