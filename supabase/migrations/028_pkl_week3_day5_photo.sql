-- =============================================================
-- Naidrahiqa Portfolio - Jurnal PKL Minggu 3: foto Jumat (Day 5)
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 027)
-- =============================================================

update public.projects
set
  content = replace(
    content,
    $old$### Jumat, 18 Desember 2026
Membuat titik-titik rumah calon client di daerah Ngebel Gede lewat Google Earth. Hasilnya berupa data titik rumah calon client yang dipakai untuk perencanaan jaringan berikutnya.$old$,
    $new$### Jumat, 18 Desember 2026
Membuat titik-titik rumah calon client di daerah Ngebel Gede lewat Google Earth. Hasilnya berupa data titik rumah calon client yang dipakai untuk perencanaan jaringan berikutnya.

![Penentuan titik rumah calon client di daerah Ngebel Gede lewat Google Earth](https://lh3.googleusercontent.com/d/1F_CHM0i5KO6hGpDORWNWmbNpNgEdLjjk=w1600)$new$
  ),
  updated_at = now()
where slug = 'pkl-minggu-3-crosscheck-sn-perbaikan-videotron-dan-jalur-odp'
  and content not like '%1F_CHM0i5KO6hGpDORWNWmbNpNgEdLjjk%';
