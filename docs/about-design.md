# About Estara — study 13

Halaman `/about` mengikuti susunan dan gerakan referensi https://www.adovasio.it/about secara lebih dekat setelah review rekaman `20261014-1001-22.9019368.mp4` (85,37 detik). Navigasi bab mengambang di bawah dihapus sesuai anotasi terbaru.

## Susunan visual

- Logo Estara di tengah header, kontrol menu di kanan, judul dua baris “Crafted With” dan kata berganti Love / Feeling / Authenticity.
- Kolase pembuka lima foto bertumpuk, masing-masing memiliki kecepatan parallax berbeda. Ukuran dan posisi desktop/mobile diukur dari referensi.
- Headline kecil dan paragraf serif besar di tengah dengan ruang kosong yang lapang.
- Banner foto hitam putih tinggi dengan judul lima baris vertikal.
- Dua bagian cerita: foto di kiri, teks di kanan pada desktop; foto di atas teks pada mobile.
- Latar foto sticky dengan panel teks yang melebar saat scroll, lalu perpindahan ke foto berikutnya.
- Carousel tiga cerita: foto baru masuk dari kanan atas, foto lama bergerak ke kiri bawah dan membesar; teks keluar/masuk melalui mask per baris. Klik bidang cerita, titik, atau panah keyboard untuk mengganti slide. Tanpa autoplay.
- Pernyataan penutup, kolase lima foto kedua, tiga kata karakter Estara, dan footer dengan efek reveal saat scroll.

## Identitas dan konten

Cormorant Garamond 300 untuk judul/editorial, DM Sans untuk informasi dan kontrol, logo asli serta token warna Estara tetap digunakan. Foto masih ilustrasi dengan kredit di footer. Logo raster ditampilkan lewat filter SVG transparansi agar tidak muncul kotak putih di atas foto.

Konten tentang perjalanan wisuda mempertahankan arah Estara. Tidak ada profil tim, testimoni pelanggan, daftar penghargaan, atau klaim layanan rekaan. Karena font, foto, panjang teks dan identitas berbeda, hasil ini tidak dinyatakan identik per piksel dengan Adovasio.

## Motion dan implementasi

GSAP ScrollTrigger menangani parallax, pergantian latar, panel melebar dan reveal footer. SplitText menangani mask per baris dan mengukur ulang setelah perubahan ukuran/font. Rotasi judul berhenti ketika tidak terlihat atau tab tersembunyi. Listener, observer dan context dibersihkan saat unmount.

Menu native dialog mempertahankan blur, penguncian scroll, Escape dan fokus keyboard. Tautan Index memakai transisi route yang sudah ada. Reduced motion melewati gerakan GSAP dan menampilkan konten langsung; transisi CSS dipersingkat oleh aturan global. Desktop dan mobile memakai proporsi kolase terpisah, dengan margin teks 30 px dan 15 px.
