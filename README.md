# Aplikasi Tebak Gambar Alat & Fungsinya (SMP)

Aplikasi Pembelajaran & Evaluasi Berbasis Web Interaktif dengan Visual 2D/3D, Didukung oleh Google Gemini AI, GitHub, Vercel, dan Firebase.

## Fitur Utama

1. **Mode Siswa (Exam Arena)**:
   - Alur ramah siswa tanpa repot login password: Pilih Kelas -> Pilih Nama Siswa -> Pilih Mata Pelajaran -> Halaman Ringkasan Ujian -> Pengerjaan Soal (10 Soal Acak).
   - Visualizer interaktif **2D & Pseudo-3D Depth** dengan efek rotasi interaktif.
   - Pilihan ganda acak A, B, C, D dengan progress bar dan indikator nomor soal.
   - Konfirmasi penyelesaian & peringatan soal belum terjawab.
   - Perhitungan skor otomatis (0 - 100) dan status kelulusan (KKM minimal 75).

2. **Portal Guru (Teacher Dashboard)**:
   - Dashboard analitik: Distribusi nilai, persentase ketuntasan (Recharts), dan metrik ringkas.
   - Bank Soal 2D & 3D dengan fitur **✨ Gemini AI Image Assistant** (otomatis mendeteksi nama alat, fungsi, dan 4 pilihan jawaban).
   - Manajemen siswa per kelas & pemantauan status pengerjaan kuis.
   - Pengaturan ujian: Konfigurasi KKM, acak soal, acak pilihan, dan saklar visibilitas nilai ke siswa.
   - Rekam hasil ujian siswa lengkap dengan ekspor data ke format **CSV** dan **JSON**.
   - **Asisten Cerdas Guru (Gemini AI)**: Konsultasi remedial, evaluasi kelemahan siswa, dan rekomendasi ide materi.

3. **Portal Administrator (Admin Console)**:
   - Manajemen Profil & Identitas Sekolah (Nama Sekolah, NPSN, Kepala Sekolah, Tahun Ajaran).
   - Manajemen Rombel / Kelas (Tingkat VII, VIII, IX).
   - Manajemen Mata Pelajaran (Informatika, IPA, Prakarya, dll).
   - Manajemen Akun Guru & Reset Kata Sandi.
   - Kebijakan keamanan login pertama wajib ganti password untuk admin default.

## Deployment & Konfigurasi

### 1. Hubungkan ke GitHub
```bash
git init
git add .
git commit -m "Initial commit - Tebak Gambar Alat SMP"
git remote add origin https://github.com/USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

### 2. Deploy ke Vercel
1. Buka [Vercel Dashboard](https://vercel.com) -> Klik **Add New Project**.
2. Impor repositori GitHub Anda.
3. Tambahkan Environment Variable di Vercel:
   - `GEMINI_API_KEY`: API Key dari Google AI Studio.
4. Klik **Deploy**.

### 3. Koneksi Firebase Real-Time
1. Buka [Firebase Console](https://console.firebase.google.com).
2. Buat project baru dan aktifkan **Cloud Firestore**.
3. Gunakan kredensial konfigurasi Firebase web sdk jika diperlukan untuk sinkronisasi cloud real-time.

---
*Dikembangkan untuk sarana evaluasi dan pembelajaran interaktif SMP.*
