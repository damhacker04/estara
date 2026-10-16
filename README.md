# Estara

Website fotografi wisuda Estara dengan hero interaktif dan konten editorial. Fondasi CMS Sanity tersedia di `/studio` memakai dataset `staging`; website publik masih memakai konten lokal. Booking dan pembayaran belum diimplementasikan.

## Menjalankan

Gunakan Node.js 22 dan pnpm 10.30.3.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Buka http://127.0.0.1:3000. Website publik tidak membutuhkan akun cloud. Studio di http://127.0.0.1:3000/studio membutuhkan akun Sanity dengan akses project Estara. Identifier default dan petunjuk tersedia dalam [setup Sanity](docs/sanity-setup.md). Untuk build lokal, jalankan `pnpm build` kemudian `pnpm start`.

## Fondasi

- Next.js App Router, React, TypeScript strict.
- CSS Modules untuk komponen; token warna dan font di `src/styles/tokens.css`.
- GSAP, Flip, dan `@gsap/react` untuk intro, transisi huruf, serta layout album. WebGL untuk distorsi lensa dan pemisahan kanal warna.
- Font fallback Cormorant Garamond dan DM Sans dibundel lokal melalui Fontsource.
- GitHub Actions memeriksa typecheck, ESLint, format, dan production build.

## Struktur aktif

```text
src/app/                  Routing dan metadata
src/modules/home/         Intro, hero, album, konten contoh, motion
src/shared/ui/            Komponen dialog bersama
src/shared/motion/        Preferensi reduced motion
src/styles/               Global reset dan design tokens
src/config/               Identitas dan tautan Estara
src/sanity/               Schema, object, validasi, dan menu Studio
public/brand/             Logo asli dan favicon konsep
public/images/demo/       Foto contoh dengan kredit
docs/                     Arsitektur, arah desain, anotasi, rencana bisnis
```

## Kontrol hero

- Intro menampilkan kolase foto dan progres pemuatan, lalu pilihan masuk dengan/tanpa suara. Suara rana saat klik dan klik roda kamera saat scroll disintesis secara orisinal, hanya aktif setelah opt-in.

- Galeri diam saat awal dan bergerak hanya saat menerima input.
- Drag/swipe, scroll di seluruh hero, tombol panah, atau tombol penanda bawah untuk menjelajah. Hover foto memberikan spotlight.
- `CHANGE ANIMATION` menjalankan satu putaran cepat dengan kilatan bloom dan RGB, lalu kembali ke posisi semula. Arah lensa saat tombol ditekan mengikuti mode yang baru dipilih, sama seperti saat scroll.
- Klik foto untuk transisi tumpukan menuju album editorial. `CHANGE VIEW` mengubah layout dengan GSAP Flip. Klik foto album membuka zoom penuh dengan pan; CLOSE/Escape pada zoom mengembalikan foto ke tempat asal. `CLOSE` / Escape kembali ke hero.
- ABOUT dan CONTACT membuka panel. CONTACT menuju Instagram resmi yang diberikan pemilik proyek.
- Reduced motion menonaktifkan entrance dan distorsi lensa.

## Status referensi

Referensi hero: https://www.phsofia.com/. Implementasi ini ditulis ulang untuk Estara. Tidak menggunakan source code, foto, atau file font milik situs referensi. Komposisi dan urutan transisi mengacu pada anotasi serta rekaman 59,63 dan 22,93 detik yang diberikan pengguna. Wordmark menggunakan artwork logo asli Estara. Shader lensa ditulis khusus untuk Estara; tidak menyalin shader referensi dan tidak mengklaim kesamaan pixel/timing 100%.

Font referensi yang teramati: GT Super Display (judul, weight 300) dan PP Neue Montreal (teks kecil). Keduanya belum disertakan karena file webfont berlisensi belum disediakan. Token sudah menyiapkan nama font final, dengan fallback lokal untuk preview. Warna memakai putih, abu-abu, dan lavender Estara.

Foto yang digunakan adalah ilustrasi Unsplash, bukan portofolio Estara. Lihat [kredit aset](docs/asset-credits.md).

## Pemeriksaan

```sh
pnpm typecheck
pnpm lint
pnpm sanity:test
pnpm format:check
pnpm build
pnpm security:test
pnpm security:check
```

Perbaikan dependency Sanity menggunakan patch pnpm yang teruji. Detail pemeliharaan dan pemeriksaan keamanan ada di [catatan dependency](docs/sanity-dependencies.md).

Konten lokal sudah disalin ke dataset staging sebagai 18 draft dan 10 aset. Ketiga testimoni tetap ditandai contoh; frontend masih memakai konten lokal. Pemetaan, perintah migrasi, backup, dan hasil verifikasi ada di [laporan migrasi staging](docs/sanity-migration.md).

## Tahap berikutnya

Iterasi desain hero bersama pemilik proyek, kemudian galeri dan pengalaman booking. Modul backend dibuat bertahap setelah kebutuhan tampilan disepakati. Rencana produk tersimpan di [alur booking](docs/booking-flow.md) dan [arsitektur](docs/architecture.md). Deployment produksi dan domain masih ditunda.
