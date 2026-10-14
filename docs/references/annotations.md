# Anotasi desain

## 01 — Sofia hero

Permintaan pengguna: hero mengikuti format, font, dan animasi Sofia sedekat mungkin, dengan warna Estara. Referensi https://www.phsofia.com/, screenshot 1413×871 dari percakapan.

Detail yang diacu:

- H1 huruf tersebar: sudut kiri-atas, kanan-atas, bawah-tengah, kanan-bawah.
- Navigasi Index/About/Contact kecil di tengah atas.
- Deretan foto horizontal di tengah tinggi layar.
- Garis sudut luar dan empat penanda sudut dalam.
- Tombol Change Animation di tengah atas area galeri.
- Caption bawah-kiri, penanda garis di bawah-tengah.

Status: design study 02 menambahkan intro, shader WebGL, transisi album dan grid. Font final menunggu file berlisensi. Belum dinyatakan final atau disetujui secara visual.

## Prinsip kerja

Desain didahulukan. Struktur folder dapat direfaktor mengikuti kebutuhan desain. Backend ditunda. Preview estara-concept adalah referensi historis, bukan fondasi yang harus dipertahankan tampilannya.

## 02 — Rekaman Sofia, 14 Oktober 2026

Referensi lokal: `20261014-0435-15.6062670.mp4` (59,63 detik, 2122 × 1316, 30 fps). Video tetap di luar repository.

- 2–6 detik: persentase pemuatan, lima foto muncul dalam kolase asimetris, lalu menghilang.
- 7–12 detik: pilihan masuk dengan/tanpa suara.
- 12–15 detik: wordmark berkumpul di tengah, huruf berpindah ke sudut; strip foto muncul dengan distorsi lensa dan pemisahan warna.
- 20–23 detik: foto terpilih membesar, foto album bertumpuk, lalu membuka layout editorial dengan deskripsi di kanan.
- 29–31 detik: pergantian layout editorial ke grid dengan perpindahan posisi/ukuran foto.
- 43–46 detik: album ditutup, wordmark kembali berkumpul lalu menyebar menjadi hero.
- 47–56 detik: efek lensa mengikuti gerakan; Change Animation membalik arah kurva. Foto tidak sekadar bergoyang vertikal.

Implementasi menggunakan foto dan teks Estara. Suara adalah aksen sintetis orisinal; soundtrack referensi tidak disalin. Timing disesuaikan dari pengamatan frame rekaman, bukan dianggap nilai sumber yang pasti.

## 03 — Sorotan, Change Animation, slider, dan logo

Rekaman `20261014-0513-19.3072005.mp4`: 22,93 detik, 2126 × 1312, 30 fps.

- Komentar browser 1: hover menerangi foto yang ditunjuk, dengan pemisahan warna tipis.
- Komentar browser 2: sekitar 12,8–14,2 dan 18,4–19,6 detik terlihat satu putaran strip dengan distorsi cekung, exposure bloom, dan RGB yang kuat, lalu kembali diam di fase awal. Implementasi sebelumnya yang hanya memberi impuls kurva telah diganti.
- Komentar browser 3: indikator bawah menjadi slider native yang bisa diklik, digeser, atau dioperasikan lewat keyboard.
- Komentar browser 4: scroll ditangani di seluruh area hero dan menghasilkan bloom mengikuti kecepatan.
- Screenshot wordmark: E(S)TARA diganti artwork Estara dari logo asli. Potongan contiguous mempertahankan bentuk huruf, lowercase, ligature, dan bintang saat dirangkai di tengah.

Rekaman menunjukkan galeri diam tanpa input, sehingga autoplay kini opsional. Tidak ada perubahan backend atau deployment produksi.

## Iterasi 04 — tujuh anotasi hero lokal

- Efek tombol Change Animation langsung mengikuti arah lensa mode baru; konsisten dengan scroll.
- Caption kiri bawah dan label design study dihapus.
- Range slider diganti tiga belas tombol penanda individual.
- Kontrol suara dan play/pause hero dihapus; galeri tidak autoplay.
- Artwork logo dibagi E / s / ta / ra; ta mengisi sudut kiri bawah, ra tetap kanan bawah.
- Pilihan suara pada intro serta kredit ilustrasi dalam About/album tetap tersedia.

## Iterasi 06 — album, intro, audio dan CLOSE

- CLOSE bagian atas album dihapus; kontrol bawah diperbesar menjadi CHANGE VIEW (ikon grid) dan CLOSE dalam satu kapsul.
- Panel kanan memakai judul 800, isi 700, INFO tebal dengan data contoh yang diberikan pengguna. SESI/kategori, label ilustrasi dan kredit di panel album dihapus; informasi ilustrasi tetap di About dan kredit aset tetap di dokumentasi.
- Nomor foto memakai [001], [002], dan seterusnya.
- Klik foto album memperbesar dari posisi asal menjadi foto layar penuh; pointer, sentuhan dan wheel mengubah bagian foto yang terlihat. CLOSE/Escape mengembalikan ke posisi asal tanpa menutup album.
- Tombol pembuka mengikuti ukuran relatif referensi: pilihan suara terisi gelombang lavender saat hover/fokus, pilihan tanpa suara memiliki underline animasi. Teks tengah dan tombol Change Animation memakai ukuran sekitar 0,83333vw dengan batas responsif.
- Suara rana mekanis saat klik dan ratchet roda kamera saat scroll/drag; hanya setelah opt-in. Sumber suara disintesis sendiri, bukan audio situs referensi.
- Menutup album memulai wordmark Estara sebelum galeri ditampilkan kembali. Timeline hero terpisah dari lifecycle album.
- Video referensi: 20261014-0610-06.0679995.mp4 (24,37 dtk); video bug: 20261014-0616-59.5745501.mp4 (3 dtk).

## Iterasi 07 — album mobile dan suara lebih ringan

- Pada layar hingga 600 px, caption dan INFO mendahului foto satu kolom. Margin samping 20 px, judul 18 px dan isi 16 px mengikuti ukuran referensi mobile 430 × 932.
- Pembukaan mobile menggunakan reveal teks dan foto dari bawah. Transisi tumpukan dan kontrol CHANGE VIEW / CLOSE tetap khusus desktop.
- Menu di atas album menyediakan INDEX untuk kembali ke wordmark Estara. Escape menutup menu terlebih dahulu sebelum album.
- Jarak pilihan suara mobile menjadi 28 px. Hover pilihan suara memakai fill rata dari bawah tanpa gelombang, termasuk desktop.
- Klik rana lebih singkat dan pelan, dengan frekuensi rendah dikurangi. Efek scroll dan aturan opt-in tetap berlaku.

## Iterasi 08 — hero dan navigasi mobile

- Navbar inline, Change Animation, penanda posisi dan kontrol panah disembunyikan hingga lebar 600 px. Galeri tetap dapat digeser dan dioperasikan dengan tombol panah keyboard; mode mobile tetap cekung sesuai mode bertitik merah pada anotasi.
- Menu di tengah atas membuka panel gelap layar penuh dengan INDEX, ABOUT, CONTACT dan footer Estara/Instagram. Menu yang sama tersedia di album; tidak memakai identitas atau kontak situs referensi.
- Caption khusus mobile: “Merayakan perjalananmu. Mengabadikan hari wisuda yang selalu berarti.” Bingkai dalam dihapus agar caption bebas dari garis yang bertabrakan.
- Desktop mempertahankan navigasi, pilihan mode, dan penanda galeri.

## Iterasi 09 — tampilan menu blur

- Latar solid menu mobile diganti panel transparan dengan backdrop blur 24 px dan lapisan terang tipis. Halaman di belakang tetap terlihat samar.
- Seluruh teks menu memakai hitam (#000), termasuk close, tautan navigasi, kontak dan footer.

## Iterasi 10 — pembukaan album mobile dan Kembali

- Video `20261014-0854-59.7865817.mp4` (11,37 detik) memperlihatkan pembukaan album dari hero: foto membentuk tumpukan vertikal, lalu melebar menjadi satu kolom; judul, deskripsi dan INFO muncul bertahap.
- Animasi mobile menggantikan fade/slide sederhana dengan tumpukan dari posisi foto yang dipilih. Galeri di belakang memudar selama pembukaan; scroll aktif kembali setelah foto selesai menempati layout.
- Tombol Kembali ditambahkan di tengah setelah foto terakhir, khusus mobile. Tombol memakai jalur penutupan album yang sama dengan INDEX, sehingga kembali ke wordmark lalu galeri.
- Transisi pembesaran foto di dalam album dan animasi desktop tetap dipertahankan; rekaman baru menunjukkan transisi hero ke album.

## Iterasi 11 — konsistensi tipografi

- Setelah diskusi dengan pengguna, Cormorant Garamond dan DM Sans dipilih sebagai pasangan font Estara.
- Caption mobile dan judul album memakai serif Medium; judul album sentence case. Deskripsi dan footer memakai sans-serif Regular, kontrol serta label informasi Medium.
- Jarak antarbaris deskripsi diperlonggar dan lebar paragraf mobile menjadi 240 px untuk menjaga keterbacaan.
