# Estara project guidance

- Prioritaskan desain dan pengalaman pengguna yang disepakati melalui anotasi. Struktur kode boleh disesuaikan untuk mendukung desain.
- Scope aktif: frontend one-page (hero, About dan Contact). Jangan menambahkan database, endpoint booking, pembayaran atau autentikasi tanpa permintaan implementasi fitur tersebut.
- Jaga routes di src/app tetap tipis. Komponen, konten, dan motion spesifik fitur berada di src/modules/<feature>.
- Gunakan CSS Modules dan token src/styles/tokens.css. UI tidak mengandung aturan bisnis atau kredensial.
- Tempatkan GSAP di hook motion dengan cleanup listener, ticker, observer, dan context; hormati prefers-reduced-motion.
- Pertahankan keyboard navigation, semantic controls, dan mobile layout. Galeri hero berjalan otomatis perlahan pada desktop dan mobile, berhenti saat kartu di-hover atau berinteraksi, dan menghormati reduced motion. Input horizontal mempertahankan efek lensa termasuk mobile; scroll vertikal menuju section berikutnya. Tidak ada kontrol suara di hero. Deretan portrait About berjalan menyamping sesuai anotasi, tanpa tombol jeda sesuai anotasi terbaru; tetap sediakan fallback reduced motion. Intro mobile masuk otomatis tanpa suara; pembuka selalu dimulai dari hero. Footer mobile statis tanpa reveal scroll.
- Jangan menyatakan foto contoh sebagai karya Estara. Pertahankan kredit dan penanda ilustrasi dalam dokumentasi sampai aset resmi tersedia; label/kredit pada hero, album, dan footer About dihapus sesuai anotasi. Ulasan dummy About diizinkan pengguna untuk preview dan diberi penanda contoh sampai ulasan asli tersedia. Deretan foto penutup sebelum footer diganti dengan logo kampus PTIQ, IIQ, UBL, UNINDRA dan UIN Jakarta yang diberikan pengguna. Gunakan judul Cerita dari berbagai kampus; jangan menyiratkan kerja sama resmi institusi.
- Font GT Super Display dan PP Neue Montreal hanya dipasang bila file webfont berlisensi diberikan. Jangan mengambil file font dari situs referensi.
- Commit dan push dilakukan sendiri oleh pengguna. Jangan menjalankan git commit atau git push kecuali pengguna secara eksplisit meminta tindakan tersebut pada tugas yang sedang dikerjakan.
- Jalankan pemeriksaan yang relevan sebelum commit. CI mencakup typecheck, lint, format:check, build.
- Git root adalah folder estara ini. Jangan stage folder induk, preview lama, secret, build output, atau node_modules.
- Deployment produksi dan backend ditunda; pengembangan lokal dan GitHub adalah scope saat ini.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
