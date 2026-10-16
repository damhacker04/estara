# Perbaikan dependency Sanity

Tanggal: 16 Oktober 2026. Branch: `feat/sanity`. Tidak ada commit atau push dalam pekerjaan ini.

## Perubahan

| Temuan awal                             | Perbaikan                                                                                                                                                                                                                                      |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `uuid@10.0.0`, GHSA-w5hq-g745-h8pq      | Override terbatas `typeid-js@1.2.0 > uuid` ke 11.1.1. Verifikasi 1.000 TypeID unik, UUID v7 round trip, dan penolakan output buffer terlalu kecil pada v3/v5/v6.                                                                               |
| `sprintf-js@1.0.3`, GHSA-hp3w-g68c-fv3c | Upgrade `@vercel/frameworks > js-yaml` ke 4.3.2; patch pemanggilan `safeLoad` menjadi `load`. YAML tetap menolak tag JavaScript. Jalur argparse 1/sprintf-js hilang.                                                                           |
| `braces@3.0.3`, GHSA-vfj7-8cjw-p6xm     | Migrasi pencarian query Sanity dari globby/fast-glob ke tinyglobby; watcher dari chokidar 3 ke 4 dengan pencocokan pattern terpisah. Migrasi pencarian root Next ESLint ke tinyglobby juga menghapus jalur braces pada dependency development. |

Override `@vercel/frameworks > smol-toml@1.9.0` dari perbaikan sebelumnya tetap dipakai. Sanity tetap dependency aplikasi; tidak dipindahkan ke devDependencies untuk menyembunyikan hasil audit.

## Mengapa ada patch paket

Registry belum menyediakan versi patched untuk braces dan sprintf-js pada saat pengerjaan. Mengubah nomor versi saja tidak menghilangkan kode rentan. Patch berikut memigrasikan pemakainya dan menghapus dependency lama dari graph:

- `patches/@sanity__codegen@8.2.0.patch`: tinyglobby untuk pencarian query, chokidar 4 untuk pemantauan direktori, serta picomatch untuk seleksi file. Menangani pola brace, pengecualian, file baru dalam direktori baru, jalur Windows, direktori literal, dan pembatalan timer debounce ketika berhenti.
- `patches/@next__eslint-plugin-next@16.4.0.patch`: ganti satu pemanggilan pencarian root direktori dengan tinyglobby. Tetap mendukung root eksplisit, array root, dan pola brace; matikan ekspansi direktori agar tidak memasukkan semua subdirektori sebagai root aplikasi.
- `patches/@vercel__frameworks@3.29.0.patch`: sesuaikan satu pemanggilan parser ke API js-yaml 4.

`pnpm.patchedDependencies`, `pnpm.packageExtensions`, dan override di `package.json` adalah satu kesatuan. Extension menambahkan dependency yang benar-benar dipakai patch; override `-` hanya menghapus dependency yang pemanggilannya sudah diganti. Tidak ada paket dummy, alias untuk menyamarkan braces, audit ignore, ataupun pengecualian severity.

Chokidar 4 [menghapus dukungan glob bawaan](https://github.com/paulmillr/chokidar#upgrading); karena itu watcher memantau direktori induk pola dan memfilter event. Memantau hasil glob awal saja akan melewatkan file baru. Pencarian tinyglobby ditambatkan ke root filesystem untuk menangani pola absolut di luar cwd pada Windows, tanpa mengganti cwd proses.

Patch disimpan sebagai diff sumber yang dapat ditinjau dan diterapkan ulang oleh `pnpm install --frozen-lockfile --ignore-scripts`, sesuai cara instalasi workflow keamanan. Perintah `pnpm patch-commit` hanya menghasilkan file patch/lockfile lokal; bukan Git commit.

## Verifikasi

`scripts/security/dependency-compatibility.test.mjs` menggunakan dependency transitif yang benar-benar terpasang. Pengujian mencakup UUID/TypeID, YAML/TOML/JSON, penolakan tag JavaScript, root ESLint, ekstraksi query, dan watcher yang menjalankan worker TypeGen asli. Fixture memakai direktori sementara; tes tidak menulis ke Content Lake.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm security:test
pnpm sanity:test
pnpm typecheck
pnpm lint
pnpm format:check
pnpm exec sanity schema extract --path .sanity/schema.json --force
pnpm build
pnpm security:check
```

Pengecualian braces pada PR staging dicabut sesuai aturan baseline sebelumnya setelah dependency diganti. Tes policy memastikan temuan lama sekalipun tetap ditolak. Kelulusan mengharuskan audit production dan audit penuh bersih, registry/report valid, serta pemeriksaan graph dan runtime build berhasil. Kelulusan audit hanya mencakup kerentanan yang diketahui; checklist akses, draft/preview, backup, dan produksi tetap mengikuti rencana CMS.

Hasil lokal: audit production **PASS**, audit penuh **PASS**, nol advisory; runtime verification **PASS** (7 trace, 1.928 entri file, 735 bundle). Seluruh 17 tes keamanan/kompatibilitas dan 10 tes Sanity lolos, begitu juga typecheck, lint, build, serta ekstraksi schema. Studio staging tetap menampilkan form Tentang Estara setelah reload. Tidak melakukan upload atau publish konten untuk pengujian ini.

## Pemeliharaan

Saat memperbarui Sanity, CLI, codegen, Next ESLint, atau framework detector:

1. Tinjau apakah upstream sudah menghapus dependency rentan dan memakai API pengganti.
2. Perbarui atau hapus patch, package extension, dan override terkait bersama-sama. Jangan hanya menghapus berkas patch atau aturan audit.
3. Jalankan ulang seluruh perintah verifikasi di atas. Perhatikan perubahan API watch/glob dan format YAML; jangan memaksakan major baru tanpa tes kompatibilitas.
4. Pertahankan syarat nol advisory di seluruh branch. Peer warning TypeScript pada fitur workflow CLI merupakan isu terpisah dan tidak dihitung sebagai advisory audit.

Rujukan: [UUID changelog](https://github.com/uuidjs/uuid/blob/main/CHANGELOG.md), [Chokidar](https://github.com/paulmillr/chokidar), [tinyglobby](https://github.com/SuperchupuDev/tinyglobby), [js-yaml](https://github.com/nodeca/js-yaml).
