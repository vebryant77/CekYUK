CEKYUK — WEBSITE PROTOTIPE (CLEAN CODE)
==========================

Cara menjalankan:
1. Ekstrak ZIP, kemudian buka folder CekYuk di VS Code.
2. Buka index.html di browser, atau gunakan ekstensi Live Server (disarankan).
3. Dengan Live Server, klik kanan index.html > Open with Live Server.
   Alternatif: jika Python tersedia, jalankan python -m http.server 8000
   dari folder CekYuk, lalu buka http://localhost:8000.

Tidak perlu npm install, database, API, maupun backend. Bootstrap 5.3.6
tersedia secara lokal. WhatsApp memerlukan koneksi internet.

Enam halaman mengikuti frame PDF. FAQ, formulir kontak/koreksi, laporan
hoaks, dan bacaan edukasi disajikan melalui modal, bukan halaman tambahan.

File yang dapat diedit:
- index.html, cek-fakta.html, hasil-verifikasi.html, jelajahi-klaim.html,
  edukasi.html, tentang.html: halaman website.
- assets/css/style.css: semua gaya khusus.
- assets/js/data.js: delapan klaim contoh yang berasal dari frame PDF.
- assets/js/script.js: pencarian, filter, pagination, modal, kuis, dan aksi lain.
- assets/images: enam gambar yang diambil dari frame katalog.
- assets/documents: PDF infografik contoh.
- assets/vendor: Bootstrap CSS dan JavaScript (MIT).

Contoh pencarian: garam himalaya menyembuhkan hipertensi, sirsak, KTP,
gula, meteor, nikel.

Batasan prototipe:
- Pencarian hanya menelusuri delapan data contoh; tidak memeriksa web atau
  memverifikasi klaim baru. Jumlah entri ditampilkan sesuai data nyata.
- Hanya klaim garam Himalaya memiliki rancangan peta bukti terperinci.
  Tujuh klaim lain menampilkan kondisi bukti belum tersedia.
- Status, skor, dan referensi dari PDF belum diverifikasi independen.
  Skor ilustratif ditandai; DOI yang tidak lengkap tidak dibuat-buat.
- Formulir menyimpan laporan di localStorage (jika tersedia) dan mengunduh
  salinan JSON, tidak mengirimnya ke server atau tim. Gunakan Live Server
  untuk penyimpanan lokal yang konsisten antarhalaman.
- Tombol WhatsApp membuka komposer pesan, bukan mengirim otomatis.
- Desain menyesuaikan ukuran layar melalui Bootstrap dan CSS.
- Versi clean code: indentasi HTML/CSS, nama fungsi dan variabel JS, serta
  inisialisasi fitur per halaman dirapikan. Desain dan data dipertahankan.
- Pemeriksaan struktur HTML, aturan CSS, tautan lokal, sintaks JS, 8 kondisi
  render dengan DOM tiruan, dan 84 kombinasi pencarian/filter/sort lulus.
  Pengujian browser end-to-end tidak dapat dijalankan di lingkungan pembuat
  karena pembatasan akses Chromium; uji interaksi di browser lokal Anda.
