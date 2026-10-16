# Fondasi Sanity Estara

Implementasi lokal pada 16 Oktober 2026, branch `feat/sanity`. Fondasi awal tidak mencakup migrasi. Migrasi staging kemudian dilaksanakan atas permintaan pengguna; lihat [laporan migrasi](sanity-migration.md). Tidak melakukan commit, push, deployment, atau publish konten.

## Menjalankan Studio

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Buka `http://127.0.0.1:3000/studio` dan masuk dengan akun Sanity yang memiliki akses ke project Estara Photography. Konfigurasi default adalah project `f8vgb7ax`, dataset `staging`; judul Studio selalu menampilkan dataset. `.env.example` memuat identifier publik dan bisa disalin ke `.env.local` bila diperlukan. Branch Git tidak menentukan dataset. Jangan mengganti ke `production` saat menguji.

Tidak diperlukan write token, service token, atau secret di environment browser. Studio memakai login pengelola dan izin project Sanity. CORS `http://127.0.0.1:3000` dengan **Allow credentials** sudah ditambahkan setelah persetujuan pengguna; origin `localhost` berbeda dari `127.0.0.1`. Tidak menambahkan wildcard. Origin localhost:3333 yang sudah ada tetap dipertahankan.

## Struktur kode

| Lokasi                             | Tanggung jawab                                                              |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `sanity.config.ts`                 | Konfigurasi Studio, plugin struktur, perlindungan tindakan singleton        |
| `sanity.cli.ts`                    | Konfigurasi CLI lokal menggunakan project/dataset yang sama                 |
| `src/sanity/env.ts`                | Identifier publik, dataset default staging, versi API tetap                 |
| `src/sanity/schemaTypes/documents` | Enam dokumen: siteSettings, homePage, aboutPage, album, testimonial, campus |
| `src/sanity/schemaTypes/objects`   | Foto, logo, item teks, CTA, cerita, dan blok About                          |
| `src/sanity/validation`            | Aturan konten dan pemeriksaan metadata aset                                 |
| `src/sanity/structure`             | Menu Indonesia dan tiga singleton dengan ID tetap sesuai nama tipe          |
| `src/app/(studio)`                 | Layout terpisah dan route tipis `/studio/[[...tool]]`                       |
| `src/app/(site)`                   | Layout dan route website publik dengan URL yang sama                        |
| `src/app/global-not-found.tsx`     | Mempertahankan 404 Estara saat memakai beberapa root layout                 |
| `scripts/sanity`                   | Tes validator dan tes perilaku schema yang dikompilasi Sanity               |

Route groups memisahkan font, reset CSS, dan provider animasi website dari Studio. `globalNotFound` diaktifkan sesuai dokumentasi Next.js lokal karena ada dua root layout. CSP website tetap; hanya `/studio` mendapat akses ke API, CDN aset/font, dan endpoint informasi versi Sanity. Route Studio memiliki `noindex, nofollow`, `frame-ancestors 'none'`, dan tetap memakai autentikasi Sanity.

## Perilaku konten

- Pengaturan Website, Beranda, dan Tentang Estara memakai singleton native Sanity. Menu tambah hanya menawarkan Album, Kampus, dan Testimoni. Tindakan delete, duplicate, dan unpublish singleton disembunyikan di Studio.
- Batas field mengikuti [rencana lengkap](sanity-plan.md), termasuk maksimal 12 album hero, 24 foto/album, 8 foto ribbon unik, 4 cerita, 6 testimoni pilihan, dan 12 kampus pilihan.
- Paragraf tetap satu field; item kata/baris memakai object ber-`_key`. Referensi bersifat strong, daftar pilihan tidak menerima duplikat.
- Kelengkapan blok About hanya diwajibkan saat aktif. Batas maksimum tetap berlaku; blok review/kampus tanpa pilihan boleh kosong. Logo kampus diwajibkan ketika dipilih dalam blok kampus aktif.
- Foto informatif memerlukan aset dan alt. Ukuran maksimum 5 MB; peringatan foto di atas 3 MB atau logo di atas 200 KB. Format yang diterima JPG, PNG, WebP, AVIF. Metadata diperiksa lewat client milik editor; kegagalan pengecekan dilaporkan, bukan dianggap valid.
- Crop/hotspot, caption, kredit, dan URL sumber tersedia. Logo boleh memakai nama kampus sebagai alt pada integrasi frontend berikutnya.
- CTA custom harus HTTPS tanpa username/password. CTA Instagram/WhatsApp menyimpan pilihan tujuan terpusat; pembentukan URL frontend menyusul.
- Testimoni baru default `isSample: true`. Data contoh tidak otomatis diubah menjadi testimoni asli.
- Menambahkan `required()` pada field turunan image/CTA dapat menimpa validasi tipe di Sanity. Composer `requiredContentImage` dan validasi CTA footer mempertahankan aturan bersama; tes schema melindungi perilaku ini.

Validasi Studio dan perlindungan singleton merupakan perlindungan editorial, bukan pembatas akses Content Lake. Operasi melalui API/impor tetap membutuhkan validasi dan izin tersendiri. Dataset public dan aset bukan tempat data pribadi pelanggan; `isActive: false` tidak membuat data privat.

## Verifikasi fondasi

```sh
pnpm sanity:test
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
pnpm security:test
pnpm security:check
pnpm exec sanity schema extract --path .sanity/schema.json --force
```

Sepuluh tes Sanity menguji batas array, gambar wajib, CTA tidak aman, referensi ganda, blok About nonaktif, serta kegagalan lookup aset. Seluruh akses jaringan dalam tes dimock. CI quality checks menjalankan `sanity:test`. Ekstraksi schema hanya menulis output lokal yang diabaikan Git.

Hasil lokal: typecheck, lint, format check, production build, 10 tes Sanity, 17 tes keamanan dan kompatibilitas dependency, dan ekstraksi schema **lolos**. Smoke test production: `/studio` mengembalikan 200 dan `noindex`; CSP production tidak memakai `unsafe-eval`; URL tidak dikenal mengembalikan halaman 404 Estara; `/about` tetap redirect 307 ke `/#about`. Pemeriksaan runtime mencakup 7 trace dan 735 bundle. Security audit sudah diperbaiki; hasil verifikasi terbaru dan catatan pemeliharaan ada di bawah.

Login browser ke staging berhasil; enam menu dan kelompok form About terverifikasi. Menu create hanya menampilkan tiga koleksi. Migrasi berikutnya berhasil mengunggah 10 aset dan mengisi 18 draft; pengujian publish belum dilakukan. Website tetap memakai konten lokal; preview visual/Presentation Tool, draft frontend, query, cache, dan webhook belum diimplementasikan.

## Perbaikan dependency — 16 Oktober 2026

Tiga temuan awal sudah ditangani: UUID diperbarui ke 11.1.1, parser YAML bermigrasi ke 4.3.2, dan seluruh jalur braces dihapus dengan migrasi pencarian file/watcher. Patch paket tersimpan di folder `patches/` dan otomatis diterapkan pnpm; bukan perubahan manual node_modules yang hilang saat install ulang.

Lihat [rincian perbaikan dependency](sanity-dependencies.md) untuk versi, alasan patch, pengujian kompatibilitas, dan cara merawatnya. Audit production dan penuh harus nol temuan. Pengecualian braces khusus staging yang lama sudah dicabut; tidak ada advisory yang disembunyikan atau dipindahkan ke devDependencies untuk meluluskan audit.

Instalasi masih melaporkan peer warning TypeScript dari `@sanity/workflow-blueprint`, fitur CLI yang tidak dipakai fondasi ini. Ini terpisah dari advisory keamanan; typecheck aplikasi tetap diperiksa.

Checklist keamanan menyeluruh, preview, backup/restore, pencabutan akses, dan role tetap ada pada rencana lengkap dan belum diberi tanda selesai oleh pengujian fondasi.
