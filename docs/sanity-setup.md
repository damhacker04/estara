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

## Klik untuk mengedit dan mode tenang — tahap 7

Preview yang dibuka dari Studio sekarang dimulai dalam **Mode tenang**. Intro dilewati; GSAP, SplitText, lensa WebGL, gerak ribbon/logo, serta transisi CSS berhenti. Kata berganti dan kedua foto Momen ditampilkan sebagai target terpisah; galeri dapat digulir horizontal dan dioperasikan dengan tombol panah keyboard. Pengunjung tidak menerima wrapper mode tenang, toolbar, atau anotasi edit.

### Cara menggunakan

1. Buka **Preview** di Studio dan pastikan sakelar **Edit** aktif.
2. Klik teks/gambar untuk membuka field pada form. Pemetaan mencakup sampul album, judul/deskripsi/informasi/foto album, teks dan gambar About, kutipan/nama/foto reviewer, logo kampus, kontak, footer, dan SEO. Item array memakai `_key`, bukan indeks tampilan.
3. Gunakan **Bagian & SEO** untuk menuju Pembuka, Cerita, Momen, Testimoni, Kampus, atau Kontak & footer. Panel ini juga menyediakan field pilihan testimoni/kampus, foto pembuka, pengaturan momen, nama situs, pesan WhatsApp, dan pratinjau title/description SEO.
4. Gunakan **Buka album** di Beranda untuk memeriksa isi modal. Dalam mode tenang, dialog tidak memakai top layer agar overlay Sanity dapat menerima klik. Background tetap inert; tombol kembali, Escape, dan penutupan menu mobile tetap berfungsi. Mode normal menggunakan dialog modal dan animasi yang sama seperti pengunjung.
5. Lokasi dokumen Testimoni membawa `?review=<id>#testimoni`; Kampus membawa `?campus=<id>#kampus`. Reviewer yang dipilih langsung menjadi slide aktif. Dokumen nonaktif/belum dipilih mendapat preview terisolasi dan keterangan. Override ini tidak menulis referensi Beranda/About. Dokumen hilang/belum lengkap mendapat pesan; data biasa tetap tersedia. Album yang dibuka di luar pilihan Beranda juga diberi keterangan.
6. Tekan **Mode tenang aktif** untuk beralih ke **Animasi normal aktif**. Anotasi klik edit hanya aktif dalam mode tenang, supaya observer Visual Editing tidak bertabrakan dengan perubahan DOM GSAP/SplitText. Registry overlay dibuat ulang saat mode berubah, sehingga sakelar **Edit** Studio boleh tetap aktif ketika menguji animasi normal. Untuk kembali mengedit dari album mode normal, tutup album lalu aktifkan mode tenang. Membuka ulang preview memulai mode tenang lagi.
7. Halaman `/` selalu memakai pengalaman pengunjung, termasuk saat browser masih memiliki cookie preview. Studio membuka halaman khusus `/preview`; alamat ini juga dapat dibuka sengaja selama sesi preview sah masih aktif. **Keluar preview** mengakhiri sesi dan kembali ke `/`. Tanpa sesi, `/preview` mengarahkan ke halaman utama. Preview lokal tetap memerlukan server pengembang; preview domain staging tersedia setelah perubahan dideploy pengguna.

### Implementasi dan pengamanan

`src/sanity/preview/attributes.ts` memusatkan metadata field. `EditorProvider` mengatur mode untuk komponen; hook motion menerima kondisi berhenti dengan cleanup. Anotasi eksplisit `data-sanity` tidak menyisipkan karakter tersembunyi ke teks. Visual Editing tetap terhubung untuk pemilihan dokumen/lokasi; pembaruan konten ditangani polling yang sudah ada tanpa refresh iframe otomatis saat setiap edit.

Parameter reviewer/kampus hanya digunakan setelah sesi preview diverifikasi di route server. API tetap private/no-store dan menolak akses anonymous. Query memakai parameter ID dan tipe dokumen tertentu; batas jumlah, URL aset, serta penanda contoh tetap melalui adapter yang sama. Perspektif published dalam sesi editor tetap hanya mengambil published. Tidak ada token klien baru, perubahan permission, webhook, atau publish dalam tahap ini.

### Verifikasi tahap 7

- Browser Presentation memverifikasi klik ke `homePage.featuredAlbums`, `album.title`, `album.photos[_key=="friends"].asset`, `aboutPage.moments.items[_key=="text-1"].text`, nama reviewer, logo kampus, serta `siteSettings.seo.title`.
- Teks Momen diubah sementara melalui Studio, muncul di iframe, lalu dipulihkan. Preview reviewer/kampus nonaktif diuji dengan perubahan status sementara, kemudian dikembalikan aktif. Label dummy tetap muncul. Tidak ada konten dipublish.
- Mode normal preview desktop dan mode pengunjung mobile diuji dengan sampling transform foto saat membuka album; perubahan transform membuktikan transisi tetap berjalan. Mode tenang tidak menjalankan entrance album. Menu mobile dapat dibuka/ditutup meskipun animasi CSS dimatikan. Tidak ditemukan error render berulang pada alur yang diuji.
- HTTP anonymous ke endpoint site, termasuk parameter reviewer/kampus, mendapat 401/no-store. HTML pengunjung dengan parameter yang sama tidak berisi toolbar, anotasi edit, atau pesan override preview.
- **29 tes Sanity**, **17 tes keamanan/kompatibilitas**, typecheck, lint, format check, production build, dan security check lolos. Audit production/penuh tidak menemukan advisory. Pemeriksaan data akhir memastikan 18 draft, nol published, tiga testimoni contoh, dan pemulihan teks/status uji. Pemindaian 1005 file build tidak menemukan nilai token baca. Bukti browser: `.sanity/verification/editor-preview-staging.png` (diabaikan Git). Pengujian seluruh kombinasi konten/reduced motion, webhook, serta keamanan produksi tetap mengikuti tahap 8–10.

## Webhook dan revalidasi staging — tahap 8

Implementasi sudah dideploy oleh pengguna dari branch GitHub `staging` ke `https://estara-staging.vercel.app/`. Pengguna memasang lima environment variables pada environment Production proyek Vercel **estara-staging** (dataset Sanity tetap staging), lalu mengaktifkan webhook. Endpoint yang sebelumnya 404 kini mengembalikan 405 untuk GET, 401 untuk signature hilang/palsu, dan 200 untuk signature valid. Agent tidak melakukan commit atau push.

Webhook **Estara staging — revalidasi konten**, ID `iU09j72yf79jWbWF`, pada project `f8vgb7ax` telah diverifikasi aktif (`isDisabledByUser: false`, `isDisabled: false`). Tujuan: `https://estara-staging.vercel.app/api/sanity/revalidate`. Filter/projection sesuai manifest dan draft tetap dikecualikan. Secret server lokal berada di `.env.local` yang diabaikan Git; nilainya tidak ditulis dalam dokumentasi atau chat. Skrip prepare tetap membuat konfigurasi baru dalam keadaan nonaktif sebagai default yang aman.

### Perilaku dan batas keamanan

- POST memverifikasi signature resmi `@sanity/webhook` terhadap body mentah. Body dibatasi 8 KiB, harus JSON, hanya menerima versi/proyek/dataset/tipe/ID/operasi yang dikenal, dan menolak field tambahan. Tidak menerima query, path, atau tag invalidasi dari pengirim.
- Secret minimal 32 karakter melalui `SANITY_WEBHOOK_SECRET`, tanpa awalan `NEXT_PUBLIC_`. Konfigurasi belum lengkap atau dataset selain staging ditolak. Respons tidak menyertakan secret maupun body; tidak ada operasi tulis konten di endpoint.
- Filter/projection dalam `src/sanity/webhook/definition.ts` memakai `before()`/`after()` agar delete/unpublish tetap membawa identitas dokumen. Trigger create/update/delete hanya enam tipe konten published staging. Draft, release, dan dokumen aset tidak memicu invalidasi; perubahan referensi gambar pada dokumen konten tetap memicu.
- Tag cache dipisahkan menurut project, dataset, dan perspektif published. Album menghapus cache album terkait dan kartu Beranda; Beranda menghapus kartu; About/Testimoni/Kampus menghapus About; Pengaturan Website menghapus pengaturan kontak/footer/SEO. CTA turunan dirakit kembali dengan pengaturan terbaru.
- Setelah signature dan payload lolos, endpoint menunggu tiga detik untuk konsistensi Content Lake lalu memakai `revalidateTag(tag, { expire: 0 })`. Pembacaan berikutnya mengambil data baru. Cache 30 detik tetap menjadi fallback bila webhook belum aktif/gagal; fallback berbasis waktu dapat menyajikan respons lama saat revalidasi berlangsung, sehingga bukan janji pembaruan tepat 30 detik.
- Draft tetap `no-store` dan menggunakan alur preview sebelumnya. Halaman pengunjung yang sudah terbuka tidak dipaksa reload: kunjungan/reload/pembukaan ulang album membaca pembaruan. Tidak ada perubahan desain atau hook animasi dalam tahap ini.
- Pengiriman ulang atau urutan terbalik hanya menghapus cache lagi, tanpa menulis dokumen. Signature lama yang sah tidak ditolak berdasarkan umur; ini bukan deduplikasi persisten atau proteksi replay mutlak. Rotasi secret membatalkan signature dengan secret lama.

### Aktivasi setelah deployment siap

1. Pengguna meninjau lalu memindahkan perubahan `feat/sanity` ke branch deployment `staging` melalui alur Git yang disepakati. Agent tidak melakukan commit, push, merge, atau deploy pada tahap ini.
2. Pada proyek Vercel yang melayani domain staging, isi `NEXT_PUBLIC_SANITY_PROJECT_ID=f8vgb7ax`, `NEXT_PUBLIC_SANITY_DATASET=staging`, dan `SANITY_WEBHOOK_SECRET` dengan nilai yang sama dari `.env.local`. Pilih environment Vercel yang benar-benar melayani branch/domain itu; nama branch `staging` tidak otomatis berarti environment Vercel Preview. Preview draft juga memerlukan token Viewer server sebelumnya dan konfigurasi origin/preview HTTPS yang sesuai. Jangan menyalin secret ke chat, URL, atau repositori.
3. Deploy ulang setelah environment tersimpan. GET endpoint harus 405; POST tanpa signature harus 401 saat konfigurasi lengkap, bukan 404/503. Pastikan endpoint tidak terhalang login Deployment Protection, tanpa membuka preview draft kepada pengunjung.
4. Pastikan URL, dataset, secret, dan konfigurasi webhook sesuai manifest, kemudian aktifkan webhook di Sanity Manage. Draft dan versi release tetap dimatikan. Jangan aktifkan sebelum endpoint siap.
5. Uji publish/update/unpublish dokumen QA terpisah di staging, periksa delivery log Sanity mendapat 2xx, dan pastikan pembacaan pengunjung berikutnya berubah. Periksa juga dependency Beranda/album, About/review/kampus, kontak/footer/SEO; perubahan draft tidak boleh mengubah konten publik. Bersihkan dokumen QA. Tes pengiriman nyata untuk album telah lulus sebagaimana laporan berikut; pengujian browser seluruh dependency tetap bagian tahap 9.
6. Jika ada kegagalan, nonaktifkan webhook, periksa status delivery tanpa mencatat kredensial, dan gunakan fallback cache sementara. Untuk rotasi: nonaktifkan, ganti secret server Vercel dan Secret Sanity secara konsisten, redeploy, uji signature, lalu aktifkan kembali. Jangan gunakan token Viewer sebagai secret webhook.

### Pengujian yang telah dilakukan

- **35 tes Sanity** (termasuk enam tes webhook), **17 tes keamanan/kompatibilitas**, typecheck, lint, format check, production build, dan security check lolos. Audit production/penuh tidak menemukan advisory. Validasi GROQ menjalankan filter/projection sebenarnya pada konteks create/update/delete.
- Tes handler memeriksa signature hilang/salah, secret salah, body diubah, JSON rusak, body terlalu besar, proyek/dataset/tipe/ID asing, draft/release, field ekstra, mapping keenam tipe, pengiriman ulang, serta kegagalan invalidasi yang memberi 503 agar dapat dicoba ulang.
- Smoke test memakai `next start` pada port 3001 dan dokumen QA published sementara di dataset staging. Cache lama terbukti tetap ada sebelum webhook valid; create/update/delete mengubah hasil pembacaan; signature palsu ditolak; pengiriman ulang aman. Dokumen QA dihapus dalam `finally`. Tidak ada dokumen migrasi yang dipublish.
- Pemeriksaan setelah pembersihan: 18 draft migrasi, nol published migrasi, tiga testimoni contoh, 10 aset, dan tidak ada draft yang terbaca anonymous. Bukti pembersihan tersimpan lokal di `.sanity/verification/webhook-qa.json` (diabaikan Git).

Untuk mengulang smoke test, jalankan build lalu `pnpm exec next start --hostname 127.0.0.1 --port 3001` pada terminal terpisah. Dalam PowerShell, set `$env:ESTARA_WEBHOOK_APPLY='1'`, kemudian jalankan `pnpm exec sanity exec scripts/sanity/webhook/smoke.ts --with-user-token`. Hapus env flag tersebut setelah selesai. Skrip hanya menulis dokumen QA baru pada staging dan menghapusnya kembali. Bila proses dihentikan paksa, gunakan ID pada bukti QA untuk membersihkan dokumen tersebut secara spesifik.

`scripts/sanity/webhook/prepare.ts` tanpa flag apply hanya membaca konfigurasi/menampilkan rencana tanpa secret. Dengan flag yang sama, skrip membuat webhook nonaktif bila belum ada; konfigurasi yang sudah ada tidak ditimpa dan secret tidak dirotasi. Manifes disimpan dalam kode agar filter/projection tidak perlu disalin dari ingatan.

Rujukan: [Sanity Webhooks API](https://www.sanity.io/docs/http-reference/webhooks), [validasi webhook Next.js](https://www.sanity.io/docs/nextjs/validating-sanity-webhooks-nextjs), serta dokumentasi `revalidateTag` dari Next.js yang terpasang. Checklist keamanan produksi tetap terpisah dari kelulusan tes staging ini.

### Pengiriman nyata Sanity → Vercel — 16 Oktober 2026, 18:18–18:19 WIB

`scripts/sanity/webhook/remote-smoke.ts` menguji endpoint staging dengan webhook yang dikirim oleh Sanity sendiri; tidak mengirim POST webhook manual atau membaca secret webhook. Satu UUID album QA terpisah dibuat tanpa menambah referensi Beranda/About dan memakai aset yang sudah ada. Revisi seluruh dokumen/aset diambil sebelum dan sesudah untuk membuktikan konten lama tetap utuh.

| Operasi          | Log Sanity                                                     | Pembacaan pengunjung sesudah delivery |
| ---------------- | -------------------------------------------------------------- | ------------------------------------- |
| Draft sementara  | Tidak ditemukan pesan untuk ID draft                           | 404, draft tidak terlihat             |
| Publish/create   | `msg-3Km4jmGFQdy0KLpLeRooq5ZRyo4`, success, 200, nol kegagalan | 200, judul QA A                       |
| Update           | `msg-3Km4kUQa3sVutdkq6BMY3qOUUEd`, success, 200, nol kegagalan | 200, judul QA B                       |
| Delete published | `msg-3Km4lAmhTClbPrAwT9RdsdAP517`, success, 200, nol kegagalan | 404, album sudah tidak tersedia       |

Delivery sukses teramati sekitar 4,9 detik untuk create, 4,9 detik untuk update, dan 8,2 detik untuk delete; angka mencakup mutation dan polling log, bukan SLA. Pembacaan sebelum mutation mengisi cache terlebih dahulu, sehingga perubahan teramati sebelum fallback 30 detik. Publish QA dilakukan dengan transaksi create published/delete draft; ini bukan pengujian tombol Publish/Unpublish di Studio.

Pembersihan diverifikasi: ID published dan draft QA tidak tersisa; seluruh ID/revisi dokumen dan aset awal identik dengan snapshot sebelum tes. Konten migrasi dan penanda testimoni contoh tidak berubah. Bukti terperinci lokal tanpa kredensial: `.sanity/verification/webhook-remote.json` (diabaikan Git). Webhook dibiarkan aktif sesuai pengaturan pengguna.

Untuk mengulang, set `$env:ESTARA_WEBHOOK_APPLY='1'` di PowerShell lalu jalankan `pnpm exec sanity exec scripts/sanity/webhook/remote-smoke.ts --with-user-token`, kemudian hapus flag env tersebut. Target dikunci ke project/dataset/domain staging ini; skrip berhenti bila webhook nonaktif atau filter/projection tidak sesuai. `finally` membersihkan hanya UUID run tersebut. Bila proses dihentikan paksa, periksa ID di laporan untuk pembersihan spesifik. Pemeriksaan typecheck, ESLint dan format skrip juga dijalankan; tidak ada perubahan kode aplikasi/desain/animasi pada pengujian remote ini.

### Studio dan Presentation pada domain staging — 16 Oktober 2026

Pengguna menyetujui origin `https://estara-staging.vercel.app` dengan **Allow credentials**. Origin tersebut ditambahkan melalui Sanity Manage, lalu Studio terbuka memakai sesi Sanity yang sudah ada. Origin lokal tetap dipertahankan; tidak memakai wildcard dan tidak menambah token/role. Studio belum diregistrasi untuk schema sync; pengujian ini memakai CORS origin eksplisit.

Album sementara `qa-studio-9482a57f-73a5-4184-a304-7b192a1e857f` disiapkan sebagai draft dari konten album contoh, tanpa menambahkan referensi Beranda atau About. Foto/kredit contoh tetap dipertahankan. Pengeditan judul, kedua publish, dan unpublish dilakukan lewat UI Studio HTTPS, bukan mutation API pengganti tombol Studio.

| Langkah                                            | Bukti hasil                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Edit judul A → B lewat form Studio                 | Iframe draft mengikuti judul B; endpoint pengunjung tetap 404 dan tidak ada delivery untuk draft                                                 |
| Tombol Publish pertama                             | Dokumen published B tersedia; pengunjung 200/B; delivery create `msg-3Km9YO1j2jFMHkPiv4gAn3r41wP` sukses 200                                     |
| Edit draft B → C                                   | Preview menunjukkan C; endpoint pengunjung tetap B; belum ada event update published                                                             |
| Tombol Publish kedua                               | Pengunjung membaca C; delivery update `msg-3Km9cwGMxocLke59huRA0TMjhab` sukses 200                                                               |
| Published → Unpublish → Unpublish now              | Published dihapus, draft C masih tersedia; pengunjung 404; delivery delete `msg-3Km9mOSYq5uoBW5VgA5EC7UqCS2` sukses 200                          |
| Klik foto pertama dalam mode tenang                | Studio memilih tab Foto dan membuka dialog field foto pertama yang sesuai                                                                        |
| Mode animasi normal, overlay Edit Studio dimatikan | Transisi kartu → modal memiliki 20 sampel transform berbeda; zoom dapat dibuka/ditutup                                                           |
| Keluar preview, halaman pengunjung terpisah        | Tidak ada toolbar pengelola; transisi kartu → modal memiliki 20 sampel transform berbeda; tidak ada error console pada tab pengunjung yang diuji |

Setiap delivery published tercatat nol kegagalan. Pembersihan lewat CLI hanya menghapus dua ID QA (draft/published). Pemeriksaan akhir memastikan seluruh ID/revisi konten dan aset yang ada sebelum tes identik setelah pembersihan; tidak ada konten migrasi dipublish atau testimoni contoh diubah. Endpoint preview anonymous tetap 401/no-store. Mode pengunjung masih memakai fallback lokal karena singleton published belum tersedia.

Bukti lokal diabaikan Git: `.sanity/verification/studio-stage.json`, `studio-stage-click-edit.png`, `studio-stage-published.png`, `studio-stage-motion.json`, dan `staging-visitor-album.png`. Ukuran Studio yang diuji mencakup layout sempit sekitar 695 px serta desktop 1440×900; tab pengunjung 1280 px. Override viewport dipulihkan. Pengujian mobile 390 px dan reduced motion menyeluruh belum diulang pada deployment ini.

**Temuan pengujian remote dan tindak lanjut:**

- Overlay Edit sempat menangkap klik setelah mode normal di deployment lama. Sudah diperbaiki dan diuji lokal melalui remount Visual Editing saat mode berubah; menunggu deployment pengguna dan verifikasi remote.
- Toolbar sempat menutupi judul album di deployment lama. Sudah diperbaiki dan diuji lokal dengan ruang toolbar yang diukur otomatis khusus album mode tenang; menunggu deployment pengguna dan verifikasi remote.
- Memilih perspektif Published dalam Presentation sempat kembali ke daftar dengan pesan `Missing a main document for /`, sementara Beranda published memang belum ada. Publish/unpublish album tetap dapat diuji melalui Konten; alur Presentation published dengan singleton lengkap belum diuji.
- Log Studio memuat tiga `WebSocket connection error`; edit, sinkronisasi draft, publish, dan webhook tetap berhasil. Penyebab koneksi belum ditentukan. Tidak ditemukan error console pada tab pengunjung yang diperiksa.

Tidak ada perubahan source UI, desain, animasi, atau kredensial dalam tes ini. Temuan di atas harus ditangani sebelum tahap 9 dinyatakan selesai. Tidak ada commit atau push oleh agent.

### Perbaikan overlay dan toolbar preview — verifikasi lokal

Pada 16 Oktober 2026, pergantian mode mereset registry Visual Editing setelah anotasi field berubah. Presentation kembali terhubung; klik foto dengan Edit Studio tetap aktif membuka album dalam mode normal, dan klik judul setelah kembali ke mode tenang memfokuskan field **Judul album**. Transisi kartu ke album menghasilkan 20 transform berbeda dari 20 sampel.

Toolbar album diposisikan 8 px dari atas. `ResizeObserver` mengukur tinggi aktual termasuk baris yang membungkus, pemberitahuan, dan panel SEO; album mode tenang memakai sisa viewport di bawah toolbar. Panel dibatasi 45dvh dan dapat digulir. Observer dibersihkan saat mode/album berubah. Mode pengunjung dan album mode animasi normal tidak mendapat offset ini; timeline GSAP tidak diubah.

Pada iframe desktop sekitar 625 px, batas bawah toolbar 48 px dan judul mulai 106 px; saat SEO dibuka, batas toolbar 287 px dan judul mulai 344 px. Pada iframe ponsel 360 px, toolbar berakhir 83 px dan judul mulai 169 px; panel SEO terbuka berakhir 280 px dan judul mulai 366 px. Bukti lokal: `.sanity/verification/preview-toolbar-fixed-mobile.png`.

Mode pengunjung setelah keluar preview memiliki nol toolbar/anotasi edit dan 20 transform berbeda selama pembukaan album. Typecheck, lint, build, dan 35 tes Sanity lolos. Pengujian ini tidak mengubah atau mempublish dokumen Sanity. Perbaikan masih lokal, belum commit/push/deploy; pengujian reduced motion menyeluruh dan temuan remote lainnya tetap terbuka.

### Pemisahan halaman pengunjung dan preview — verifikasi lokal

Halaman `/` dan metadata-nya selalu mengambil perspektif published, tanpa menggunakan cookie draft sebagai penentu mode. Halaman `/preview` memakai komponen halaman yang sama untuk menjaga desain, tetapi memerlukan sesi Next Draft Mode yang diaktifkan melalui secret Presentation yang valid. Studio initial URL dan semua lokasi dokumen diarahkan ke `/preview`. Endpoint aktivasi menormalkan tujuan lama `/` ke `/preview` dengan mempertahankan pilihan album/review/kampus, perspektif, dan hash; URL asing/tidak valid tetap ditolak. Halaman preview memakai no-store/noindex.

Permintaan data preview harus menyertakan `preview=1` **dan** cookie sesi yang sah. API album tanpa penanda selalu membaca published, walaupun browser memiliki cookie draft. API home/site tetap khusus preview. Penanda query saja tidak memberi akses; permintaan tanpa sesi ditolak 401. Navigasi pengelola tetap berada di `/preview`, sementara **Keluar preview** menonaktifkan sesi dan kembali ke `/`.

Verifikasi 16 Oktober 2026 di lokal: Studio menampilkan draft dan klik judul membuka field **Judul album**; tab `/` pada browser yang sama memiliki nol toolbar dan anotasi edit. Album draft `album-portrait` terbaca lewat API dengan penanda preview dan sesi, tetapi API biasa mengembalikan **Album tidak ditemukan** karena belum published. Akses `/preview` tanpa sesi mengembalikan redirect 307 ke `/`; API preview home/site/album dan secret aktivasi palsu mengembalikan 401. Akses sengaja `/preview` dengan sesi tetap menampilkan mode tenang. Transisi album pengunjung memiliki 20 transform berbeda dari 20 sampel saat sesi preview masih aktif.

Bukti lokal: `.sanity/verification/visitor-with-preview-session.png` dan `isolated-studio-preview.png`. Build, typecheck, lint, 37 tes Sanity, serta security check lolos. Tidak ada perubahan dokumen/aset Sanity, commit, push, atau deployment. Verifikasi domain staging perlu diulang setelah pengguna mendeploy perubahan.

### Persiapan gambar sebelum membuka album — verifikasi lokal

Rekaman pengguna memperlihatkan panel loading di kanan dan foto kosong sebelum gambar masuk ke tumpukan. Album sebelumnya langsung dibuka setelah JSON diterima. Kini dialog album tetap tertutup sampai seluruh elemen gambar yang dipakai animasi selesai `decode()` dan mempunyai dimensi gambar valid. Yang ditunggu adalah elemen `ContentImage` sebenarnya beserta kandidat responsive yang dipilih browser; gambar tidak dimuat ulang melalui URL preloader yang berbeda. Semua foto album dimuat eager karena ikut dalam animasi tumpukan, tetap mengikuti batas maksimal 24 foto.

Galeri tetap terlihat dan posisi galeri tetap berhenti selama persiapan. Penanda `data-album-ready`, pembukaan dialog, dan GSAP baru aktif setelah persiapan selesai. Indikator visual hanya muncul bila menunggu lebih dari 600 ms, sebagai baris ringkas di bawah tengah; status pembaca layar dan Escape tersedia sejak awal. Kegagalan decode atau timeout 15 detik menampilkan pesan coba lagi, tanpa membuka album berisi foto kosong. Pembatalan/unmount membatalkan penantian dan membersihkan timer/listener. Animasi CLOSE dan logo Estara saat kembali ke galeri dipertahankan sesuai arahan pengguna.

Pengujian lokal 16 Oktober 2026: 50 sampel pembukaan pengunjung terdiri dari 26 sampel menunggu dengan galeri terlihat dan 24 sampel animasi; seluruh lima gambar sudah loaded pada semua sampel animasi. Preview animasi ponsel 360 px menghasilkan 47 transform berbeda dengan lima gambar siap pada setiap sampel; tidak ada sampel foto kosong. Pembukaan ulang juga berhasil. Empat tes persiapan gambar mencakup decode tertunda/cache, gambar gagal, abort/timeout, dan album kosong. Total 41 tes, typecheck, lint, dan build lolos. Bukti lokal `.sanity/verification/album-prepared-opening.png` dan `album-image-readiness.json`. Belum commit/push/deploy.

### Pramuat album sebelum klik — 20 Oktober 2026

Tahap ini menggantikan indikator visual setelah 600 ms pada perbaikan sebelumnya. Data dan foto album Beranda sekarang mulai disiapkan saat halaman terpasang, termasuk selama intro. Antrean latar belakang memproses satu album dan maksimal empat gambar per batch; hover, fokus keyboard, atau pointer-down dapat langsung memulai persiapan album yang dituju. Ukuran responsive dan loader gambar sama dengan `ContentImage` album, untuk aset lokal maupun CDN Sanity. Tidak ada perubahan timeline pembukaan, CLOSE, atau logo saat kembali.

Resource dimiliki masing-masing Hero dan terpisah antara pengunjung/preview, tanpa cache global atau penyimpanan draft di localStorage. Klik memakai data/promise yang sudah disiapkan. Masa berlaku data pengunjung 60 detik, preview 3 detik; polling album preview tetap mengambil revisi baru. Ukuran layar yang berubah menyiapkan kandidat gambar yang sesuai. Request gagal dapat diulang, request data dibatasi 15 detik, dan cleanup membatalkan pekerjaan saat halaman dilepas. Gambar yang sudah didecode diserahkan ke cache browser agar semua album tidak ditahan permanen dalam memori JavaScript.

Tidak ada lagi tulisan/panel visual “Memuat album…”. Jika klik mendahului kesiapan data atau gambar, galeri tetap terlihat sampai gambar valid dan animasi dapat dimulai. Status pembaca layar dan pembatalan Escape tetap tersedia; kegagalan nyata tetap menampilkan Coba lagi/Kembali. Pramuat tidak menjamin waktu tunggu nol pada koneksi lambat atau cache browser yang sudah dibuang.

Verifikasi lokal memakai build produksi: pengunjung mobile 390 px menghasilkan 60 sampel (3 persiapan, 57 album siap), dan preview Studio dengan Edit tetap aktif menghasilkan 100 sampel (3 persiapan, 97 album siap). Semua sampel album terbuka memiliki gambar lengkap, tanpa tulisan loading; transform animasi teramati. Preview memakai gambar CDN dataset staging, sedangkan pengunjung memakai fallback lokal karena konten published belum tersedia. Kembali pada mobile dan CLOSE pada preview desktop berhasil mengembalikan galeri. Setelah pembatasan retensi memori dan antrean resize dirapikan, build akhir diuji lagi: mode tenang memiliki 88 dari 100 sampel siap, animasi normal 92 dari 100 sampel siap, tanpa tulisan loading/foto kosong pada keduanya. Bukti lokal: `.sanity/verification/album-preload-oct20.json` dan `album-preload-oct20.png`.

Empat tes resource menambahkan cakupan deduplikasi request, penggunaan ulang, kedaluwarsa/polling, perubahan ukuran/gambar, retry, isolasi draft, dan cleanup/remount. Total 45 tes Sanity, typecheck, lint, format, dan build lolos. Tidak ada perubahan konten Sanity, commit, push, atau deployment.

## Pemeriksaan ulang staging — 20 Oktober 2026

Target pemeriksaan adalah `https://estara-staging.vercel.app`, project Sanity `f8vgb7ax`, dataset `staging`. Pemeriksaan ini belum menutup tahap 9 dan tidak merupakan persetujuan peluncuran produksi.

### Versi dan pemeriksaan lokal

- Working tree bersih sebelum pemeriksaan. HEAD dan branch remote `staging` sama-sama `50b5aab1f34b040589487e9d14d6161d42f859ad` (pramuat album).
- GitHub mencatat deployment Vercel sukses untuk SHA tersebut pada environment Production proyek **estara-staging** dan Preview. Nama environment Production Vercel tidak berarti dataset Sanity production. Workflow **Security checks** run `39363534066` berhasil, termasuk build dan audit runtime.
- Pemetaan domain ke SHA belum dapat dibuktikan melalui dashboard: kredensial CLI Vercel tidak valid dan browser meminta login. HTML domain saat diperiksa memuat deployment marker `dpl_GMp5DDcZMYKP5gWY9ZGvgii4wZEm`; marker ini belum dipetakan ke commit. Jangan menyamakan status deployment GitHub dengan bukti alias domain.
- Bundle album yang dilayani domain memiliki teks aksesibilitas `Menyiapkan album` dan tidak lagi memuat `Memuat album`. Ini membuktikan perubahan indikator tersedia, tetapi bukan pengganti verifikasi SHA.
- Pemeriksaan lokal ulang: **45 tes Sanity, typecheck, lint, dan format:check lolos**. Tidak ada perubahan kode aplikasi; build lokal tidak diulang. Quality checks penuh otomatis hanya terpicu push `main` atau pull request menurut konfigurasi CI saat pemeriksaan.

### Hasil browser dan akses HTTP

| Pemeriksaan                                         | Hasil                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pengunjung desktop 1280 × 720                       | 40 sampel pembukaan album, semuanya mempunyai lima foto termuat; 30 transform berbeda. Tidak ada tulisan loading album yang teramati.                                                                                                             |
| Pengunjung pada panel 667 × 871                     | Empat sampel album siap dari 25 sampel pembukaan, semuanya mempunyai lima foto termuat; sampel sebelumnya masih menunggu. Grid, zoom, kembali dari zoom, dan CLOSE berhasil. CLOSE menghasilkan tujuh style berbeda dalam 20 sampel.              |
| Preview ponsel bawaan Presentation, viewport 375 px | 41 dari 45 sampel sudah memasuki animasi, seluruhnya lima foto termuat dan 41 transform berbeda. Tidak ada tulisan loading album. Lebar area konten setelah scrollbar 360 px tanpa overflow horizontal pada pemeriksaan About.                    |
| Klik edit dan toolbar ponsel                        | Klik judul QA memfokuskan field Judul album. Saat album mode tenang diperiksa, judul mulai pada y=235 dan toolbar berakhir y=148,5, sehingga tidak menutup judul.                                                                                 |
| Navigasi dan konten demo                            | Menu ponsel → ABOUT menutup menu dan menuju bagian About. Review berikutnya berganti ke item 2/3, label contoh tetap tampil. Tautan WhatsApp sesuai konfigurasi; tidak mengirim pesan.                                                            |
| Pemisahan preview                                   | Halaman pengunjung pada browser yang memiliki sesi preview tetap tanpa toolbar pengelola. Anonymous `/preview` redirect 307 ke `/`; API home/site/album dengan `preview=1` tanpa sesi ditolak 401 dan no-store. Secret preview palsu ditolak 401. |
| Endpoint dan header                                 | Studio 200/noindex, route tidak dikenal 404, GET webhook 405, POST webhook tanpa signature 401. CSP respons yang diperiksa tidak memiliki unsafe-eval.                                                                                            |
| Error browser                                       | Tidak ada error yang tertangkap pada dua tab pengunjung dan Studio saat log diperiksa. Ini bukan jaminan tidak ada error di semua perangkat/kondisi.                                                                                              |

Ukuran browser yang diminta melalui alat tidak diterapkan konsisten; angka di tabel berasal dari ukuran DOM aktual. Pengujian ponsel di atas adalah iframe Presentation, **bukan pengujian browser ponsel pengunjung langsung**. Simulasi jaringan lambat dan preferensi sistem reduced motion belum dijalankan pada sesi ini. Mode tenang editor bukan pengganti uji reduced motion sistem.

### Edit, preview, publish, dan unpublish

Uji webhook API diulang dengan skrip `remote-smoke.ts`: draft tersembunyi, create/update/delete masing-masing mendapat delivery 200 tanpa kegagalan; pembacaan pengunjung berubah sesuai operasi. Dokumen sementara dibersihkan dan revisi seluruh dokumen/aset awal identik.

Uji tombol Studio memakai album terpisah `qa-studio-10c7e1be-7099-483e-be84-336ea5c6cdfd`, tanpa referensi Beranda/About dan memakai aset contoh yang sudah tersedia:

1. Judul A diubah melalui form menjadi B; preview menampilkan B, pengunjung 404, tanpa delivery draft.
2. Publish melalui tombol Studio menghasilkan versi publik B (200), delivery create `msg-3KwSAMO7TzQalwmhNPd84OoZc5p` sukses 200.
3. Edit draft menjadi C memperbarui preview; versi publik tetap B.
4. Publish kedua menghasilkan versi publik C (200), delivery update `msg-3KwSG7DWNc960hdvGCq5oi7cju4` sukses 200.
5. Published → Unpublish → Unpublish now menyisakan draft C dan mengembalikan pengunjung ke 404; delivery delete `msg-3KwSVl6BEpBrBACMEBGtrVspQqv` sukses 200 tanpa kegagalan.

Pembersihan kedua ID draft/published QA terverifikasi. Seluruh 18 draft konten dan 10 aset awal tetap memiliki ID/revisi yang sama; tidak ada konten utama published. Halaman pengunjung masih memakai fallback demo. Tidak ada foto baru diunggah atau konten pengguna diterbitkan.

### Temuan dan pekerjaan tersisa

- Karena singleton Beranda belum published, perpindahan Presentation ke perspektif Published masih memunculkan `Missing a main document for /preview`. Album QA dapat dipilih kembali dan unpublish berhasil. Alur lengkap Published dengan singleton dan referensi siap belum teruji.
- Konfirmasi alias Vercel → SHA memerlukan akses dashboard yang aktif. Uji pengunjung ponsel langsung, koneksi lambat, reduced motion, dan pembaruan seluruh dependency About/testimoni/kampus/kontak/SEO masih terbuka.
- Konten resmi, keputusan publish singleton, konfigurasi produksi, hak akses pengelola, pencabutan akses, backup/restore, dan panduan serah terima tetap mengikuti rencana tahap 9–10.

Bukti lokal yang diabaikan Git: `.sanity/verification/studio-oct20.json`, `webhook-remote.json`, `staging-oct20-browser.json`, `staging-oct20-published.png`, `staging-oct20-mobile.png`, dan `staging-oct20-album.png`. Agent tidak commit, push, atau deploy. Perubahan tracked pada pemeriksaan ini hanya laporan ini.

## Perbaikan dependency — 16 Oktober 2026

Tiga temuan awal sudah ditangani: UUID diperbarui ke 11.1.1, parser YAML bermigrasi ke 4.3.2, dan seluruh jalur braces dihapus dengan migrasi pencarian file/watcher. Patch paket tersimpan di folder `patches/` dan otomatis diterapkan pnpm; bukan perubahan manual node_modules yang hilang saat install ulang.

Lihat [rincian perbaikan dependency](sanity-dependencies.md) untuk versi, alasan patch, pengujian kompatibilitas, dan cara merawatnya. Audit production dan penuh harus nol temuan. Pengecualian braces khusus staging yang lama sudah dicabut; tidak ada advisory yang disembunyikan atau dipindahkan ke devDependencies untuk meluluskan audit.

Instalasi masih melaporkan peer warning TypeScript dari `@sanity/workflow-blueprint`, fitur CLI yang tidak dipakai fondasi ini. Ini terpisah dari advisory keamanan; typecheck aplikasi tetap diperiksa.

Checklist keamanan menyeluruh, preview, backup/restore, pencabutan akses, dan role tetap ada pada rencana lengkap dan belum diberi tanda selesai oleh pengujian fondasi.
