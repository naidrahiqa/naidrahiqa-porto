-- =============================================================
-- Naidrahiqa Portfolio - Rapikan data yang masih placeholder
-- Jalankan di Supabase Dashboard > SQL Editor
--
-- 1. Cover kartu Perkenalan: video Drive tidak punya thumbnail,
--    jadi posternya putih polos. Diganti foto sesi perkenalan.
-- 2. Tagline profil masih "Nothings" (tampil di halaman About).
-- 3. Featured project cuma satu dan isinya repo uji "test",
--    sehingga "Selected work" di homepage kosong 2/3.
--    Diganti tiga proyek sekolah yang punya cover asli.
-- =============================================================

update public.profiles set
  tagline = 'Networking student building kernels, networks, and security tools.',
  updated_at = now()
where id = 1;

update public.projects set
  cover_image = 'https://lh3.googleusercontent.com/d/1fpiIZFAFil6Pni8emMkYlH8y02-OnZO4=w800',
  updated_at = now()
where slug = 'pkl-perkenalan-pt-aqrapana-daya-mandiri';

update public.projects set featured = false
where featured = true;

update public.projects set featured = true, updated_at = now()
where slug in (
  'junior-network-administrator',
  'topologi-b',
  'osint-malware-phising'
);
