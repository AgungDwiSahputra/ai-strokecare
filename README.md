# AI StrokeCare — Asisten Kesehatan Virtual

AI StrokeCare adalah aplikasi chatbot berbasis web yang dirancang untuk memberikan edukasi dan informasi kesehatan seputar penyakit stroke, kesehatan umum, serta kesehatan hewan peliharaan. Aplikasi ini ditenagai oleh **Google Gemini AI (gemini-2.5-flash)** dan dibangun menggunakan **Node.js + Express**.

---

## Fitur Utama

- **Konsultasi Stroke** — Edukasi mengenai gejala, pencegahan, penanganan awal, dan rehabilitasi pasca-stroke.
- **Kesehatan Umum** — Menjawab pertanyaan seputar kondisi medis, pola hidup sehat, nutrisi, dan olahraga.
- **Kesehatan Hewan Peliharaan** — Informasi kesehatan dasar untuk hewan peliharaan.
- **Protokol Gawat Darurat** — Otomatis mengarahkan ke layanan darurat (119) jika terdeteksi gejala stroke akut.
- **Lampiran File** — Mendukung unggah gambar, audio, PDF, dan dokumen teks untuk analisis.
- **Antarmuka Chat Modern** — Tampilan chat real-time dengan indikator mengetik dan rendering Markdown.

---

## Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| AI Engine | Google Gemini AI (`gemini-2.5-flash`) |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Upload File | Multer |
| Markdown | marked.js |

---

## Prasyarat

Sebelum menjalankan aplikasi, pastikan Anda telah menginstal:

- **Node.js** versi 18 atau lebih baru — [Download di sini](https://nodejs.org/)
- **API Key Google Gemini** — Dapatkan secara gratis di [Google AI Studio](https://aistudio.google.com/app/apikey)

---

## Cara Menggunakan

### Langkah 1 — Clone atau Download Proyek

Clone repositori ini ke komputer Anda:

```bash
git clone <url-repositori>
cd <nama-folder-proyek>
```

Atau download sebagai ZIP, lalu ekstrak dan buka foldernya.

---

### Langkah 2 — Install Dependensi

Jalankan perintah berikut di terminal untuk menginstal semua paket yang dibutuhkan:

```bash
npm install
```

---

### Langkah 3 — Konfigurasi API Key

1. Salin file `.env.example` menjadi file baru bernama `.env`:

   ```bash
   # Windows (Command Prompt)
   copy .env.example .env

   # Windows (PowerShell)
   Copy-Item .env.example .env

   # Linux / macOS
   cp .env.example .env
   ```

2. Buka file `.env` menggunakan teks editor, lalu isi `GEMINI_API_KEY` dengan API key Anda:

   ```env
   GEMINI_API_KEY=masukkan_api_key_anda_di_sini
   ```

   > **Cara mendapatkan API Key:**
   > 1. Kunjungi [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
   > 2. Login menggunakan akun Google Anda
   > 3. Klik **"Create API Key"**
   > 4. Salin API key yang dihasilkan dan tempelkan ke file `.env`

---

### Langkah 4 — Jalankan Server

**Mode Produksi:**

```bash
npm start
```

**Mode Development** (server otomatis restart saat ada perubahan file):

```bash
npm run dev
```

---

### Langkah 5 — Buka Aplikasi

Setelah server berjalan, buka browser dan akses:

```
http://localhost:3000
```

Jika berhasil, Anda akan melihat tampilan chat AI StrokeCare dan status **"Online"** di pojok kanan atas.

---

## Struktur Proyek

```
latihan AI/
├── public/
│   ├── index.html      # Halaman utama antarmuka chat
│   ├── app.js          # Logika frontend (JavaScript)
│   └── style.css       # Tampilan (CSS)
├── server.js           # Server Express & integrasi Gemini AI
├── package.json        # Konfigurasi dependensi Node.js
├── .env.example        # Contoh konfigurasi environment variable
├── .env                # Konfigurasi aktual (JANGAN di-commit ke Git)
└── .gitignore          # File yang diabaikan Git
```

---

## Format File yang Didukung

Selain teks, Anda dapat melampirkan file saat berkonsultasi:

| Tipe | Format |
|---|---|
| Gambar | `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp` |
| Audio | `.mp3`, `.wav`, `.ogg`, `.mp4` |
| Dokumen | `.pdf`, `.txt`, `.doc`, `.docx` |

Batas ukuran file: **10 MB**.

---

## Catatan Penting

- Aplikasi ini **bukan pengganti konsultasi medis profesional**.
- Untuk diagnosis dan pengobatan, selalu konsultasikan dengan dokter atau tenaga medis terpercaya.
- Jika mengalami gejala darurat seperti wajah asimetris mendadak, kelemahan satu sisi tubuh, atau kesulitan bicara — **segera hubungi 119 atau pergi ke UGD terdekat**.
- Untuk pemantauan dan rekomendasi perawatan pasca-stroke yang lebih terstruktur, kunjungi [https://strokecare.web.id/](https://strokecare.web.id/).

---

## Pemecahan Masalah

**Status menunjukkan "Offline"**
- Pastikan server sudah berjalan (`npm start`)
- Cek apakah port 3000 tidak diblokir firewall

**Error "API Key tidak valid"**
- Pastikan file `.env` sudah dibuat (bukan hanya `.env.example`)
- Pastikan nilai `GEMINI_API_KEY` sudah diisi dengan benar tanpa spasi tambahan

**Error saat instalasi `npm install`**
- Pastikan Node.js versi 18+ sudah terinstal: `node --version`
- Coba hapus folder `node_modules` dan file `package-lock.json`, lalu jalankan `npm install` ulang
