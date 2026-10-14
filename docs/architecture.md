# Arsitektur Estara

## Saat ini

Satu aplikasi Next.js dengan modul per fitur. Fondasi bersifat design-first: folder ditambahkan ketika ada tanggung jawab konkret, bukan untuk mengisi struktur kosong.

- `app`: routing dan metadata; homepage menyusun Hero dan About (termasuk footer Contact); `/about` mengarah ke `/#about`.
- `modules/home/components`: intro, hero, dan album; markup, state interaksi tampilan, CSS Modules.
- `modules/home/content`: data foto ilustrasi, kredit, metadata.
- `modules/home/motion`: konfigurasi animasi, lifecycle GSAP, input drag/wheel, renderer WebGL, serta audio opt-in.
- `modules/about`: section editorial `#about`, konten cerita Estara, deretan portrait horizontal, carousel, dan hook GSAP/ScrollTrigger dengan cleanup dan reduced motion.
- `HomeExperienceProvider`: menyimpan status intro selama navigasi client agar kembali dari About tidak mengulang gate suara. Pada reload, intro kembali ke hero; mobile masuk otomatis tanpa suara, sedangkan desktop tetap opt-in. Tidak menyimpan data pengguna atau mengaktifkan audio otomatis.
- `shared`: komponen dan perilaku yang layak dipakai lebih dari satu fitur.
- `config`: identitas situs.

UI mendapat konten melalui data bertipe. Hook animasi menerima mode, status pause, dan preferensi reduced motion. Komponen dialog menangani lifecycle fokus native browser. Perubahan animasi tidak membutuhkan perubahan data foto atau routing.

Tidak ada backend, koneksi Supabase, repository data bisnis, login admin, maupun endpoint booking pada tahap ini.

## SOLID secara praktis

Single responsibility diterapkan pada komponen, styling, konten, dan motion yang terpisah. Kontrak TypeScript dibuat kecil sesuai kebutuhan. Belum ada service class atau dependency injection container yang tidak diperlukan. Ketika backend dibangun, use case bergantung pada kontrak repository; adapter database disambungkan pada server composition.

## Target bertahap

- `portfolio`: album publik dan pengelolaan konten admin.
- `catalog`: paket, harga, lokasi.
- `booking`: pengajuan, alternatif, persetujuan, status pesanan.
- `scheduling`: area kerja, perjalanan, buffer, konflik, penahanan slot.
- `payments`: DP manual dan verifikasi, kemudian gateway bila dipilih.
- `auth` dan `dashboard`: akses admin dan operasional pengelola.

Modul bisnis memiliki domain/application/infrastructure hanya jika dibutuhkan. Routing admin terproteksi tetap memerlukan pemeriksaan izin pada setiap operasi server; nama folder tidak memberikan keamanan.

## Deployment

Repository GitHub terpisah dari preview konsep lama. Target hosting belum dipilih. Next.js tidak dikonfigurasi khusus untuk Vercel atau Sites, dan tidak ada deployment otomatis dalam CI. Domain .id akan dihubungkan setelah keputusan hosting.
