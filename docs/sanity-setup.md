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

Route groups memisahkan font, reset CSS, dan provider animasi website dari Studio. `globalNotFound` diaktifkan sesuai dokumentasi Next.js lokal karena ada dua root layout. Website mengizinkan gambar CDN Sanity dan iframe dari origin yang sama agar bisa dimuat Presentation; akses API Sanity dari browser tetap khusus `/studio`. Route Studio memiliki `noindex, nofollow`, `frame-ancestors 'none'`, dan autentikasi Sanity.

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

Login browser ke staging berhasil; enam menu dan kelompok form About terverifikasi. Menu create hanya menampilkan tiga koleksi. Migrasi mengunggah 10 aset dan mengisi 18 draft; pengujian publish belum dilakukan. Integrasi tahap 5 dan 6 dijelaskan di bawah.

## Album → Beranda → modal dan preview draft

Integrasi memakai query ringkasan album berurutan di server, adapter dengan batas data, lalu props UI. Detail maksimal 24 foto baru diambil saat album dibuka. URL memakai ID stabil (`/?album=album-portrait`), bukan judul. ID dan key foto tetap dipertahankan; metadata sesi kosong disembunyikan. Foto memakai transformasi CDN, crop/hotspot, ukuran responsif, serta gambar zoom yang diminta saat dibuka. WebGL memakai gambar dengan CORS agar efek lensa tetap berjalan.

Modul terkait:

- `src/sanity/content`: query, adapter, dan client server-only.
- `src/sanity/preview`: konfigurasi lokasi Presentation, pemeriksaan akses, dan toolbar preview.
- `src/app/api/content`: endpoint ringkasan preview dan detail album.
- `src/app/api/draft-mode`: aktivasi dengan validasi secret Sanity dan keluar melalui POST origin yang sama.
- `src/modules/home/hooks/useHomeContent.ts` serta `AlbumLoader.tsx`: pembaruan preview dan lifecycle permintaan; komponen visual tetap menerima data siap render.

### Menyiapkan token Viewer

1. Buka project **Estara Photography** di Sanity Manage, lalu **API → Tokens → Add API token**.
2. Isi nama **Estara staging preview**, pilih izin **Viewer**, lalu buat token.
3. Simpan nilainya hanya di `.env.local`: `SANITY_API_READ_TOKEN=nilai_token`. Jangan memakai awalan `NEXT_PUBLIC_`, mengirim token lewat chat, atau memasukkannya ke Git.
4. Restart `pnpm dev` bila environment belum terbaca. Token yang kosong membuat preview gagal tertutup; pengunjung tidak diberi akses draft.

Token ini hanya digunakan server untuk membaca draft dan memvalidasi secret preview. Studio memakai sesi login pengelola untuk mengedit; endpoint konten tidak menyediakan operasi tulis. Token lokal sudah dikonfigurasi saat pengujian, tanpa mencatat nilainya pada dokumentasi atau output pemeriksaan.

### Cara memeriksa perubahan

1. Buka `/studio`, pilih **Preview**. Form Beranda tampil bersama website; opening dilewati khusus sesi preview.
2. Pilih referensi album pada Beranda untuk membuka form Album. Tombol **Used on one page** menampilkan lokasi album; pilih lokasi tersebut untuk membuka modal yang sesuai, termasuk draft album yang belum dipilih di Beranda.
3. Ubah draft melalui form. Beranda dan album terbuka mengambil pembaruan sekitar tiga detik sekali selama tab terlihat, ditambah waktu jaringan. Pilihan grid tidak direset oleh perubahan judul atau urutan foto.
4. Matikan **Edit** di toolbar Presentation saat ingin menguji klik galeri, grid, zoom, dan penutupan modal. Klik langsung ke field pada elemen beranimasi serta mode tenang penuh masih tahap 7.
5. Gunakan **Keluar preview** setelah menutup modal, atau browser privat untuk melihat perilaku pengunjung. Tautan preview mengandung secret sementara; jangan menyebarkannya. Tidak ada shared preview yang diaktifkan dalam tahap ini.

Sesi draft memerlukan cookie Next yang sah. Parameter URL atau cookie perspektif saja tidak membuka draft. Pilihan published membaca konten published, termasuk ketika sesi preview aktif. Respons endpoint bersifat private/no-store; draft tidak memakai cache publik. Tidak ada token baca yang dikirim sebagai props atau ditanam ke bundle browser.

### Fallback dan batas tahap ini

- Selama Beranda belum published atau layanan published gagal dibaca, tampilkan demo lokal yang sudah ada. Album lokal tidak mengisi metadata kamera/lokasi contoh sebagai fakta.
- Beranda published yang sengaja kosong tetap kosong; referensi hilang dan album nonaktif disaring. Referensi yang belum published tidak membuat draft bocor ke pengunjung.
- Error preview ditampilkan, tidak diam-diam diganti konten published. Modal menyediakan status memuat, coba lagi, dan kembali; permintaan dibatalkan saat ditutup.
- Published memakai revalidasi 30 detik, belum webhook. Draft memakai polling tanpa cache. Ini belum pengujian siklus publish/unpublish produksi.
- Pada akhir tahap 5, About, testimoni, kampus, kontak, footer, dan SEO belum terhubung. Integrasi tahap 6 di bawah menggantikan batas ini; penanda contoh testimoni tetap tampil.
- Preview baru tersedia lokal. Akses preview jarak jauh, role produksi, pencabutan akses, dan pemulihan backup belum termasuk hasil tahap ini.

### Pengujian integrasi

Pengujian adapter mencakup crop/hotspot, batas 12 kartu/24 foto, referensi kosong, urutan/key stabil, metadata opsional, URL preview, dan ID dokumen. Pemeriksaan HTTP dengan secret uji sementara memastikan akses anonymous/secret palsu/cookie palsu ditolak, pengalihan eksternal ditolak, draft album nonaktif hanya bisa dibaca dalam preview, perspektif published menolak draft, serta POST keluar menghapus cookie sesi. Dokumen dan secret QA terpisah dipakai untuk pengujian; konten migrasi tidak diedit atau dipublish.

Pengujian browser memeriksa Presentation dengan form Beranda/Album, modal, grid, zoom, serta perubahan judul dan urutan foto tanpa reload. Penyempurnaan overlay klik untuk mengedit perlu diuji kembali terhadap mutation observer Visual Editing dan elemen GSAP pada tahap 7; jangan menambahkan anotasi ke seluruh elemen bergerak tanpa menguji error render berulang.

Hasil tahap 5 pada 16 Oktober 2026: typecheck, lint, format check, production build, **19 tes Sanity**, **17 tes keamanan/kompatibilitas**, dan security check lolos. Audit production maupun penuh mencatat nol advisory; pemeriksaan runtime mencakup 11 trace dan 913 bundle. Pemindaian 984 file build serta HTML pengunjung tidak menemukan nilai token baca. Smoke test production memastikan fallback lokal, penanda ulasan contoh, CSP tanpa `unsafe-eval`, dan penolakan draft untuk pengunjung.

Browser diuji pada viewport desktop 1440×900 dan mobile 390×844. Lokasi album dari Studio membuka modal yang benar; setelah dokumen QA dihapus, modal menampilkan status tidak tersedia dengan kontrol kembali. Pemeriksaan akhir: 18 draft konten, nol konten published, tiga testimoni contoh, nol dokumen QA tersisa. Bukti lokal yang diabaikan Git: `.sanity/verification/album-preview-staging.png`. Uji reduced motion menyeluruh, publish/unpublish, webhook, dan produksi tetap mengikuti tahap berikutnya.

## About, testimoni, kampus, kontak, footer, dan SEO

Tahap 6 menghubungkan seluruh field About dan Pengaturan Website ke `staging`. Query mengambil field yang diperlukan saja; adapter server membatasi jumlah/teks, menyaring referensi hilang/nonaktif/ganda, dan mempertahankan ID serta urutan editor. Komponen visual menerima kontrak data dari `src/modules/about/types.ts`. Foto memakai transformasi CDN; logo kampus ditampilkan utuh dengan nama kampus sebagai alt bila alt kosong.

- **Tentang Estara**: kata berganti, ribbon, manifesto, banner, cerita, momen, pilihan testimoni, penutup, dan kampus. Blok nonaktif disembunyikan; daftar kosong tidak otomatis diisi contoh. Satu review menonaktifkan navigasi; pilihan aktif mengikuti ID saat konten berubah.
- **Testimoni**: nama, foto, kutipan, status aktif, serta `isSample`. Semua tiga ulasan migrasi masih contoh; adapter juga memperlakukan flag yang belum terisi sebagai contoh. Label mengikuti slide aktif.
- **Kampus**: judul/subjudul blok, urutan referensi, nama, logo, dan status aktif. Track menyesuaikan jumlah logo; satu logo diam. Tidak menyiratkan kerja sama institusi.
- **Pengaturan Website**: nama, URL/handle Instagram, nomor/pesan WhatsApp, ajakan/CTA footer, dan SEO. Tombol booking, menu mobile, CTA About, serta footer mengikuti sumber kontak yang sama. Pesan WhatsApp di-encode; CTA custom hanya menerima HTTPS tanpa username/password. Tujuan tidak valid tidak dirender sebagai tautan aktif.
- **SEO**: title, description, gambar Open Graph/Twitter berasal dari pengaturan dengan fallback yang jelas. `SITE_URL` server menentukan metadata base (lokal saat ini). `noindex, nofollow` tetap aktif untuk tahap staging; domain serta kebijakan indeks produksi harus ditetapkan sebelum peluncuran.

### Preview dan fallback tahap 6

Di Studio, buka **Tentang Estara**, **Testimoni**, **Kampus**, atau **Pengaturan Website** lalu gunakan lokasi halaman pada Presentation. Lokasi mengarah ke `#tentang`, `#testimoni`, `#kampus`, atau `#contact`. Pemilihan slide review langsung dan klik elemen untuk membuka field tetap tahap 7.

`SiteContentProvider` mengambil pembaruan `/api/content/site` sekitar tiga detik sekali selama tab terlihat, membatalkan permintaan saat dilepas, dan memperbarui metadata server ketika SEO/nama berubah. Endpoint hanya tersedia bagi sesi preview sah, private/no-store, dan tidak menyediakan operasi tulis. Toolbar menunjukkan kegagalan; parameter perspektif saja tidak membuka akses draft. Toolbar digeser agar tidak menutup navigasi hero.

Public memakai published dengan revalidasi 30 detik. Singleton published yang belum ada atau gagal dibaca memakai snapshot lokal yang disetujui di `src/modules/about/content/fallback.ts`; singleton published yang sengaja kosong tetap kosong. Tidak ada fallback demo untuk draft kosong. Sampai konten diterbitkan, pengunjung masih melihat snapshot lokal, sementara preview memakai draft staging.

Struktur DOM, kelas CSS, animasi GSAP, dan perilaku reduced motion dipertahankan. Blok teks memakai key konten agar cleanup SplitText tidak menulis ulang teks lama saat draft berubah. Hook motion menangani nol/satu kata dan section yang disembunyikan. Pengujian reduced motion menyeluruh serta seluruh kombinasi konten maksimum tetap termasuk tahap 9.

### Verifikasi tahap 6

Tes adapter mencakup kontak aman, batas array, urutan, referensi tidak aktif/hilang/ganda, flag contoh, logo utuh, section opsional, SEO, dan snapshot fallback. Browser memeriksa perubahan draft pada teks About, kutipan, kontak, footer, serta judul SEO; juga satu/zero item, section nonaktif, dan perpindahan review setelah item aktif dihapus. Perubahan QA sementara pada draft memakai revision guard dan sudah dikembalikan persis ke konten semula. Tidak ada konten dipublish.

HTTP memverifikasi endpoint menolak anonymous/cookie perspektif palsu, respons preview no-store, dan teks/SEO QA draft tidak tampil pada HTML pengunjung. Pemeriksaan desktop 1440×900 dan mobile 390×844 mencakup navigasi kontak, carousel, logo, footer, dan overflow.

Hasil tahap 6 pada 16 Oktober 2026: typecheck, lint, format check, production build, **24 tes Sanity**, **17 tes keamanan/kompatibilitas**, serta security check lolos. Audit production dan penuh tidak menemukan advisory; pemeriksaan runtime mencakup 12 trace dan 924 bundle. Pemindaian 999 file build dan HTML pengunjung tidak menemukan token baca. Smoke test production memverifikasi akses preview terautentikasi, no-store, 2 cerita, 3 testimoni contoh, 5 kampus, metadata Open Graph/Twitter, noindex, CSP, serta penolakan akses draft anonymous/palsu. Inventaris akhir tetap 18 draft konten dan nol published. Bukti browser lokal: `.sanity/verification/about-preview-staging.png`. Tidak ada commit atau push.

## Perbaikan transisi kartu → album — 16 Oktober 2026

Pengujian lanjutan menemukan regresi pembukaan album yang tidak tertangkap pemeriksaan tahap 5/6: flag pembukaan ditandai sebelum timeline selesai. React Strict Mode membatalkan setup pertama saat development, tetapi flag tetap aktif sehingga setup berikutnya melewati animasi. Flag sekarang baru ditandai pada `onComplete`; cleanup dapat memulai ulang animasi yang belum selesai, sedangkan pembaruan draft setelah selesai tidak mengulang entrance.

Saat menunggu detail album, galeri tetap terlihat dan diam pada posisi kartu yang diklik. Dialog pemuatan memakai latar transparan dan panel status kecil dengan tombol batal/coba lagi, menggantikan layar penuh yang memutus transisi. Hero desktop baru disembunyikan saat dialog album tersedia; perilaku latar mobile dipertahankan. Membatalkan pemuatan tidak memutar ulang entrance hero. Durasi/easing desktop dan tumpukan foto mobile tetap mengikuti animasi sebelum integrasi. Metadata album opsional tidak lagi diberikan sebagai target GSAP kosong.

Verifikasi memakai sampling transform DOM selama animasi, bukan hanya screenshot album akhir: preview desktop, preview mobile 390×844, serta mode pengunjung mobile menunjukkan banyak frame transform berbeda dan foto berakhir pada posisi normal. Pengujian mencakup pembukaan ulang, penutupan, serta galeri yang tetap terlihat selama loading. Production build lokal juga diuji pada desktop 1440×900: 151 transform berbeda teramati hingga posisi akhir normal; grid dan zoom tetap berfungsi tanpa error console. Bukti tengah transisi: `.sanity/verification/album-opening-production.png`. Mode pengunjung memakai fallback lokal karena konten staging belum published. Typecheck, lint, format, build, 24 tes Sanity, dan security check lolos; tidak ada perubahan konten Sanity, commit, atau push.

## Perbaikan dependency — 16 Oktober 2026

Tiga temuan awal sudah ditangani: UUID diperbarui ke 11.1.1, parser YAML bermigrasi ke 4.3.2, dan seluruh jalur braces dihapus dengan migrasi pencarian file/watcher. Patch paket tersimpan di folder `patches/` dan otomatis diterapkan pnpm; bukan perubahan manual node_modules yang hilang saat install ulang.

Lihat [rincian perbaikan dependency](sanity-dependencies.md) untuk versi, alasan patch, pengujian kompatibilitas, dan cara merawatnya. Audit production dan penuh harus nol temuan. Pengecualian braces khusus staging yang lama sudah dicabut; tidak ada advisory yang disembunyikan atau dipindahkan ke devDependencies untuk meluluskan audit.

Instalasi masih melaporkan peer warning TypeScript dari `@sanity/workflow-blueprint`, fitur CLI yang tidak dipakai fondasi ini. Ini terpisah dari advisory keamanan; typecheck aplikasi tetap diperiksa.

Checklist keamanan menyeluruh, preview, backup/restore, pencabutan akses, dan role tetap ada pada rencana lengkap dan belum diberi tanda selesai oleh pengujian fondasi.
