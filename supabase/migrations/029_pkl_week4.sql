-- =============================================================
-- Naidrahiqa Portfolio - Jurnal PKL Minggu 4 (21 - 24 Desember 2026)
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 028)
-- =============================================================

insert into public.projects (
  title, slug, category, class_level, subject, description, content,
  cover_image, language, layout, published, featured, sort_order
) values (
  'Stand Taman Bhinneka, Operator Videotron, dan Link Budgeting',
  'pkl-minggu-4-stand-taman-bhinneka-operator-videotron-dan-link-budgeting',
  'school', 'xii', 'PKL',
  'Minggu keempat diisi pekerjaan lapangan dan kantor: memasang stand dan banner Taman Bhinneka di GIK UGM, menjadi operator videotron saat acara, lalu menentukan titik JB, slack, dan link budgeting fiber optik.',
  $pkl$## Ringkasan Kegiatan
Minggu keempat tetap campur antara kerja lapangan dan kantor. Awal minggu berangkat ke GIK UGM untuk mengantar dan memasang stand serta banner Taman Bhinneka, lalu Selasa kembali ke GIK sebagai operator videotron saat acara. Rabu diisi pekerjaan kantor untuk menentukan titik JB, slack, dan menghitung link budgeting dari data redaman fiber optik. Kamis dipakai untuk menyelesaikan sisa pekerjaan kantor, lalu Jumat libur Natal.

## Rincian Kegiatan Harian

### Senin, 21 Desember 2026
Berangkat ke GIK UGM untuk mengantar dan memasang stand serta banner Taman Bhinneka. Stand, X-banner, dan papan sambutan ditata di area masuk supaya informasi acara mudah terlihat pengunjung. Cutter, plastik, dan solasi dipakai untuk merapikan sambungan banner dan perlengkapan stand.

![Stand dan banner Taman Bhinneka GIK UGM setelah dipasang di area masuk](https://lh3.googleusercontent.com/d/1dB5rZ0Lva0IwGCc2-TeXFR49K6aC2m1Q=w1600)

### Selasa, 22 Desember 2026
Menjadi operator videotron di GIK UGM. Tampilan presentasi bertema "Teknologi Digital dalam Pembelajaran PAUD, TK, & SD di Era AI" diatur dari laptop dan panel kontrol supaya materi tampil tepat waktu selama acara. Layar juga dipantau terus agar pergantian slide dan konten tetap sesuai urutan acara.

![Tampilan videotron GIK UGM saat sesi pemaparan teknologi digital](https://lh3.googleusercontent.com/d/1lkm2QmdBZ1kqFt9vvS9Z7518JZIQXoBk=w1600)

![Meja operator videotron dengan laptop dan panel kontrol](https://lh3.googleusercontent.com/d/17u3VUzKtAF086TlI6C94sKShl3LSfqdE=w1600)

### Rabu, 23 Desember 2026
Menentukan titik JB (joint box), slack, dan menghitung link budgeting di kantor Divisi Teknis. Titik-titik JB dan jalur ditandai lewat Google Earth, lalu perhitungan redaman dicek di Google Sheets dengan mengacu pada tabel redaman fiber optik single mode dan multimode. Hasil perhitungan dipakai untuk memastikan jalur yang direncanakan masih masuk batas budget link.

![Penentuan titik JB, slack, dan pengecekan link budgeting lewat Google Earth dan Google Sheets](https://lh3.googleusercontent.com/d/1kn9i6FJcwavDPrT_m0Es75PSJBLAOpz3=w1600)

### Kamis, 24 Desember 2026
Hari kerja terakhir minggu keempat. Kegiatan di kantor Divisi Teknis diisi dengan merapikan hasil pekerjaan dan menyelesaikan sisa administrasi sebelum libur Natal.

### Jumat, 25 Desember 2026
Libur Natal.

## Hal Baru yang Dipelajari
- Memasang stand dan banner Taman Bhinneka dengan rapi di area acara GIK UGM.
- Menjadi operator videotron dengan mengatur tampilan presentasi dari laptop dan panel kontrol.
- Menentukan titik JB, slack, dan menghitung link budgeting fiber optik menggunakan Google Earth dan Google Sheets.
- Membaca tabel redaman fiber optik single mode dan multimode untuk mengecek hasil perhitungan link budgeting.

## Kendala & Catatan
- Pemasangan banner dan stand perlu diikat kuat dan rapi supaya tidak mudah bergeser.
- Saat menjadi operator videotron, pergantian tampilan presentasi harus mengikuti alur acara.
- Perhitungan link budgeting butuh ketelitian karena titik JB, slack, dan panjang jalur saling memengaruhi hasil.
$pkl$,
  'https://lh3.googleusercontent.com/d/1dB5rZ0Lva0IwGCc2-TeXFR49K6aC2m1Q=w800',
  'Minggu 4 | 21 - 24 Desember',
  'text-first',
  true, false,
  114
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  content = excluded.content,
  cover_image = excluded.cover_image,
  language = excluded.language,
  layout = excluded.layout,
  published = excluded.published,
  sort_order = excluded.sort_order,
  updated_at = now();
