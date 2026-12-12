-- =============================================================
-- Naidrahiqa Portfolio - Jurnal PKL: perkecil ukuran foto
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 024)
--
-- Sebelumnya semua foto disajikan ukuran asli dari Drive (=s0),
-- ada yang sampai 7 MB per foto, jadi satu halaman bisa belasan MB.
-- Sekarang: foto di dalam isi pakai lebar 1600 px dan cover 800 px,
-- tetap tajam di layar retina tapi jauh lebih ringan.
-- =============================================================

update public.projects set
  content = replace(
    replace(content,
      'https://drive.google.com/file/d/',
      'https://lh3.googleusercontent.com/d/'),
    '/view)',
    '=w1600)'),
  cover_image = replace(
    replace(cover_image,
      'https://drive.google.com/file/d/',
      'https://lh3.googleusercontent.com/d/'),
    '/view',
    '=w800'),
  updated_at = now()
where subject = 'PKL'
  and slug like 'pkl-minggu-%';

-- Cover kartu Perkenalan (poster video) juga dikecilkan.
update public.projects set
  cover_image = 'https://lh3.googleusercontent.com/d/16ggrTqjbf40UrrJioUn4P14s-3XtB0Ib=w800',
  updated_at = now()
where slug = 'pkl-perkenalan-pt-aqrapana-daya-mandiri';

-- Data galeri ikut disamakan supaya tidak ada sisa link ukuran asli.
update public.project_media m set
  url = replace(
    replace(m.url,
      'https://drive.google.com/file/d/',
      'https://lh3.googleusercontent.com/d/'),
    '/view',
    '=w1600')
from public.projects p
where m.project_id = p.id
  and p.subject = 'PKL';
