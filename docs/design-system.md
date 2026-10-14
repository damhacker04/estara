# Design direction

White/off-white: #F7F7F8. Ink: #37343B. Lavender: #E5E0ED. Muted: #79717F. Lines: #BBB5C1.

Hero mengikuti struktur spasial Sofia: navigasi kecil atas-tengah, huruf tersebar, sudut bingkai luar/dalam, galeri foto horizontal pada tengah layar, tombol mode, kelompok huruf ta di bawah-kiri dan penanda di bawah-tengah.

Wordmark memakai artwork logo asli dalam empat jendela SVG yang bersebelahan: E / s / ta / ra. Saat bergabung, potongan membentuk Estara sesuai logo, termasuk ornamen bintang dan sambungan huruf. Tidak ada tanda kurung atau perubahan menjadi huruf kapital semua. Ini penyajian aset JPG asli melalui SVG, bukan font baru atau vector tracing. Foto wisuda menggantikan subjek referensi. Warna mempertahankan arah Estara, bukan warna krem Sofia.

Pasangan font Estara yang disepakati: Cormorant Garamond untuk bagian ekspresif, DM Sans untuk informasi dan kontrol. Ini pilihan identitas Estara, bukan upaya menyamakan font referensi.

- Caption hero mobile: Cormorant Garamond 500, 21–23 px, line-height 1.25.
- Judul album: Cormorant Garamond 500, sentence case; 28 px pada mobile.
- Navigasi besar INDEX / ABOUT / CONTACT: Cormorant Garamond 300.
- Menu, close, Kembali dan kontrol album: DM Sans 500.
- Deskripsi, nilai INFO, footer dan nomor foto mobile: DM Sans 400. Label INFO memakai 500; line-height deskripsi 1.55.
- Font dimuat dari paket lokal @fontsource; bobot 500 Cormorant Garamond dan 400 DM Sans dimuat secara eksplisit. Logo tetap artwork asli.

File font berlisensi nantinya ditempatkan dalam public/fonts/licensed dan didaftarkan melalui next/font/local atau @font-face. Folder tersebut diabaikan Git secara default; izin distribusi perlu dipastikan sebelum font masuk repository/deployment.

Foto contoh harus diganti karya Estara saat konten resmi tersedia. Rasio galeri, jarak, font dan intensitas gerak bisa diubah tanpa menyentuh alur bisnis.
