-- =============================================================
-- Naidrahiqa Portfolio - Jurnal PKL Minggu 1 & 2 (Desember 2026)
-- Jalankan di Supabase Dashboard > SQL Editor
--
-- Mengisi dua catatan PKL yang sebelumnya masih template kosong.
-- Foto memakai link Google Drive dari folder
-- "KEGIATAN PKL AQRAPANA DAYA MANDIRI"; resolveImageUrl() otomatis
-- mengubahnya ke lh3.googleusercontent.com saat dirender.
-- =============================================================

-- ---------- MINGGU 1: 1 - 4 Desember 2026 ----------
update public.projects set
  title = 'Orientasi Kerja dan Survei Jaringan',
  slug = 'pkl-minggu-1-orientasi-kerja-dan-survei-jaringan',
  language = 'Minggu 1 | 1 - 4 Desember',
  description = 'Minggu pertama dipakai untuk orientasi kerja, mempelajari topologi jaringan kantor, survei tiang di lapangan, dan mengukur jalur kabel lewat Google Earth.',
  layout = 'gallery-first',
  cover_image = 'https://drive.google.com/file/d/1tOWHJfSwLw9zIc9CWtef4CCR-MjI5nQC/view',
  content = $pkl$## Ringkasan Kegiatan
Minggu pertama PKL di Divisi Teknis PT Aqrapana Daya Mandiri dipakai untuk orientasi lingkungan kerja, lalu langsung turun ke pekerjaan lapangan. Alurnya bergerak dari pengenalan perangkat jaringan kantor, survei tiang di lapangan, sampai pengukuran jalur kabel lewat Google Earth.

## Rincian Kegiatan Harian

### Senin, 1 Desember 2026
Orientasi di Narasena Co-Living. Perkenalan dengan mentor dan tim teknis, pengenalan pembagian kerja divisi, aturan keselamatan, dan perlengkapan yang dipakai sehari-hari. Hari ini jadi titik awal adaptasi dari kebiasaan di sekolah ke ritme kerja industri.

### Selasa, 2 Desember 2026
Mempelajari topologi jaringan kantor. Router Mikrotik dihubungkan ke access point Ruijie lewat switch Tenda, lalu dicek dari laptop sampai semua perangkat saling terhubung. Sempat salah memakai kabel adapter, solusinya membaca ulang label port dan lebih teliti sebelum menancapkan kabel.

### Rabu, 3 Desember 2026
Survei lapangan untuk menghitung jumlah tiang yang akan dipakai. Setiap titik tiang ditandai sambil tracking rute lewat GeoMap di HP. GPS sempat delay dan beberapa tiang tertutup pepohonan, jadi saya berhenti lebih lama sampai posisi stabil dan melihat titik dengan lebih jeli.

### Kamis, 4 Desember 2026
Pengukuran jalur kabel dan penentuan titik join closure lewat Google Earth Pro. Dari pengukuran didapat panjang satu jalur sekitar 0,41 km beserta daftar koordinatnya. Jalur di peta sebagian tertutup pepohonan, sehingga titik harus dicocokkan manual dengan hasil survei hari sebelumnya.

## Hal Baru yang Dipelajari
- Cara membaca topologi jaringan yang sudah terpasang di lapangan, bukan hanya di buku.
- Perbedaan peran router, switch, dan access point saat dipakai bersamaan dalam satu jaringan.
- Survei tiang dan pengukuran jalur kabel bisa dikerjakan dari peta, tapi tetap harus dicek langsung di lapangan.

## Kendala & Catatan
- Kabel adapter yang dipakai awalnya tidak sesuai, dibenahi dengan membaca label port dan lebih teliti.
- GPS di HP sering delay dan tertutup kanopi pohon, diatasi dengan diam di satu titik sampai akurasi stabil.
- Jalur di Google Earth tidak terlihat karena pepohonan, dicocokkan manual dengan koordinat hasil survei.
$pkl$,
  updated_at = now()
where id = '4e0624aa-f1db-4c11-8f73-eb4a5a5028eb';

-- ---------- MINGGU 2: 7 - 12 Desember 2026 ----------
update public.projects set
  title = 'Report Bandwidth, Captive Portal, dan Taman Bhinneka',
  slug = 'pkl-minggu-2-report-bandwidth-captive-portal-dan-taman-bhinneka',
  language = 'Minggu 2 | 7 - 12 Desember',
  description = 'Minggu kedua diisi pekerjaan kantor dan lapangan: rekap pemakaian bandwidth, crosscheck serial number, captive portal Ruijie, titik homepass, sampai jadi tim teknis opening Taman Bhinneka.',
  layout = 'gallery-first',
  cover_image = 'https://drive.google.com/file/d/1d4wJWY6nea30UpzNJ6lv8jQJKfm7h0J_/view',
  content = $pkl$## Ringkasan Kegiatan
Minggu kedua isinya campur antara kerja kantor dan kerja lapangan. Awal minggu dipakai untuk maintenance perangkat dan merapikan data, pertengahan minggu masuk ke konfigurasi jaringan, dan akhir minggu pindah ke GIK UGM untuk menyiapkan sampai menjadi tim teknis opening Taman Bhinneka.

## Rincian Kegiatan Harian

### Senin, 7 Desember 2026
Maintenance modular LED display di GIK, panel yang bermasalah dirapikan sampai menyala normal lagi. Setelah itu menyusun laporan pemakaian internet bulanan SD di Kalimantan dari data Ruijie Cloud. Bagian tersulit justru merapikan panel LED agar kembali sejajar.

### Selasa, 8 Desember 2026
Crosscheck data serial number perangkat antara daftar dari pihak Ruijie dan data dari Mas Panda di spreadsheet. Banyak SN yang mirip, jadi pengecekan harus satu per satu supaya tidak ada lokasi sekolah yang tertukar.

### Rabu, 9 Desember 2026
Belajar membuat captive portal di AP Ruijie. Perangkat didaftarkan lewat Ruijie Cloud dan eWeb management, lalu halaman login hotspot diatur dari Mikrotik. Hasilnya AP sudah bisa menampilkan halaman captive portal saat klien terhubung.

### Kamis, 10 Desember 2026
Menentukan titik homepass di daerah Prangat Selatan lewat Google Earth Pro. Titik ditandai mengikuti jalur kabel dan posisi rumah yang akan dilewati, lalu dicatat sebagai acuan pemasangan berikutnya.

### Jumat, 11 Desember 2026
Mempersiapkan soft opening Taman Bhinneka di GIK. Layar LED besar, panel kontrol, dan perangkat display dicek satu per satu supaya siap dipakai saat acara.

### Sabtu, 12 Desember 2026
Ikut sebagai tim teknis dan operator saat opening Taman Bhinneka di GIK UGM. Perangkat display dan kiosk interaktif dijaga tetap jalan selama acara berlangsung.

## Hal Baru yang Dipelajari
- Membaca data pemakaian bandwidth per sekolah dari dashboard Ruijie Cloud dan mengubahnya jadi laporan.
- Alur crosscheck serial number perangkat supaya data aset tetap konsisten.
- Konsep captive portal: halaman login, address pool, dan profil hotspot di Mikrotik.
- Penentuan titik homepass dari peta sebelum pemasangan di lapangan.

## Kendala & Catatan
- Panel modular LED sulit dirapikan agar sejajar, diselesaikan dengan menyesuaikan satu per satu.
- Serial number perangkat banyak yang hampir sama, diatasi dengan pengecekan bertahap dan ditandai per baris.
- Saat persiapan acara, pengecekan perangkat harus urut agar tidak ada display yang tertinggal mati.
$pkl$,
  updated_at = now()
where id = 'd97bfa40-be9c-4edd-b315-9986b76e04a5';

-- ---------- GALERI MINGGU 1 ----------
delete from public.project_media
where project_id = '4e0624aa-f1db-4c11-8f73-eb4a5a5028eb';

insert into public.project_media (project_id, media_type, url, caption, sort_order) values
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/1tOWHJfSwLw9zIc9CWtef4CCR-MjI5nQC/view', 'Tim teknis dan peserta PKL di depan kantor PT Aqrapana Daya Mandiri', 0),
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/1fpiIZFAFil6Pni8emMkYlH8y02-OnZO4/view', 'Foto bersama mentor Divisi Teknis setelah sesi orientasi', 1),
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/1FN-gkhswyPBSuDZm3XNBsDlbOaRiZXS6/view', 'Perkenalan tim di hari pertama PKL', 2),
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/1ubd_ecM1YihbVSaYDzezDXGTLX5HkDWL/view', 'Sesi perkenalan sebelum masuk ke pekerjaan teknis', 3),
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/1LtPPZewlkvgqHyiUK1AvvEL6n7xT0DwO/view', 'Router Mikrotik terhubung ke access point Ruijie lewat switch Tenda', 4),
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/1LfrPgIDbJO8_TXuUGrr58OIBmq14s9KE/view', 'Jalur survei tiang di Kalibawang lewat GeoMap', 5),
  ('4e0624aa-f1db-4c11-8f73-eb4a5a5028eb', 'image', 'https://drive.google.com/file/d/11CNbkIPmbXNSvrkdmwckXWHSOdn-UxwQ/view', 'Pengukuran jalur kabel dan titik join closure di Google Earth Pro', 6);

-- ---------- GALERI MINGGU 2 ----------
delete from public.project_media
where project_id = 'd97bfa40-be9c-4edd-b315-9986b76e04a5';

insert into public.project_media (project_id, media_type, url, caption, sort_order) values
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1atmBnPEVh4pEbqiVqvYLIcNCWpIQC273/view', 'Rekap pemakaian bandwidth SD di Kalimantan dari Ruijie Cloud', 0),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1DgNqMLoUahiASVmApUfHt87eBwPPCZyb/view', 'Crosscheck serial number perangkat Ruijie dengan data Mas Panda', 1),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1C8p0XQ7vQYLM__AjeSEWRc31VXmxwOia/view', 'Sheet perbandingan SN perangkat per lokasi sekolah', 2),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1GmM13Q0G3PumM0o894iOmkDLoD1gp2HF/view', 'AP Ruijie terdaftar di Ruijie Cloud dan eWeb management', 3),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1Dpp9zpDZo09QpNUTrVIQqPGjsSPSIjKv/view', 'Konfigurasi hotspot dan captive portal di Mikrotik', 4),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1msm6q2AkVpE6VB6g_v_2AH4TTFiSC6aH/view', 'Penentuan titik homepass Prangat Selatan di Google Earth Pro', 5),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1IO9utvAm81_-xuMK18NwGptHrk1peYji/view', 'Layar LED Taman Bhinneka saat persiapan soft opening', 6),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1SxzFHoP2fPEFIXxDi23kx0DIXZbsya4a/view', 'Panel kontrol dan perangkat display di balik panggung', 7),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/18qHAD6CHEYyzSCzeXAq0y-kZ31loYjqQ/view', 'Display booth yang disiapkan untuk soft opening', 8),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1d4wJWY6nea30UpzNJ6lv8jQJKfm7h0J_/view', 'Gerbang Taman Bhinneka GIK UGM', 9),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/1OYitD_w3rL_ca7RjB3nXMrF5caMgIIwx/view', 'Kiosk interaktif di depan Taman Bhinneka', 10),
  ('d97bfa40-be9c-4edd-b315-9986b76e04a5', 'image', 'https://drive.google.com/file/d/117fO_OPxofyNZo9UHlmka2HzB4QN-rCW/view', 'Suasana acara opening Taman Bhinneka', 11);
