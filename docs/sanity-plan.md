# Rencana Sanity CMS Estara

Tanggal: 16 Oktober 2026.

Status: tahap 1–7 telah diimplementasikan pada branch `feat/sanity`, project `f8vgb7ax`, dataset `staging`. Fondasi mencakup enam schema, object bersama, singleton, menu, dan validasi. Migrasi menghasilkan 18 draft dengan 10 aset; ketiga testimoni tetap contoh. Beranda, album, About, kontak, footer, dan SEO membaca Sanity. Presentation menyediakan klik untuk mengedit, navigasi bagian, preview dokumen pilihan/terisolasi, serta mode tenang khusus pengelola dengan opsi animasi normal. Lihat [setup dan verifikasi](sanity-setup.md) serta [laporan migrasi](sanity-migration.md). Tahap 8 sudah dideploy ke Vercel staging dan webhook aktif. Pengiriman nyata Sanity → Vercel untuk create/update/delete album QA lulus dengan respons 200; draft tetap tersembunyi dan dokumen QA sudah dibersihkan. Pengujian menyeluruh/keamanan produksi tahap 9–10 belum selesai. Kelulusan audit dependency tidak menyelesaikan checklist keamanan produksi lainnya.

Sanity akan memungkinkan pengelola mengubah teks, foto, album, testimoni, kampus, dan kontak tanpa mengedit kode. Editor akan melihat preview website berdampingan dengan form agar mengetahui bagian yang sedang diubah. Struktur awal terdiri dari enam jenis dokumen: tiga singleton dan tiga koleksi.

## Lingkup dan prinsip konten

- Pertahankan desain one-page, navigasi, aksesibilitas, dan animasi yang sudah disepakati. Warna, font, layout, kecepatan animasi, efek lensa, serta perilaku scroll tetap dikelola di kode.
- Satu paragraf menjadi satu field `text`, meskipun di browser terpecah menjadi banyak baris. Pemenggalan responsif dan animasi tetap menjadi tanggung jawab frontend.
- Gunakan baris terpisah hanya jika disengaja dalam desain, seperti judul banner dan judul penutup.
- Gunakan object untuk konten yang hanya menjadi bagian halaman; gunakan dokumen terpisah untuk album, testimoni, dan kampus yang memiliki siklus pengelolaan sendiri.
- Array menjadi sumber urutan tampilan. Item object memakai `_key` stabil; tidak perlu field `order` tambahan. Dokumen memakai `_id`, bukan nama, judul, atau URL foto sebagai identitas.
- Foto yang sama dapat dipakai ulang melalui aset Sanity tanpa upload ulang. Pengulangan visual untuk animasi tidak disimpan sebagai duplikat konten.
- Konten contoh tetap ditandai sebagai contoh; metadata kamera contoh tidak diperlakukan sebagai fakta sesi Estara.
- Booking, pembayaran, jadwal fotografer, akun pelanggan, dan portal pengiriman foto tidak termasuk rencana CMS ini.
- Fondasi, migrasi staging, dan integrasi awal Album → Beranda → modal beserta preview draft telah diizinkan. Deployment belum dilakukan. Commit dan push tetap dilakukan pengguna.

## Menu Studio dan hubungan dokumen

| Menu editor        | Schema         | Bentuk    | Fungsi                                                 |
| ------------------ | -------------- | --------- | ------------------------------------------------------ |
| Pengaturan Website | `siteSettings` | Singleton | Kontak, footer, dan SEO                                |
| Beranda            | `homePage`     | Singleton | Pilihan album dan urutan galeri utama                  |
| Tentang Estara     | `aboutPage`    | Singleton | Teks dan gambar seluruh bagian editorial About         |
| Album              | `album`        | Koleksi   | Album dengan sampul, informasi, dan foto masing-masing |
| Testimoni          | `testimonial`  | Koleksi   | Nama reviewer, ulasan, dan foto                        |
| Kampus             | `campus`       | Koleksi   | Nama, singkatan, dan logo kampus                       |

Singleton adalah satu dokumen dengan ID tetap. Studio harus mengarahkan editor ke dokumen yang sama dan menutup tindakan membuat duplikat atau menghapus singleton tanpa sengaja. Koleksi mendukung tambah, baca, ubah, dan hapus entri.

Hubungan konten:

- `homePage.featuredAlbums` memilih dokumen `album` beserta urutannya.
- `album.campus` mengacu ke dokumen `campus`.
- `aboutPage.testimonials.items` memilih dokumen `testimonial` beserta urutannya.
- `aboutPage.campuses.items` memilih dokumen `campus` beserta urutannya.
- `testimonial.campus` dan `testimonial.album` memberi hubungan konteks opsional.
- CTA mengambil tujuan Instagram atau WhatsApp dari `siteSettings` agar kontak cukup diperbarui sekali.

Gunakan strong reference untuk hubungan konten. Sebelum menghapus atau membatalkan publikasi dokumen yang masih dirujuk, editor perlu melepaskan atau mengganti referensinya. Frontend tetap menyaring referensi kosong dan konten tidak aktif.

## Object bersama

### Gambar

Gunakan tipe image Sanity yang diperluas untuk seluruh field foto. Tidak diperlukan dokumen `photo` tersendiri pada tahap pertama.

| Atribut     | Tipe dan pengisian                         | Tujuan dan validasi                                                                      |
| ----------- | ------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `asset`     | Reference aset melalui upload/pilih gambar | Wajib bila field gambar diwajibkan                                                       |
| `alt`       | String                                     | Deskripsi aksesibel; maksimal 160 karakter; wajib untuk gambar informatif                |
| `crop`      | Data dari alat crop Sanity                 | Mengatur potongan gambar tanpa mengubah file sumber                                      |
| `hotspot`   | Data dari alat hotspot Sanity              | Menjaga area penting seperti wajah pada crop responsif                                   |
| `caption`   | Text opsional                              | Keterangan foto; maksimal 200 karakter; tidak otomatis menambahkan elemen baru di desain |
| `credit`    | String opsional                            | Nama sumber/pembuat foto; maksimal 100 karakter                                          |
| `sourceUrl` | URL opsional                               | Tautan sumber aset ilustrasi; HTTP/HTTPS valid                                           |

Dimensi, rasio, dan placeholder gambar dibaca dari metadata aset, bukan diisi manual. Gambar dekoratif dan salinan loop menggunakan alt kosong pada hasil render. Logo bisa menggunakan nama lengkap kampus sebagai alt jika alt khusus tidak diisi. Crop/hotspot terutama untuk foto; logo ditampilkan utuh dengan `contain`.

Kredit aset ilustrasi tetap disimpan dalam dokumentasi sesuai panduan proyek, meskipun field kredit tidak ditampilkan di frontend. Menghapus foto dari sebuah array tidak otomatis menghapus aset yang mungkin masih dipakai di tempat lain.

### Item teks

Array kata, baris judul, dan daftar momen menggunakan object dengan `text` bertipe string dan `_key` yang dikelola Sanity. Batas karakter mengikuti field pemakainya. Bentuk ini memungkinkan urutan dan pemetaan preview yang stabil.

### Tombol ajakan

| Atribut       | Tipe   | Tujuan dan validasi                                           |
| ------------- | ------ | ------------------------------------------------------------- |
| `label`       | String | Tulisan tombol; wajib, maksimal 40 karakter                   |
| `destination` | Enum   | Wajib: `instagram`, `whatsapp`, atau `custom`                 |
| `customUrl`   | URL    | Ditampilkan dan wajib hanya saat tujuan `custom`; HTTPS valid |

Tujuan Instagram dan WhatsApp memakai pengaturan pusat. URL WhatsApp dibentuk dari nomor dan pesan dengan encoding yang benar.

## Dokumen Album

Schema: `album`. Mencakup komentar 1–4.

Setiap kartu hero membuka isi album sendiri. Sumber foto contoh yang sekarang digabung dan diulang di komponen album akan diganti dengan data album yang dipilih.

| Atribut         | Tipe                  | Tujuan                                  | Ketentuan                                                                                  |
| --------------- | --------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------ |
| `title`         | String                | Judul kartu dan album                   | Wajib; maksimal 70 karakter                                                                |
| `slug`          | Slug                  | Identitas tautan/pemilihan album        | Wajib, unik; dibuat dari judul dan stabil setelah dipakai                                  |
| `description`   | Text                  | Paragraf pengantar album                | Wajib; maksimal 350 karakter                                                               |
| `coverImage`    | Image bersama         | Sampul galeri hero                      | Wajib; alt dan hotspot sesuai foto                                                         |
| `category`      | Enum string           | Pengelompokan internal album            | Opsional; pilihan awal Personal, Friendship, Family, Together, Celebration, Little Moments |
| `campus`        | Reference ke `campus` | Kampus terkait sesi                     | Opsional; satu kampus per album untuk tahap awal                                           |
| `shootDate`     | Date                  | Tanggal sesi dan kemungkinan pengurutan | Opsional                                                                                   |
| `info.location` | String                | Lokasi sesi                             | Opsional; maksimal 100 karakter                                                            |
| `info.camera`   | String                | Kamera sesi                             | Opsional; maksimal 80 karakter                                                             |
| `info.lens`     | String                | Lensa sesi                              | Opsional; maksimal 80 karakter                                                             |
| `info.aperture` | String                | Bukaan lensa, misalnya `f/1.8`          | Opsional; maksimal 20 karakter                                                             |
| `photos`        | Array image bersama   | Foto dan urutan album                   | Wajib; 1–24 foto; ideal 12–20                                                              |
| `isActive`      | Boolean               | Menyembunyikan album tanpa menghapus    | Default `true`                                                                             |

Aturan tampilan:

- Nomor `[001]`, `[002]`, dan seterusnya dihitung dari urutan foto, bukan diisi editor.
- Sampul dapat memakai aset dari salah satu foto album. Tidak perlu menambah salinan foto hanya agar sampul ikut tampil di album.
- Field informasi yang kosong disembunyikan. Seluruh blok INFO disembunyikan bila tidak ada informasi.
- Data kamera/lensa/aperture diisi hanya bila benar-benar mewakili sesi tersebut.
- Penggunaan slug tidak mengharuskan penambahan halaman album publik pada tahap pertama; modal tetap dapat dipertahankan.

## Dokumen Beranda

Schema: `homePage`. Singleton.

| Atribut          | Tipe                       | Tujuan                             | Ketentuan                                         |
| ---------------- | -------------------------- | ---------------------------------- | ------------------------------------------------- |
| `featuredAlbums` | Array reference ke `album` | Memilih dan mengurutkan kartu hero | Minimal 1, maksimal 12, tanpa duplikat; ideal 5–8 |

Kartu mengambil `title` dan `coverImage` dari album. Opening mengikuti maksimal lima sampul pertama; bila kurang dari lima, frontend memakai jumlah yang tersedia tanpa error. Daftar pilihan adalah sumber urutan tunggal. Semua album yang tersimpan tidak otomatis masuk hero.

Field `introImages` terpisah baru diperlukan bila kemudian ada kebutuhan kurasi opening yang berbeda. Untuk rencana awal, field tersebut belum ditambahkan.

## Dokumen Tentang Estara

Schema: `aboutPage`. Singleton. Kelompok editor: Pembuka, Cerita, Momen, Testimoni, Penutup, dan Kampus.

| Atribut                    | Tipe                             | Tujuan dan komentar terkait                  | Ketentuan                                    |
| -------------------------- | -------------------------------- | -------------------------------------------- | -------------------------------------------- |
| `intro.prefix`             | String                           | “Crafted With”; 54                           | Wajib; maksimal 30 karakter                  |
| `intro.rotatingWords`      | Array item teks                  | Kata “Love”, “Feeling”, “Authenticity”; 55   | Wajib; 1–4 item, maksimal 16 karakter/item   |
| `ribbon.images`            | Array image bersama              | Deretan foto upload pilihan; 11              | Ideal 5–6; maksimal 8 foto unik              |
| `manifesto.title`          | String                           | “A chapter worth remembering.”; 5            | Maksimal 80 karakter                         |
| `manifesto.body`           | Text                             | Paragraf perkenalan utuh; 6–10               | Maksimal 650 karakter                        |
| `storyBanner.image`        | Image bersama                    | Background tulisan besar; 12                 | Satu gambar                                  |
| `storyBanner.lines`        | Array item teks                  | “A / Journey / Woven / in / Memories”; 49–53 | 3–5 baris; maksimal 16 karakter/baris        |
| `storySections`            | Array object cerita              | Judul, paragraf, dan foto cerita; 13–28      | 0–4 cerita; ideal 2                          |
| `moments.backgroundFirst`  | Image bersama                    | Background sebelum transisi; konteks 29      | Satu gambar                                  |
| `moments.backgroundSecond` | Image bersama                    | Background setelah transisi; 29              | Satu gambar                                  |
| `moments.body`             | Text                             | Paragraf “Estara mengabadikan…”; 30–34       | Maksimal 600 karakter                        |
| `moments.title`            | String                           | “Momen yang berarti”; 35                     | Maksimal 60 karakter                         |
| `moments.items`            | Array item teks                  | Daftar momen; 36–40                          | 1–6 item; ideal 5; maksimal 50 karakter/item |
| `testimonials.items`       | Array reference ke `testimonial` | Review pilihan dan urutannya; 41             | 0–6 review; ideal 3–5; tanpa duplikat        |
| `closing.titleLines`       | Array item teks                  | “Untuk hari ini. / Untuk nanti.”; 42–43      | 1–2 baris; maksimal 40 karakter/baris        |
| `closing.body`             | Text                             | Paragraf penutup utuh; 44–46                 | Maksimal 500 karakter                        |
| `closing.cta`              | Object CTA                       | Tombol “Ceritakan harimu”                    | Opsional; satu tombol                        |
| `campuses.title`           | String                           | Judul deretan kampus                         | Maksimal 80 karakter                         |
| `campuses.subtitle`        | Text                             | Kalimat pendamping kampus                    | Maksimal 160 karakter                        |
| `campuses.items`           | Array reference ke `campus`      | Logo pilihan dan urutannya; 47               | 0–12 kampus; ideal 5–8; tanpa duplikat       |

Field kontrol visibilitas:

| Atribut                | Ketentuan                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `ribbon.enabled`       | Boolean, default `true`; saat aktif wajib minimal satu gambar                         |
| `manifesto.enabled`    | Boolean, default `true`; saat aktif judul dan paragraf wajib                          |
| `storyBanner.enabled`  | Boolean, default `true`; saat aktif gambar dan baris judul wajib                      |
| `moments.enabled`      | Boolean, default `true`; saat aktif dua background, paragraf, judul, dan daftar wajib |
| `testimonials.enabled` | Boolean, default `true`; daftar kosong menyembunyikan section                         |
| `closing.enabled`      | Boolean, default `true`; saat aktif judul dan paragraf wajib                          |
| `campuses.enabled`     | Boolean, default `true`; saat memiliki item dan aktif, judul/subjudul wajib           |

Pembuka tetap memiliki isi wajib. Cerita dapat dihilangkan dengan mengosongkan array. Pengaturan `enabled` mempertahankan isi blok ketika editor menyembunyikannya; validasi kelengkapan blok berlaku saat aktif.

Setiap item `storySections` memiliki:

| Atribut | Tipe          | Tujuan dan ketentuan                          |
| ------- | ------------- | --------------------------------------------- |
| `title` | String        | Judul cerita; wajib, maksimal 70 karakter     |
| `body`  | Text          | Paragraf cerita; wajib, maksimal 650 karakter |
| `image` | Image bersama | Foto pendamping; wajib                        |

Catatan desain:

- Ribbon memiliki pilihan foto sendiri, tidak lagi otomatis mengambil lima foto pertama hero.
- Pengulangan ribbon dibuat frontend dari foto unik. Untuk satu foto, gunakan tampilan statis yang sesuai.
- Satu kata pembuka ditampilkan statis; dua atau lebih mengaktifkan pergantian kata.
- Background bagian Momen menggunakan dua field karena transisi saat ini memang memakai dua foto.
- Pemisahan baris banner adalah komposisi editorial. Panjang maksimum tetap perlu diuji dengan font dan viewport kecil.
- Field teks menggunakan plain text pada tahap awal. Rich text/Portable Text belum diperlukan untuk paragraf yang tidak memiliki format khusus.

## Dokumen Testimoni

Schema: `testimonial`. Mencakup komentar 41.

| Atribut        | Tipe                  | Tujuan                                | Ketentuan                                       |
| -------------- | --------------------- | ------------------------------------- | ----------------------------------------------- |
| `reviewerName` | String                | Nama reviewer                         | Wajib; maksimal 60 karakter                     |
| `quote`        | Text                  | Isi ulasan                            | Wajib; ideal 150–300, maksimal 450 karakter     |
| `photo`        | Image bersama         | Foto pendamping ulasan                | Wajib untuk desain sekarang                     |
| `campus`       | Reference ke `campus` | Konteks kampus reviewer               | Opsional                                        |
| `album`        | Reference ke `album`  | Hubungan dengan sesi foto             | Opsional                                        |
| `isSample`     | Boolean               | Menandai ulasan contoh                | Default `true`; data dummy migrasi tetap `true` |
| `isActive`     | Boolean               | Menyembunyikan ulasan tanpa menghapus | Default `true`                                  |

Label contoh mengikuti status review yang ditampilkan. Mengubah `isSample` menjadi `false` dilakukan setelah ulasan asli tersedia. Semua ulasan tersimpan tidak otomatis masuk carousel; editor memilihnya di Tentang Estara.

## Dokumen Kampus

Schema: `campus`. Mencakup komentar 47.

| Atribut     | Tipe          | Tujuan                          | Ketentuan                                |
| ----------- | ------------- | ------------------------------- | ---------------------------------------- |
| `name`      | String        | Nama lengkap kampus             | Wajib; maksimal 120 karakter             |
| `shortName` | String        | Singkatan seperti PTIQ atau UBL | Wajib; maksimal 30 karakter              |
| `slug`      | Slug          | Identitas kampus yang stabil    | Wajib dan unik                           |
| `logo`      | Image bersama | Logo untuk deretan kampus       | Wajib sebelum dipilih untuk deretan logo |
| `city`      | String        | Kota untuk pengelompokan        | Opsional; maksimal 80 karakter           |
| `isActive`  | Boolean       | Visibilitas kampus di website   | Default `true`                           |

Jumlah kampus di CMS boleh bertambah; batas 12 berlaku untuk pilihan yang ditampilkan sekaligus. Logo menggunakan ruang kosong yang rapi dan `contain`. Penyesuaian ukuran yang saat ini berdasarkan nama kampus tertentu perlu diganti dengan aturan konsisten untuk logo baru. Penyebutan kampus tidak menyiratkan kerja sama resmi institusi.

## Dokumen Pengaturan Website

Schema: `siteSettings`. Singleton. Mencakup komentar 48 dan pengaturan kontak bersama.

| Atribut             | Tipe          | Tujuan                          | Ketentuan                                                    |
| ------------------- | ------------- | ------------------------------- | ------------------------------------------------------------ |
| `siteName`          | String        | Nama website dan copyright      | Wajib; maksimal 40 karakter                                  |
| `whatsappNumber`    | String        | Tujuan tombol WhatsApp          | Wajib; format internasional angka saja, tanpa spasi atau `+` |
| `whatsappMessage`   | Text          | Pesan awal WhatsApp             | Wajib; maksimal 300 karakter                                 |
| `instagramUrl`      | URL           | Tujuan tautan Instagram         | Wajib; HTTPS valid                                           |
| `instagramHandle`   | String        | Nama akun yang ditampilkan      | Wajib; maksimal 50 karakter                                  |
| `footer.invitation` | Text          | Ajakan “Momenmu layak…”         | Wajib; maksimal 160 karakter                                 |
| `footer.cta`        | Object CTA    | Tombol footer                   | Wajib; satu tombol                                           |
| `seo.title`         | String        | Judul metadata halaman          | Wajib; target editorial 50–60 karakter, batas awal 70        |
| `seo.description`   | Text          | Deskripsi metadata halaman      | Wajib; target editorial 140–160 karakter, batas awal 200     |
| `seo.shareImage`    | Image bersama | Pratinjau saat tautan dibagikan | Opsional; rekomendasi 1200 × 630 px                          |

Target panjang SEO tidak menjamin panjang yang ditampilkan mesin pencari. Jika gambar berbagi belum diisi, gunakan aset default yang disiapkan implementasi. Tahun copyright dihitung otomatis. Wordmark dan favicon tetap aset kode pada tahap awal. Aturan indexing staging tetap dikendalikan lingkungan deployment.

## Batas konten dan optimasi gambar

Angka berikut adalah batas editorial usulan, bukan kapasitas teknis Sanity atau jaminan performa. Batas total koleksi CMS mengikuti kebutuhan dan paket yang nanti dipilih; frontend tidak mengambil semua koleksi sekaligus.

| Konten                    | Ideal awal | Batas awal                   |
| ------------------------- | ---------- | ---------------------------- |
| Album pilihan hero        | 5–8        | 12                           |
| Sampul opening            | 5          | Maksimal 5 dari pilihan hero |
| Foto per album            | 12–20      | 24                           |
| Foto ribbon unik          | 5–6        | 8                            |
| Kata berganti             | 3          | 4                            |
| Baris banner              | 5          | 5                            |
| Cerita dengan foto        | 2          | 4                            |
| Background transisi momen | 2          | 2                            |
| Daftar momen              | 5          | 6                            |
| Review tampil             | 3–5        | 6                            |
| Logo kampus tampil        | 5–8        | 12                           |

| Penggunaan gambar         | Rekomendasi awal                                                        |
| ------------------------- | ----------------------------------------------------------------------- |
| Upload foto               | JPG sRGB; sisi terpanjang 2500–3000 px; target sekitar 0,5–2 MB         |
| Ukuran upload foto        | Peringatan di atas 3 MB; usulan batas editorial 5 MB                    |
| Hero dan ribbon           | Varian sekitar 480–960 px sesuai ukuran tampil dan kepadatan layar      |
| Foto album                | Varian sekitar 960–1600 px                                              |
| Zoom dan background besar | Varian sekitar 1600–2400 px, dimuat ketika diperlukan                   |
| Logo                      | PNG/WebP transparan; target di bawah 200 KB dengan ruang kosong seragam |

Aturan pengambilan dan render:

- Ambil konten singleton dan proyeksi ringkas album pilihan untuk halaman awal. Detail `photos` album diambil ketika album dibuka atau diprefetch secara terbatas.
- Gunakan ukuran responsif, `auto=format`, kualitas yang ditinjau secara visual, dan lazy loading di luar tampilan awal. Hindari pengunduhan master untuk thumbnail.
- Batasi variasi ukuran agar URL transformasi dapat digunakan ulang. Crop/hotspot harus dipakai konsisten dalam URL gambar.
- Optimalkan URL untuk preload opening dan tekstur WebGL juga; keduanya memuat gambar secara langsung dan tidak otomatis mengikuti optimasi komponen Image.
- Render foto zoom hanya ketika diperlukan. Batasi jumlah elemen yang dianimasikan bersama saat album dibuka atau berganti grid.
- Nilai performa melalui ukuran transfer, waktu loading, kelancaran animasi, dan penggunaan memori pada mobile; jumlah data saja tidak cukup.
- Batas ukuran upload membutuhkan validasi yang memeriksa metadata aset. Validasi Studio tidak menggantikan pengecekan data pada jalur impor atau API.

## Preview visual untuk pengelola

Preview visual termasuk kebutuhan rencana, bukan fitur tambahan setelah CMS selesai. Gunakan Presentation Tool dan Visual Editing untuk menampilkan form editor di samping website serta menghubungkan elemen preview dengan field sumbernya.

### Pengalaman editor

1. Pengelola membuka menu Preview Website di Studio.
2. Pengelola melihat tampilan Estara di samping form, dengan pilihan ukuran desktop dan mobile.
3. Pengelola mengklik teks atau gambar yang sudah dipetakan, misalnya “A chapter worth remembering.”
4. Studio membuka field yang tepat, misalnya Tentang Estara → Perkenalan → Judul.
5. Perubahan draft terlihat di preview tanpa perlu dipublikasikan terlebih dahulu.
6. Pengelola memeriksa hasil lalu memilih Publish. Website publik menggunakan konten published dan diperbarui melalui strategi cache yang dikonfigurasi.

### Fitur yang perlu disiapkan

| Fitur                   | Tujuan dan perilaku yang direncanakan                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| Preview berdampingan    | Membuat hubungan antara form dan tampilan jelas                                                     |
| Klik untuk mengedit     | Mengarahkan klik preview ke dokumen dan field yang tepat, termasuk item array                       |
| Pembaruan draft         | Memperlihatkan perubahan teks, gambar, dan urutan selama mengedit                                   |
| Bahasa editor Indonesia | Label seperti Judul Perkenalan; nama schema teknis tidak menjadi label utama                        |
| Deskripsi setiap field  | Menjelaskan posisi tampil, kegunaan, dan batas karakter/item                                        |
| Thumbnail dokumen       | Memudahkan mengenali album, testimoni, dan kampus dari daftar                                       |
| Lokasi pemakaian        | Dokumen menampilkan tautan menuju bagian halaman yang menggunakannya                                |
| Navigasi bagian         | Shortcut ke Pembuka, Cerita, Momen, Testimoni, Kampus, dan Footer                                   |
| Preview album           | Membuka modal album yang sedang diedit, termasuk draft yang belum masuk hero                        |
| Preview review          | Menampilkan slide reviewer yang sedang diedit tanpa mencari manual                                  |
| Konten belum dipilih    | Keterangan bahwa dokumen belum tampil; sediakan preview terisolasi atau override khusus sesi editor |
| Mode tenang             | Melewati intro dan menyediakan jeda animasi agar elemen mudah dipilih                               |
| Mode animasi normal     | Memungkinkan editor memeriksa pengalaman animasi sesungguhnya sebelum publish                       |

Override preview tidak menambahkan dokumen ke pilihan Beranda/About dan tidak mengubah konten publik. Untuk pengaturan SEO yang tidak tampak dalam body halaman, gunakan penjelasan field dan pratinjau metadata; tidak semua field mempunyai elemen yang bisa diklik di halaman.

### Integrasi dengan frontend Estara

- Konfigurasikan Presentation Tool, Next.js Draft Mode, pemetaan lokasi dokumen, pembaruan draft, dan overlay Visual Editing. Fitur ini tidak otomatis tersedia hanya dengan membuat schema.
- Petakan dokumen ke bagian halaman dan state yang diperlukan: album terbuka, slide review aktif, atau anchor bagian About. Definisikan mekanisme URL/state preview ketika implementasi, tanpa mengasumsikan halaman album publik sudah ada.
- Gambar, array, dan komponen custom memerlukan anotasi field yang sesuai. WebGL/canvas tidak menyediakan elemen DOM untuk setiap foto; gunakan kartu DOM pendamping atau target edit khusus yang menunjuk album terkait.
- Uji pemetaan teks dengan GSAP SplitText. Pemecahan karakter/baris dan metadata source map tidak boleh merusak animasi, panjang teks, ataupun tautan field.
- Overlay edit harus bisa digunakan pada dialog album dan tidak tertutup top layer, gesture swipe, atau tombol next yang menutupi review. Sediakan kontrol editor yang eksplisit jika overlay langsung tidak memadai.
- Perubahan draft perlu memperbarui data animasi, ukuran, dan indeks aktif dengan cleanup yang benar. Penghapusan item aktif tidak boleh menyebabkan indeks di luar array.
- Mode tenang hanya berlaku di preview editor. Pengunjung tetap mendapatkan perilaku frontend yang disepakati.
- Pisahkan draft preview dan cache konten publik. Aktivasi Draft Mode harus diverifikasi; kredensial tidak dimasukkan ke kode publik atau repository.
- Teman pengelola perlu akun/akses Sanity dan alamat Studio serta frontend preview yang dapat dijangkau. Alamat `127.0.0.1` pengembang tidak dapat menjadi preview jarak jauh di perangkat teman.

## Publikasi dan pengelolaan konten

- Draft menyimpan pekerjaan yang belum dipublikasikan. `isActive` adalah pilihan visibilitas konten dan tidak menggantikan status draft/published.
- Tampilan website publik hanya merender versi published yang aktif dan dipilih untuk bagian tersebut. Perubahan `isActive` pada draft belum memengaruhi tampilan sampai dipublikasikan. Pada dataset publik, dokumen published yang tidak aktif atau tidak dipilih masih dapat dibaca melalui API; filter tampilan bukan pembatas akses.
- Mengeluarkan item dari daftar pilihan menyembunyikannya dari bagian itu tanpa menghapus dokumen sumber.
- Mengubah urutan array tidak membutuhkan penggantian ID item. Pemakaian ulang aset tidak mengharuskan salinan file baru.
- Saat kampus dinonaktifkan, logo dan informasi publik terkait kampus tersebut disembunyikan; album yang merujuknya tetap dapat tampil tanpa informasi kampus.
- Dokumen yang dipakai oleh reference kuat perlu dilepaskan atau diganti referensinya sebelum penghapusan. Jangan otomatis menghapus dokumen atau aset terkait secara berantai.
- Studio memberikan error untuk field wajib, batas maksimum, referensi duplikat, serta slug tidak unik. Target ideal dan panjang SEO dapat menjadi warning.
- Pengambilan data dan komponen frontend tetap memiliki fallback untuk data kosong, referensi yang tidak terurai, gambar gagal dimuat, dan draft yang belum lengkap.

Perilaku jumlah minimum:

| Kondisi                         | Perilaku frontend yang perlu disiapkan                         |
| ------------------------------- | -------------------------------------------------------------- |
| Tidak ada album aktif terpilih  | Fallback hero yang rapi, tanpa modal atau pembagian/modulo nol |
| Satu album atau satu foto       | Tetap dapat dibuka; tidak memaksakan loop yang rusak           |
| Review kosong                   | Section review disembunyikan                                   |
| Satu review                     | Review statis; navigasi tidak perlu ditampilkan                |
| Kampus kosong                   | Section kampus disembunyikan                                   |
| Satu logo atau satu foto ribbon | Tampilan statis yang sesuai                                    |
| Blok About dinonaktifkan        | Blok tidak dirender dan hook animasinya aman                   |
| Data berubah ketika preview     | Selection dan animasi diperbarui tanpa error                   |

## Rencana keamanan

Targetnya adalah membatasi perubahan konten kepada pengguna yang berwenang, menjaga draft dan kredensial, serta menyediakan pemulihan ketika terjadi kesalahan atau insiden. Tidak ada jaminan bebas celah sepenuhnya. Keamanan integrasi Estara baru dapat dinilai setelah implementasi dan pengujian; bagian ini belum merupakan hasil audit.

### Pembagian tanggung jawab

Sanity menyediakan autentikasi dan mekanisme izin pada layanannya. Pengembang Estara bertanggung jawab atas penggunaan token, endpoint aplikasi, preview, cache, render konten, dan konfigurasi hosting. Pemilik project mengelola undangan pengguna, hak akses, keamanan akun, dan pemulihan akses.

### Akun dan hak akses

- Gunakan akun masing-masing untuk pemilik, pengelola konten, dan pengembang. Jangan berbagi password atau memakai akun pemilik untuk pekerjaan rutin.
- Aktifkan autentikasi dua faktor pada penyedia login yang digunakan dan simpan metode pemulihan secara aman.
- Berikan hak paling sedikit yang memenuhi pekerjaan. Pemilik mengelola project; teman pengelola mengedit/publish konten; integrasi pembacaan memakai hak baca saja.
- Pilihan role dan pembatasan per dokumen disesuaikan dengan paket Sanity. Bila paket tidak mendukung pemisahan izin yang diinginkan, catat batasannya dan pilih kontrol yang benar-benar tersedia; jangan menjanjikan role khusus yang belum tersedia.
- Tinjau akses ketika anggota berganti dan cabut undangan, akun, atau token yang tidak diperlukan.
- Alamat `/studio` boleh diketahui publik. Perlindungannya berasal dari autentikasi dan izin API. Menyembunyikan menu, menonaktifkan tombol hapus, serta mengunci singleton di UI hanya mencegah kesalahan editor, bukan membatasi kemampuan API pengguna yang memiliki izin tulis luas.

### Token dan lingkungan

- Website publik tidak membutuhkan token tulis untuk portofolio ini. Token robot dengan izin tulis/hapus, bila diperlukan untuk migrasi, hanya dipakai dalam proses tepercaya dan dicabut setelah tidak diperlukan.
- Simpan secret di environment server atau penyimpanan secret hosting. Jangan menaruhnya di `NEXT_PUBLIC_*`, JavaScript publik, repository, URL umum, atau log.
- Token pembacaan private/draft harus memiliki scope minimum dan tidak boleh terkirim kepada pengunjung anonim. Jika SDK preview menyediakan kredensial ke browser editor, ikuti mekanisme resminya dalam sesi preview yang terverifikasi dan uji batas aksesnya.
- Project ID dan nama dataset adalah identitas konfigurasi, bukan password. Mengetahui keduanya tidak memberikan izin menulis.
- Pisahkan konfigurasi staging dan produksi beserta kredensial yang digunakan. Periksa target dataset sebelum migrasi atau operasi tulis.
- Catat tujuan, pemilik, hak, dan jadwal peninjauan token tanpa mencatat nilai token. Token yang bocor harus dicabut dan diganti; menghapusnya dari file saja tidak cukup.

### Konten publik dan privasi foto

- Dataset publik hanya boleh berisi dokumen published yang memang boleh dibaca umum. Jangan menyimpan data pelanggan, catatan internal rahasia, atau informasi pembayaran di dalam dokumen published portofolio.
- `isActive: false`, `enabled: false`, dan penghapusan item dari daftar pilihan hanya mengatur tampilan. Ketiganya tidak membuat dokumen published menjadi privat dan tidak membatasi query API publik.
- Memilih dataset private membatasi pembacaan dokumen melalui API, tetapi data yang dikirim frontend kepada pengunjung tetap dapat dilihat oleh pengunjung tersebut.
- Aset pada dataset Sanity biasa dapat diakses oleh siapa pun yang memiliki URL CDN, termasuk ketika dataset private atau gambar hanya dipakai draft. Draft preview melindungi data dokumen, bukan menjadikan file gambar rahasia.
- Upload hanya foto yang boleh dijadikan portofolio publik. Portal foto pelanggan privat membutuhkan rancangan penyimpanan dan otorisasi tersendiri di luar scope ini. Mengubah status dokumen tidak mencabut salinan gambar yang sudah diunduh.

Dasar perilaku dataset, token, dan aset: [Keeping your data safe](https://www.sanity.io/docs/content-lake/keeping-your-data-safe) dan [Authentication and tokens](https://www.sanity.io/docs/content-lake/http-auth).

### Preview dan cache

- Aktivasi Draft Mode harus memakai verifikasi sesuai integrasi resmi. Parameter URL seperti `preview=true`, ID dokumen, atau slug saja tidak cukup sebagai otorisasi.
- Batasi tujuan redirect preview ke origin/path yang diizinkan. Atur origin Studio/frontend yang tepercaya untuk komunikasi preview dan iframe tanpa membuka akses sembarang origin.
- Pisahkan pengambilan dan cache draft dari respons publik, termasuk HTML, payload navigasi client, metadata, endpoint album, dan respons error. Draft tidak boleh terbawa ke cache bersama.
- Sediakan keluar dari preview, tentukan masa berlaku sesi, dan dokumentasikan cara mencabut akses preview saat akun/secret dicabut. Jangan menganggap logout Studio otomatis membatalkan setiap cookie Draft Mode yang sudah terbit.
- `noindex` mencegah pengindeksan dalam kondisi tertentu; pengaturan itu bukan autentikasi atau perlindungan privasi staging.

### Endpoint dan input

- Hindari endpoint tulis publik yang tidak dibutuhkan. Jika kelak dibuat, periksa autentikasi dan izin pada setiap operasi serta validasi data di server; izin Studio tidak otomatis melindungi endpoint custom.
- Bila memakai webhook revalidasi, verifikasi signature menggunakan secret dan helper yang sesuai. Batasi dokumen/event dan cakupan invalidasi yang diterima; tangani pengiriman ulang secara aman serta hindari endpoint yang menjalankan query/path arbitrer dari payload.
- CORS hanya mengatur akses browser lintas origin. Gunakan daftar origin yang diperlukan dan jangan memakai wildcard untuk akses berkredensial; request langsung di luar browser tetap harus dilindungi oleh autentikasi dan izin.
- Render teks CMS sebagai teks yang di-escape. Hindari HTML mentah; jika kelak dibutuhkan, sanitasi dengan aturan yang teruji. Validasi protokol URL untuk CTA, sumber, dan redirect; protokol executable seperti `javascript:` ditolak.
- Gunakan parameter query untuk input seperti slug/ID, bukan menyusun query dengan menggabungkan input mentah. Untuk gambar, batasi sumber dan jenis file yang diterima sesuai rencana aset.
- Validasi schema Studio membantu editor, tetapi bukan jaminan bahwa seluruh operasi API melewati validasi yang sama. Jalur impor atau endpoint custom perlu validasi sendiri dan frontend tetap menangani data tidak valid.
- Terapkan batas ukuran request, validasi parameter, dan pembatasan frekuensi pada endpoint custom yang berisiko disalahgunakan. Batas ini tidak otomatis membatasi API/CDN publik milik Sanity; tinjau penggunaan dan kuota secara terpisah.

Dasar pembatasan origin: [Access your data CORS](https://www.sanity.io/docs/content-lake/cors).

### Pemeliharaan dan pemulihan

- Periksa pembaruan keamanan Next.js, Sanity, dan dependensi terkait secara rutin. Tinjau temuan yang relevan dan uji pembaruan sebelum digunakan.
- Siapkan backup/export sesuai fitur paket, simpan dengan akses terbatas, dan uji pemulihan ke dataset uji. Tentukan jadwal, retensi, penanggung jawab, serta cakupan dokumen/aset sebelum produksi; riwayat perubahan saja tidak menggantikan backup yang dapat dipulihkan.
- Tinjau aktivitas dan log yang tersedia pada paket/hosting, terutama perubahan akses dan perubahan konten tak terduga. Jangan mencatat secret atau isi draft sensitif ke log publik.
- Alur insiden: cabut kredensial yang terdampak, batasi akses terkait, periksa perubahan dan kebocoran, pulihkan konten bila perlu, lalu perbaiki penyebab dan uji ulang. Pemulihan konten tidak membatalkan kebocoran informasi yang sudah terjadi.

## Checklist pengujian keamanan

Semua item masih belum dijalankan. Gunakan akun uji dengan peran berbeda dan data dummy di staging/dataset uji. Operasi tulis/hapus hanya menyasar dokumen uji yang dapat dipulihkan. Untuk setiap item, catat tanggal, lingkungan, peran, langkah, hasil aktual, bukti tanpa secret, serta status lulus/gagal/tidak berlaku beserta alasannya.

### Akses dan manipulasi data

- [ ] Tanpa login/token, coba membuat, mengubah, menghapus dokumen uji dan mengunggah aset melalui API langsung. Hasil yang diharapkan: ditolak dan tidak ada perubahan data.
- [ ] Dengan akun/token baca saja, ulangi operasi tulis/hapus. Hasil yang diharapkan: ditolak meskipun request tidak melalui Studio.
- [ ] Dengan akun pengelola, uji edit/publish yang diizinkan dan operasi administrasi yang seharusnya tidak diizinkan. Hasil sesuai matriks role yang benar-benar tersedia pada paket.
- [ ] Buka `/studio` tanpa login dan dari akun yang tidak diundang. Mengetahui URL tidak memberikan akses konten privat atau izin mengubah project.
- [ ] Cabut akses akun/token uji, lalu coba kembali akses melalui sesi/request yang sudah ada. Akses berikutnya ditolak sesuai mekanisme pencabutan yang didokumentasikan; setiap jeda atau sesi preview terpisah ditangani.
- [ ] Periksa pengaturan dua faktor dan pemulihan akun pemilik/pengelola tanpa menyimpan recovery code di laporan pengujian.

### Kebocoran kredensial dan draft

- [ ] Periksa bundle JavaScript publik, HTML, payload navigasi, request jaringan, source map yang dipublikasikan, log, serta repository/history untuk secret. Token tulis dan kredensial draft/private tidak tersedia bagi pengunjung anonim; laporan tidak mencetak nilai secret.
- [ ] Uji URL aktivasi preview tanpa secret, dengan secret tidak valid/kedaluwarsa bila berlaku, serta dengan redirect ke domain asing. Draft tidak terbuka dan redirect asing ditolak.
- [ ] Pengelola yang sah dapat melihat draft; browser anonim terpisah hanya menerima versi published. Uji pula akses langsung berdasarkan ID/slug album, payload halaman, dan endpoint data yang digunakan website.
- [ ] Setelah editor membuka draft, akses URL yang sama dari sesi anonim dan melalui cache yang digunakan deployment. HTML, metadata, payload client, serta respons album tidak mengandung perubahan draft.
- [ ] Keluar dari preview dan ulangi akses; tentukan dan uji masa berlaku sesi serta pencabutan secret/akun. Jangan mengandalkan tombol logout Studio sebagai satu-satunya uji.
- [ ] Periksa request yang gagal dan log error. Secret dan konten draft tidak ikut ditampilkan dalam pesan error publik.

### Visibilitas dokumen dan aset

- [ ] Publish dokumen dummy dengan `isActive: false` atau tidak dipilih untuk homepage. Website menyembunyikannya, tetapi pada dataset publik pembacaan API mungkin tetap berhasil. Catat hasil ini sebagai perilaku yang diharapkan dan pastikan dokumen tidak berisi informasi privat.
- [ ] Query draft tanpa autentikasi pada dataset publik, atau query dokumen tanpa autentikasi pada dataset private. Data yang memerlukan otorisasi tidak dikembalikan.
- [ ] Akses URL gambar dummy dari browser anonim. Untuk aset dataset biasa, akses dengan URL diharapkan tetap berhasil; pastikan tidak ada aset pelanggan privat yang mengandalkan status draft/private sebagai perlindungan file.

### Endpoint dan konten berbahaya

- [ ] Uji CORS dari origin yang diizinkan dan yang tidak diizinkan. Preview sah tetap bekerja; origin asing tidak mendapat akses browser berkredensial. Ulangi request langsung tanpa browser untuk memastikan izin API tetap menjadi pembatas utama.
- [ ] Jika memakai webhook, kirim payload dengan signature hilang/salah atau body yang diubah. Request ditolak tanpa invalidasi atau efek lain. Payload valid bekerja; pengiriman ulang tidak menyebabkan tindakan berulang yang berbahaya.
- [ ] Jika ada endpoint custom, uji sesi tanpa izin, ID/path yang dimodifikasi, input tidak valid, request terlalu besar, dan frekuensi berlebihan secara terbatas. Tidak ada perubahan tanpa izin, kebocoran data, atau pemrosesan tanpa batas yang direncanakan.
- [ ] Masukkan teks uji menyerupai HTML/script serta URL dengan protokol terlarang di dataset uji. Tidak ada script yang berjalan; URL tidak aman ditolak atau tidak dirender, termasuk jika data masuk lewat jalur selain Studio.
- [ ] Uji slug/ID berisi karakter tak terduga serta gambar dengan tipe/ukuran di luar ketentuan. Input tidak memperluas query atau sumber gambar; aplikasi menolak atau memberi fallback yang aman.

### Pemulihan dan pemeliharaan

- [ ] Jalankan pemeriksaan dependensi dan triase temuan yang berlaku untuk konfigurasi Estara; catat perbaikan atau alasan temuan tidak relevan. Hasil scan bersih bukan bukti bebas celah.
- [ ] Backup data dummy, ubah/hapus sebagian data uji, lalu pulihkan ke dataset uji terpisah. Verifikasi dokumen, referensi, urutan foto, dan akses aset sesuai cakupan backup.
- [ ] Simulasikan pencabutan token uji yang bocor. Token lama tidak bekerja, pengganti memiliki izin minimum, dan aplikasi pulih tanpa menyisipkan token ke bundle publik.
- [ ] Pastikan konfigurasi staging tidak menulis ke dataset produksi dan bukti pengujian tidak berisi token, password, recovery code, atau data pelanggan.

Sebelum penggunaan produksi, item yang berlaku harus lulus atau memiliki penanganan yang tercatat. Kebocoran secret/draft dan perubahan data tanpa izin harus diperbaiki serta diuji ulang. Item webhook/endpoint yang belum ada ditandai tidak berlaku dengan alasan, bukan dinyatakan sudah diuji. Checklist membantu menilai implementasi, bukan sertifikasi bahwa sistem tidak memiliki celah.

## Prinsip clean code dan SOLID

Tujuannya adalah membuat schema dan integrasi mudah dipahami, dirawat, serta dikembangkan tanpa menambah kerumitan yang belum dibutuhkan. Schema Sanity bersifat deklaratif; SOLID diterapkan pada tanggung jawab dan kontrak modul secara proporsional, bukan dengan memaksakan class, inheritance, atau lapisan repository untuk setiap dokumen.

Satu dokumen `aboutPage` tetap sesuai karena tanggung jawabnya mengelola konten halaman About. Object di dalamnya dapat didefinisikan pada file terpisah tanpa menjadikan setiap paragraf dokumen sendiri. Pemisahan dokumen ditentukan oleh siklus pengelolaan dan pemakaian ulang konten, bukan jumlah field semata.

### Penerapan lima prinsip SOLID

| Prinsip               | Penerapan untuk Estara                                                                                                                                                          | Batas penerapan                                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single Responsibility | Schema mendefinisikan konten dan aturan editor; query mengambil data; adapter memetakan hasil; komponen menampilkan; hook motion mengatur animasi                               | Komponen UI tidak sekaligus mengurus token, query, validasi dokumen, dan GSAP                                                                           |
| Open Closed           | Object gambar, CTA, dan item teks dapat dipakai ulang; penambahan item koleksi memakai schema yang sama                                                                         | Perubahan kebutuhan tetap boleh mengubah schema secara eksplisit; jangan membuat sistem plugin atau page builder umum hanya demi kemungkinan fitur baru |
| Liskov Substitution   | Jika kelak terdapat beberapa implementasi penyedia data dengan kontrak yang sama, semuanya harus memenuhi bentuk hasil, urutan, nullability, dan perilaku error yang dijanjikan | Tidak perlu membuat inheritance atau penyedia data kedua hanya untuk memenuhi prinsip ini; batas akses draft/published tetap dinyatakan eksplisit       |
| Interface Segregation | Props dan tipe data mengikuti kebutuhan pemakai, misalnya ringkasan album untuk hero dan detail foto untuk modal                                                                | Hindari satu tipe dokumen besar yang wajib dibawa ke semua komponen                                                                                     |
| Dependency Inversion  | Komponen tampilan bergantung pada kontrak data/props yang dibutuhkannya; integrasi Sanity dipasang pada titik penyusunan halaman atau fitur                                     | Fungsi dan tipe sederhana cukup; dependency injection container, service class, atau generic repository baru dibuat jika ada kebutuhan nyata            |

### Pembagian modul yang direncanakan

Lokasi berikut merupakan usulan tanggung jawab saat implementasi, bukan daftar folder yang perlu dibuat sekarang. Ikuti struktur fitur yang sudah ada dan buat file hanya ketika ada isi serta kebutuhan konkret.

| Lokasi usulan                       | Tanggung jawab                                                                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/sanity/schemaTypes/documents/` | Satu file untuk masing-masing `album`, `campus`, `testimonial`, `homePage`, `aboutPage`, dan `siteSettings`                                        |
| `src/sanity/schemaTypes/objects/`   | Definisi gambar, CTA, item teks, dan object bagian halaman yang layak dipisahkan                                                                   |
| `src/sanity/schemaTypes/index.ts`   | Registrasi schema; tidak menjadi tempat seluruh definisi dan logika                                                                                |
| `src/sanity/structure/`             | Susunan menu Studio, akses singleton, dan navigasi editor                                                                                          |
| `src/sanity/presentation/`          | Pemetaan dokumen/field ke lokasi preview dan konfigurasi navigasinya                                                                               |
| `src/sanity/lib/`                   | Konfigurasi client, helper gambar, dan mekanisme pengambilan data bersama; pisahkan modul server berkredensial dari helper yang aman untuk browser |
| `src/sanity/queries/`               | Query bernama dan proyeksi sesuai kebutuhan layar; nama file mengikuti fitur atau jenis konten                                                     |
| `src/modules/<feature>/content/`    | Kontrak data yang dipakai fitur dan adapter hasil query jika diperlukan; data contoh tetap jelas sebagai fixture/fallback yang disengaja           |
| `src/modules/<feature>/components/` | Rendering dan interaksi UI berdasarkan props; tidak mengimpor kredensial atau menjalankan operasi tulis CMS                                        |
| `src/modules/<feature>/motion/`     | Hook GSAP dengan cleanup dan reduced motion; menerima data/state yang diperlukan tanpa mengambil data sendiri                                      |
| `src/app/`                          | Route tipis yang menyusun data dan komponen; route preview/webhook mendelegasikan pekerjaan setelah pemeriksaan akses                              |

Alur data publik yang direncanakan: pengambilan data pada batas server → hasil query bertipe → adapter bila bentuk UI berbeda → props komponen → hook motion. Preview dapat memakai mekanisme pembaruan resmi Sanity; komponen visual tetap menerima kontrak konten yang jelas dan kode berkredensial tidak ikut masuk bundle publik.

### Aturan penulisan dan perubahan kode

- Gunakan nama schema dan field yang konsisten, seperti `coverImage` dan `reviewerName`, serta label editor berbahasa Indonesia. Komentar menjelaskan alasan atau batasan, bukan mengulang isi kode.
- Pisahkan fungsi menurut tanggung jawab yang nyata. Hindari file serbaguna dan abstraksi yang hanya membungkus satu baris tanpa manfaat; tidak ada batas jumlah baris yang dipaksakan.
- Terapkan DRY untuk aturan yang benar-benar sama. Object gambar/CTA dapat dipakai bersama, tetapi batas judul album dan judul banner tetap berbeda karena kebutuhan desainnya berbeda.
- Letakkan batas konten bernama di modul yang relevan jika dipakai beberapa tempat. Jangan menyebarkan angka maksimum yang sama tanpa sumber aturan yang jelas; jangan memaksa semua batas masuk satu konfigurasi global besar.
- Gunakan hasil query bertipe dan, bila didukung tooling yang dipilih, type generation. Bedakan data mentah yang mungkin kosong dengan data yang siap dirender; hindari `any`, cast paksa, dan non-null assertion sebagai pengganti penanganan kondisi nyata.
- Props ringkasan album hanya memuat data yang dibutuhkan hero. Detail modal memuat foto saat diperlukan. Hindari query seluruh dokumen dan seluruh koleksi tanpa kebutuhan.
- Adapter boleh menormalkan field opsional dan referensi kosong, tetapi tidak boleh menghilangkan `_id`, `_key`, atau hubungan sumber yang dibutuhkan visual editing. Uji pemetaan preview setelah transformasi data, khususnya teks yang dipecah GSAP.
- Pisahkan kondisi konten kosong, referensi tidak valid, kegagalan jaringan, dan kegagalan izin. Berikan fallback yang disengaja; jangan menyamarkan setiap error sebagai array kosong atau menerbitkan data demo diam-diam sebagai karya asli.
- Struktur array dan identitas item harus tetap stabil ketika diurutkan atau diedit. Hook motion mengikuti perubahan data dengan cleanup listener, observer, ticker, dan context yang benar.
- Penggantian nama/tipe field atau penghapusan field setelah ada konten membutuhkan rencana migrasi, pembaruan query/tipe/preview, serta verifikasi data. Mengganti label editor saja tidak perlu mengganti nama field tersimpan.
- Uji perilaku yang bermakna: pemetaan referensi, fallback data kosong, urutan, batas akses, dan preview. Hindari tes yang hanya menyalin definisi schema tanpa memeriksa perilaku atau risiko nyata.
- Jalankan pemeriksaan proyek yang relevan dan pertahankan routes tipis, CSS Modules, token desain, serta pemisahan UI/motion sesuai `AGENTS.md`. Clean code dan SOLID tidak menggantikan kontrol keamanan atau pengujian performa.

### Checklist review implementasi

Checklist ini tetap menjadi acuan review akhir. Integrasi tahap 1–6 sudah dibuat dan diperiksa dengan tes serta uji browser yang dicatat di `sanity-setup.md`; checklist menyeluruh belum dinyatakan selesai.

- [ ] Schema dokumen, object bersama, menu Studio, query, preview, UI, dan motion memiliki tanggung jawab yang dapat dijelaskan tanpa tumpang tindih yang tidak perlu.
- [ ] Penambahan album/kampus/testimoni cukup melalui data; tidak membutuhkan perubahan daftar hardcoded di komponen.
- [ ] Field, label, helper, dan query memiliki nama yang jelas; object dan aturan bersama digunakan ulang tanpa menggabungkan kebutuhan yang berbeda secara paksa.
- [ ] Kontrak ringkasan hero dan detail album sesuai kebutuhan pemakai; query tidak mengambil data besar yang belum dibutuhkan.
- [ ] Komponen visual tidak bergantung pada client berkredensial, detail query, atau operasi tulis Sanity; modul server dan browser terpisah.
- [ ] Tipe data mencerminkan field opsional, referensi tidak terurai, serta hasil kosong; tidak ada cast yang hanya menyembunyikan ketidakcocokan kontrak.
- [ ] Jika terdapat beberapa penyedia data, masing-masing memenuhi kontrak yang sama tanpa mengubah semantik akses publik/draft. Bila hanya satu, tidak perlu membuat implementasi tambahan untuk checklist ini.
- [ ] Adapter menjaga ID, key, urutan, dan pemetaan field preview; mengedit atau menghapus item tidak merusak pilihan aktif dan animasi.
- [ ] Error jaringan/izin tidak disamarkan sebagai konten kosong; fallback dan data contoh ditangani secara eksplisit.
- [ ] Tidak ada inheritance, generic repository, container, atau folder kosong yang dibuat tanpa kebutuhan konkret.
- [ ] Perubahan schema yang memengaruhi data tersimpan memiliki langkah migrasi dan verifikasi yang sesuai; query, tipe, serta lokasi preview ikut ditinjau.
- [ ] Typecheck, lint, format check, build, serta pemeriksaan perilaku yang relevan lolos. Review manusia tetap menilai keterbacaan dan pembagian tanggung jawab; kelulusan alat saja tidak membuktikan kualitas arsitektur.

## Tahapan implementasi berikutnya

Tahap 1–7 telah dikerjakan untuk lingkungan lokal `staging` pada 16 Oktober 2026. About, testimoni, kampus, kontak (termasuk menu mobile), footer, dan metadata SEO sudah memakai adapter Sanity. Testimoni dummy tetap ditandai contoh. Tidak ada konten migrasi yang dipublish pada tahap integrasi. Halaman utama selalu memakai published; preview terpisah di `/preview` memerlukan sesi yang sah, dan API draft memerlukan penanda preview eksplisit selain cookie. Pemisahan ini sudah diuji lokal, belum deploy. Preview memakai token Viewer di server dan polling sekitar tiga detik selama tab terlihat; perubahan SEO juga memperbarui metadata halaman preview. Klik edit memakai anotasi dokumen/field dan key array pada mode tenang; mode normal menghapus anotasi agar GSAP tetap bekerja tanpa konflik overlay. Preview review/kampus dapat memperlihatkan dokumen yang belum dipilih tanpa mengubah pilihan About. Pengunjung memakai perspektif published; selama singleton published belum ada, demo lokal tetap tampil. Tahap 8 menambahkan cache published bertag dan endpoint webhook dengan verifikasi signature. Revalidasi 30 detik tetap menjadi fallback. Webhook remote telah aktif pada https://estara-staging.vercel.app/; pengiriman nyata create/update/delete album QA dan isolasi draft telah lulus. Seluruh dokumen/aset awal tidak berubah setelah pembersihan. Pengaturan role, prosedur backup/restore menyeluruh, serta pengujian keamanan produksi lengkap belum selesai. Pengujian Studio HTTPS (edit draft, publish, publish ulang, unpublish, klik edit foto) telah lulus untuk album QA dan pembersihan terverifikasi. Dua temuan preview (overlay menangkap klik mode normal dan toolbar menutupi judul album) sudah diperbaiki serta diuji lokal pada desktop dan iframe ponsel 360 px; belum deploy. Tahap 9 masih terbuka untuk verifikasi ulang remote, reduced motion menyeluruh, dan seluruh dependency konten. Lihat laporan setup. Tahap 10 belum selesai.

1. Tetapkan schema, label editor, batas awal, dan perilaku fallback menggunakan rencana ini sebagai acuan. Sepakati batas tanggung jawab modul serta kontrak data sesuai pedoman clean code dan SOLID sebelum menulis integrasi.
2. Siapkan project Sanity milik pemilik Estara. Usulan awal Studio berada di `/studio` dalam repository yang sama. Tentukan dataset untuk staging dan produksi sesuai kebutuhan serta paket; branch Git dan dataset adalah pengaturan terpisah. Tetapkan visibilitas dataset, akun/role, origin, dan pengelolaan secret sesuai rencana keamanan.
3. Buat schema, singleton, reference, validasi, menu, thumbnail, dan deskripsi field berbahasa Indonesia.
4. Migrasikan teks dan aset yang sekarang digunakan. Pertahankan kredit ilustrasi serta `isSample` pada ulasan dummy. Jangan menerbitkan metadata kamera contoh sebagai data sesi asli.
5. Hubungkan satu alur lengkap Album → Beranda → modal, termasuk optimasi gambar dan preview draft sejak awal.
6. Hubungkan seluruh bagian About, Testimoni, Kampus, kontak, footer, dan metadata SEO.
7. Lengkapi Presentation Tool, klik untuk mengedit, navigasi bagian, preview album/review, dan mode tenang khusus editor.
8. Endpoint webhook dan cache bertag sudah diimplementasikan serta diuji pada build produksi lokal dengan staging. Pengguna telah deploy branch staging, memasang secret Vercel, dan mengaktifkan webhook. Uji pengiriman nyata create/update/delete album sementara lulus (semua 200), draft terpisah, dan pembersihan terverifikasi. Lihat laporan setup tahap 8; alur tombol publish/unpublish Studio dan seluruh dependency UI tetap diuji pada tahap 9.
9. Uji di staging dengan foto asli yang boleh publik, batas konten, desktop/mobile, reduced motion, serta interaksi galeri dan preview. Jalankan checklist keamanan menggunakan data dummy dan checklist review implementasi, catat bukti, dan perbaiki temuan sebelum penggunaan produksi.
10. Siapkan panduan singkat untuk teman pengelola: upload, crop/hotspot, pilih konten, urutkan, preview, publish, sembunyikan, dan hapus referensi dengan benar. Sertakan keamanan akun, batas privasi aset, penanggung jawab backup, dan langkah pelaporan insiden.

## Kriteria penerimaan

- Keenam jenis dokumen tersedia, field memiliki label Indonesia, tujuan, dan validasi yang jelas.
- Semua komentar 1–55 tercakup sesuai pemetaan tabel; paragraf tidak dipecah berdasarkan baris layar.
- Setiap album mempunyai foto dan informasi sendiri; tidak ada foto contoh yang digandakan otomatis untuk mengisi album.
- Pengelola dapat menambah kampus, testimoni, foto, dan album serta mengatur urutannya tanpa perubahan kode.
- Perubahan draft terlihat di preview dan tidak tampil untuk pengunjung sebelum publish.
- Klik judul, paragraf, gambar, foto album, dan review membuka field sumber yang benar. Untuk canvas, ada target edit pendamping yang jelas.
- Memilih album atau review dari Studio membawa editor ke album/slide yang benar; draft yang belum dipilih tetap bisa diperiksa tanpa mengubah pilihan publik.
- Mode tenang memudahkan editing dan mode normal memungkinkan peninjauan animasi.
- Jumlah nol, satu, ideal, dan maksimum tidak merusak halaman, modal, animasi, atau navigasi keyboard.
- Foto yang diterima browser memakai ukuran sesuai kebutuhan, termasuk preload dan tekstur WebGL.
- Publish, perubahan referensi, perubahan urutan, dan penyembunyian konten memperbarui website sesuai strategi cache yang dipilih.
- Preview jarak jauh dapat diakses oleh teman pengelola melalui akses yang disiapkan, bukan localhost pengembang.
- Checklist keamanan yang berlaku memiliki hasil dan bukti; tidak ada kebocoran secret/draft atau perubahan tanpa izin yang belum ditangani. Pencabutan akses dan pemulihan backup telah diuji pada data uji.
- Pembagian modul, kontrak data, pemakaian ulang object, dan batas ketergantungan telah ditinjau menggunakan checklist clean code dan SOLID tanpa abstraksi berlebihan.
- Saat implementasi selesai, typecheck, lint, format check, build, dan pemeriksaan perilaku yang relevan lolos. Tahap dokumentasi ini hanya membutuhkan pemeriksaan dokumen.

## Referensi

- [Dokumentasi schema Sanity](https://www.sanity.io/docs/studio/schemas-and-forms)
- [Dokumentasi singleton](https://www.sanity.io/docs/studio/structure-builder-cheat-sheet)
- [Hubungan konten dan reference](https://www.sanity.io/docs/studio/connected-content)
- [Field image dan hotspot](https://www.sanity.io/docs/studio/image-type)
- [Transformasi gambar](https://www.sanity.io/docs/apis-and-sdks/image-urls)
- [Validasi Studio](https://www.sanity.io/docs/studio/validation)
- [Visual Editing untuk Next.js App Router](https://www.sanity.io/docs/nextjs/visual-editing-with-next-js-app-router)
- [Overlay dan klik untuk mengedit](https://www.sanity.io/docs/visual-editing/visual-editing-overlays)
- [Keamanan data dan visibilitas aset](https://www.sanity.io/docs/content-lake/keeping-your-data-safe)
- [Autentikasi dan token](https://www.sanity.io/docs/content-lake/http-auth)
- [Pengaturan CORS](https://www.sanity.io/docs/content-lake/cors)

Konteks internal: chat Frontend, anotasi pengguna 1–55, `src/modules/home/content`, `src/modules/home/components/album/Album.tsx`, `src/modules/home/components/hero/HeroGallery.tsx`, `src/modules/about/components`, `src/modules/about/content`, dan `src/config/site.ts`.
