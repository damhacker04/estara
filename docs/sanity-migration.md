# Migrasi konten awal ke staging

Dilaksanakan 16 Oktober 2026 pada branch `feat/sanity`, project Estara Photography `f8vgb7ax`, dataset `staging`. Semua dokumen disimpan sebagai **draft**. Dataset `production` dan konten frontend lokal tidak diubah. Tidak melakukan commit atau push.

## Hasil dan pemetaan

| Konten             | Jumlah | Sumber                                                           |
| ------------------ | ------ | ---------------------------------------------------------------- |
| Pengaturan Website | 1      | `src/config/site.ts`, footer About, metadata layout website      |
| Beranda            | 1      | Urutan 7 kartu pada `hero.content.ts`                            |
| Tentang Estara     | 1      | `About.tsx`, `AboutCampuses.tsx`, pilihan testimoni/kampus       |
| Album              | 7      | Satu dokumen per kartu hero, 5 foto unik per album               |
| Testimoni          | 3      | `about.content.ts`, seluruhnya `isSample: true`                  |
| Kampus             | 5      | `campuses.content.ts` beserta logo pengguna                      |
| Aset gambar        | 10     | 5 JPG ilustrasi dan 5 WebP logo, dipakai ulang melalui referensi |

Singleton memakai ID `drafts.siteSettings`, `drafts.homePage`, dan `drafts.aboutPage`. Koleksi memakai ID stabil dengan awalan `drafts.album-`, `drafts.testimonial-`, dan `drafts.campus-`. `_key` item juga stabil. Awalnya staging hanya berisi draft About dengan nilai default; migrasi melengkapi field yang belum ada tanpa mengganti nilai yang sudah tersimpan.

Teks editorial disalin tanpa ditulis ulang. Tombol menyimpan label tanpa ikon panah; ikon tetap menjadi tanggung jawab frontend. Foto mempertahankan alt, kredit, URL sumber, dan keterangan “Foto ilustrasi, bukan karya Estara”. Foto testimoni tidak diklaim sebagai identitas pemberi ulasan. Tidak ada hubungan album/testimoni dengan kampus yang dikarang.

Pengulangan foto pada layout demo tidak disalin sebagai duplikat. Setiap album berisi foto sampul lebih dulu, disusul empat file unik lain sesuai urutan lokal. Tujuh album tetap dipertahankan karena masing-masing merupakan kartu/judul yang berbeda. Kategori lama `PORTRAITS` dipetakan ke pilihan schema `Personal`. Posisi sampul lama menjadi titik hotspot awal; kecocokan crop responsif perlu ditinjau saat integrasi frontend. Data contoh Prague, kamera, lensa, aperture, dan tanggal sesi tidak diisi.

Logo dan favicon brand tetap berada di kode sesuai rencana. Keterangan logo kampus tetap menegaskan bahwa penyebutan almamater bukan kerja sama resmi. Rincian asal aset ada di [asset credits](asset-credits.md).

## Menjalankan pemeriksaan atau migrasi ulang

Jalankan dari Git root `estara`. CLI harus memakai akun yang memiliki akses project Estara; login browser Studio dan login CLI merupakan sesi terpisah. Skrip memakai sesi CLI resmi, tanpa menulis token ke repository atau environment browser.

```powershell
# Tidak menghubungi Sanity: baca aset lokal dan validasi payload.
pnpm exec tsx scripts/sanity/migration/run.ts --offline

# Read-only: bandingkan payload dengan staging, tanpa upload atau perubahan dokumen.
pnpm exec sanity exec scripts/sanity/migration/run.ts --with-user-token

# Upload dan tulis draft bila memang diperlukan. Kutip '--' di PowerShell.
pnpm exec sanity exec scripts/sanity/migration/run.ts --with-user-token '--' --apply

# Read-only: verifikasi data remote, schema, referensi, dan akses anonim ke draft.
pnpm exec sanity exec scripts/sanity/migration/verify.ts --with-user-token
```

`content.ts` memetakan sumber lokal, `plan.ts` menghitung perubahan, `validate.ts` memvalidasi payload lengkap, `run.ts` menangani I/O, dan `verify.ts` memeriksa hasil remote. Skrip migrasi adalah snapshot tahap awal, bukan sinkronisasi dua arah. Jangan menjalankannya sebagai tugas berkala.

Perlindungan migrasi:

- Target selain `f8vgb7ax / staging` ditolak; ID tulis wajib draft.
- Ukuran/format file diperiksa sebelum upload, dan aset diidentifikasi dari hash serta dimensinya agar tidak diunggah ulang.
- Konflik teks/nilai atau dokumen yang sudah published menghentikan migrasi. Field tambahan milik editor dipertahankan. Tidak ada `createOrReplace`, penghapusan, atau publish otomatis.
- Pengisian draft memakai patch field yang hilang dengan pemeriksaan revision. Dokumen baru memakai `create` dalam satu transaksi sehingga tabrakan ID menghentikan transaksi.
- Backup lokal ditulis sebelum upload pertama. Bila upload terputus, aset yang sudah berhasil bisa digunakan ulang saat rerun; dokumen ditulis bersama setelah validasi selesai.
- Seluruh pesan validator menghalangi migrasi, kecuali dua peringatan panjang SEO yang sudah ditinjau. Ini juga mengantisipasi SDK headless yang dapat melaporkan kegagalan validator object sebagai warning.

## Status draft dan validasi

Referensi selalu menunjuk ID published tanpa awalan `drafts.`. Karena target belum published, referensi draft memakai `_weak: true` dan `_strengthenOnPublish` sesuai [mekanisme referensi Sanity](https://www.sanity.io/docs/studio/reference-type). Schema tetap mendefinisikan strong reference. Pemeriksaan tambahan memastikan seluruh target draft dan aset benar-benar ada.

Ada **15 pesan “Referenced document must be published”** pada Beranda dan About. Ini merupakan penghalang publish yang diharapkan saat 7 album, 3 testimoni, dan 5 kampus masih draft. Saat tahap publish disetujui, publikasikan koleksi yang dirujuk terlebih dahulu, lalu Beranda dan About melalui Studio. Jangan membuat referensi langsung ke ID draft atau melemahkan schema untuk menghilangkan pesan ini.

Dua peringatan editorial tetap ada: judul SEO 36 karakter dan deskripsi 83 karakter, lebih pendek dari target editorial. Teks asli dipertahankan. Tidak ada error isi atau aset lain dalam pemeriksaan remote khusus migrasi. Perintah standar `sanity documents validate` tetap dapat berstatus gagal selama referensi tersebut belum published; hasil itu bukan nol error publish.

Pengujian remote menemukan ketidakcocokan `getDocument()` dengan pembungkus concurrency client v8 pada validator. Validasi ukuran/format kini memakai query metadata `fetch()` yang didukung pembungkus tersebut. Batas 5 MB dan perilaku menolak kegagalan lookup tetap berlaku. Tidak ada dependency baru atau pelonggaran aturan untuk meluluskan migrasi.

## Backup dan hasil verifikasi

Backup sebelum perubahan, dokumen hasil, dan laporan transaksi berada di `.sanity/migration/2026-10-16T08-28-36-828Z/`, diabaikan Git. `before.ndjson` menyimpan satu draft About awal; `after.ndjson` menyimpan 18 draft; `report.json` berisi ID dokumen/aset serta ID transaksi, tanpa token. File gambar sumber tetap tersedia di `public/images`. Backup ini lokal dan belum menggantikan prosedur backup/restore produksi yang direncanakan.

Untuk pemulihan, bandingkan backup dengan revision terbaru terlebih dahulu; pulihkan hanya field/dokumen terkait setelah meninjau perubahan editor. Tidak ada rollback otomatis yang menghapus data atau aset. Pengujian restore belum dilakukan.

Hasil pemeriksaan:

- 18 draft, 10 aset, 3 testimoni contoh; nol dokumen migrasi published.
- Dry-run setelah migrasi: 0 create, 0 patch, 0 upload, 18 dokumen sama.
- Query anonim terhadap seluruh ID draft mengembalikan nol dokumen. Aset CDN tetap bersifat publik sesuai karakteristik Sanity.
- Studio menampilkan ketiga testimoni sebagai “Contoh ulasan”; form Nadia menampilkan teks, foto, kredit, dan checkbox contoh aktif.
- 15 tes Sanity lolos, termasuk integritas referensi, rerun tanpa perubahan, penolakan overwrite, target production, batas gambar, dan kesesuaian paragraf dengan sumber.
- Typecheck, lint, format check, build, serta security check lolos. Audit dependency production dan penuh nol temuan yang dilaporkan.

Tahap selanjutnya adalah integrasi Album → Beranda → modal beserta preview draft. Website saat ini masih memakai konten lokal; Presentation Tool dan klik untuk mengedit belum tersedia.
