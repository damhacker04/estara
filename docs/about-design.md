# About Estara — study 14

Halaman `/about` mengikuti susunan dan gerakan referensi https://www.adovasio.it/about secara lebih dekat setelah review rekaman `20261014-1001-22.9019368.mp4` (85,37 detik). Navigasi bab mengambang di bawah dihapus sesuai anotasi terbaru.

## Susunan visual

- Navigasi desktop INDEX / ( ABOUT ) / CONTACT dan menu mobile mengikuti Index, tanpa logo header; judul dua baris “Crafted With” dan kata berganti Love / Feeling / Authenticity.
- Kolase pembuka lima foto bertumpuk, masing-masing memiliki kecepatan parallax berbeda. Ukuran dan posisi desktop/mobile diukur dari referensi.
- Headline kecil dan paragraf serif besar di tengah dengan ruang kosong yang lapang.
- Banner foto hitam putih tinggi dengan judul lima baris vertikal.
- Dua bagian cerita: foto di kiri, teks di kanan pada desktop; foto di atas teks pada mobile.
- Latar foto sticky dengan panel teks yang melebar saat scroll, lalu perpindahan ke foto berikutnya.
- Carousel tiga ulasan dummy bernama dengan penanda “Contoh ulasan”: foto baru masuk dari kanan atas, foto lama bergerak ke kiri bawah dan membesar; teks keluar/masuk melalui mask per baris. Klik bidang cerita, titik, atau panah keyboard untuk mengganti slide. Tanpa autoplay.
- Pernyataan penutup, kolase lima foto kedua dan footer dengan efek reveal saat scroll.

## Identitas dan konten

Cormorant Garamond 300 untuk judul/editorial, DM Sans untuk informasi dan kontrol, logo asli serta token warna Estara tetap digunakan. Foto masih ilustrasi; kredit tersedia dalam docs/asset-credits.md. Kontrol kredit footer dihapus sesuai anotasi. Logo raster ditampilkan lewat filter SVG transparansi agar tidak muncul kotak putih di atas foto.

Konten tentang perjalanan wisuda mempertahankan arah Estara. Nama dan ulasan dummy disiapkan atas permintaan pengguna dan belum merupakan testimoni asli. Tidak ada klaim tim atau penghargaan rekaan. Karena font, foto, panjang teks dan identitas berbeda, hasil ini tidak dinyatakan identik per piksel dengan Adovasio.

## Motion dan implementasi

GSAP ScrollTrigger menangani parallax, pergantian latar, panel melebar dan reveal footer. SplitText menangani mask per baris dan mengukur ulang setelah perubahan ukuran/font. Rotasi judul berhenti ketika tidak terlihat atau tab tersembunyi. Listener, observer dan context dibersihkan saat unmount.

Menu native dialog mempertahankan blur, penguncian scroll, Escape dan fokus keyboard. Tautan Index memakai transisi route yang sudah ada. Reduced motion melewati gerakan GSAP dan menampilkan konten langsung; transisi CSS dipersingkat oleh aturan global. Desktop dan mobile memakai proporsi kolase terpisah, dengan margin teks 30 px dan 15 px.

## Revisi animasi foto dan jarak

Tiga belas pembungkus foto (dua kolase, dua profil, satu latar) mendapat reveal mask dari bawah dan zoom halus saat masuk viewport. Mask terpisah dari parallax; clip dan transform entrance dibersihkan saat selesai. Timeline diisi sebelum ScrollTrigger dibuat agar aman saat halaman dimuat pada posisi scroll yang sudah melewati trigger.

Pergantian latar memakai crossfade yang selesai dalam 0,6 detik meskipun scroll berhenti, bukan clip yang mengekspos potongan foto lama. Layer pertama transparan penuh setelah pergantian. Review mendapat tambahan ruang 200 px desktop dan 120 px mobile. Mask judul mendapat ruang descender 0,22 em untuk g/y.
