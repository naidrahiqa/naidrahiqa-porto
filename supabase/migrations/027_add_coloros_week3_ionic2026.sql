-- =============================================================
-- Naidrahiqa Portfolio - ColorOS 16, Jurnal PKL Minggu 3, IONIC 2026
-- Jalankan di Supabase Dashboard > SQL Editor (setelah 026)
-- =============================================================

-- ---------- 1. PROJECT: ColorOS 16.0.10.500 CN (Selene) ----------
insert into public.projects (
  title, slug, category, description, content, cover_image, link,
  language, layout, published, featured, sort_order
) values (
  'ColorOS 16.0.10.500 CN - Selene',
  'coloros-16-port-selene',
  'personal',
  'ColorOS 16.0.10.500 CN port for Xiaomi Redmi 10 (selene) with build mirrors, notes, screenshots, and changelogs.',
  $cos$## Tentang build
Port ColorOS 16.0.10.500 CN untuk Xiaomi Redmi 10 (selene). Build ini di-port oleh deadadrish dan di-update oleh [@Naidrahiqa07](https://t.me/Naidrahiqa07).

## Detail
- **ROM**: ColorOS 16.0.10.500 CN
- **Device**: Xiaomi Redmi 10 (selene)
- **Port by**: deadadrish
- **Updated by**: @Naidrahiqa07

## Link
- [Post Telegram](https://t.me/naidrahiqa/55)
- [Download Build (Mirror 1)](https://gofile.io/d/9oiYEd5A)
- [Download Build (Mirror 2)](https://pixeldrain.com/u/zSxHkyFb)
- [Notes](https://telegra.ph/ColorOS-16-by-zelsta7-11-14)
- [Screenshots](https://t.me/zelstaselene/123?single)
- [Changelogs](https://telegra.ph/ColorOS-16-by-Zelsta7-Hotfix-11-21)
$cos$,
  '/projects/coloros-16-selene.jpg',
  'https://t.me/naidrahiqa/55',
  'Android 16',
  'video-focus',
  true, false,
  29
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  content = excluded.content,
  cover_image = excluded.cover_image,
  link = excluded.link,
  language = excluded.language,
  layout = excluded.layout,
  published = excluded.published,
  sort_order = excluded.sort_order,
  updated_at = now();

-- ---------- 2. JURNAL PKL: Minggu 3 (14 - 18 Desember 2026) ----------
insert into public.projects (
  title, slug, category, class_level, subject, description, content,
  cover_image, language, layout, published, featured, sort_order
) values (
  'Crosscheck SN, Perbaikan Videotron, dan Jalur ODP',
  'pkl-minggu-3-crosscheck-sn-perbaikan-videotron-dan-jalur-odp',
  'school', 'xii', 'PKL',
  'Minggu ketiga diisi perawatan perangkat dan pekerjaan lapangan: crosscheck serial number, perbaikan kabel RJ45 videotron GIK, sampai menentukan titik tiang, panjang jalur, dan jumlah ODP.',
  $pkl$## Ringkasan Kegiatan
Minggu ketiga masih campur antara kerja kantor dan lapangan. Awal minggu dipakai untuk merapikan ruang kerja dan menuntaskan crosscheck serial number perangkat, pertengahan minggu turun ke GIK UGM untuk memperbaiki kabel RJ45 videotron, lalu akhir minggu kembali ke peta untuk menentukan titik tiang, panjang jalur, jumlah ODP, dan titik rumah calon client.

## Rincian Kegiatan Harian

### Senin, 14 Desember 2026
Merapikan ruang kerja Pak Aris di kantor Divisi Teknis. Pekerjaan hari ini lebih ke menjaga area kerja tetap rapi dan siap dipakai untuk pekerjaan teknis berikutnya.

### Selasa, 15 Desember 2026
Melanjutkan crosscheck data serial number perangkat antara pihak Ruijie dan Om Panda di Google Sheets. Banyak kode SN yang terlihat hampir sama, jadi pengecekan dilakukan ulang dengan fitur pencarian dan filter supaya tidak ada data yang tertukar. Hasilnya data SN sudah terverifikasi dan tersusun rapi.

![Crosscheck data serial number perangkat Ruijie dan Om Panda di Google Sheets](https://lh3.googleusercontent.com/d/1VdAPT6U3KP1oN3saz68yyXlG4k9hIWwa=w1600)

### Rabu, 16 Desember 2026
Perbaikan kabel RJ45 pada videotron GIK UGM. Kabel cat 6 dicek dan diganti supaya sambungan ke panel videotron kembali presisi, lalu display diuji sampai tampil normal lagi. Bagian tersulit ada di lepas-pasang panel agar tetap rapi dan presisi.

![Perbaikan kabel RJ45 videotron di GIK UGM](https://lh3.googleusercontent.com/d/14GN9eK3GldeXRou5pxQpP4Ac_F9ij7uq=w1600)

### Kamis, 17 Desember 2026
Menentukan titik tiang, panjang jalur, dan jumlah ODP yang akan dipakai lewat Google Earth. Jalur dan titik-titik tiang ditandai di peta, lalu dihitung kebutuhan ODP dari data jalur tersebut.

![Penentuan titik tiang dan jalur ODP di Google Earth](https://lh3.googleusercontent.com/d/1II7vDuJtc4NQXbXrG1zYOA2rbK72yhRR=w1600)

### Jumat, 18 Desember 2026
Membuat titik-titik rumah calon client di daerah Ngebel Gede lewat Google Earth. Hasilnya berupa data titik rumah calon client yang dipakai untuk perencanaan jaringan berikutnya.

## Hal Baru yang Dipelajari
- Crosscheck data serial number perangkat dengan fitur pencarian dan filter di Google Sheets supaya data aset tetap konsisten.
- Perbaikan kabel RJ45 cat 6 pada videotron, termasuk melepas dan memasang panel agar sambungan kembali presisi.
- Menentukan titik tiang, panjang jalur, jumlah ODP, dan titik rumah calon client dari citra Google Earth.

## Kendala & Catatan
- Kode serial number perangkat banyak yang hampir sama, jadi pengecekan harus dilakukan berulang dan teliti.
- Panel videotron perlu dilepas-pasang dengan presisi saat mengganti kabel RJ45.
$pkl$,
  'https://lh3.googleusercontent.com/d/1II7vDuJtc4NQXbXrG1zYOA2rbK72yhRR=w800',
  'Minggu 3 | 14 - 18 Desember',
  'text-first',
  true, false,
  113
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

-- ---------- 3. SERTIFIKAT: IONIC 2026 (Kategori Networking) ----------
do $$
begin
  if not exists (
    select 1 from public.achievements
    where certificate_url like '%1M-SxUV_FTaDFw6fMsbf_tQrT2sBrU5XV%'
  ) then
    update public.achievements
    set sort_order = sort_order + 1
    where sort_order >= 3;

    insert into public.achievements (
      title, event, category, year, description, certificate_url, sort_order
    ) values (
      'IONIC 2026 - Peserta Kategori Networking',
      'IoT and Networking Competition (IONIC) 2026 - Politeknik Elektronika Negeri Surabaya',
      'competition',
      '2026',
      'Sertifikat penghargaan sebagai peserta Kategori Networking dalam IoT and Networking Competition (IONIC) 2026 di Politeknik Elektronika Negeri Surabaya, 14 November 2026.',
      'https://lh3.googleusercontent.com/d/1M-SxUV_FTaDFw6fMsbf_tQrT2sBrU5XV=w1600',
      3
    );
  end if;
end $$;
