# Hero motion — design study 01

## Teramati dari referensi

Sofia menampilkan galeri horizontal yang berpindah kontinu, tombol Change Animation, dan canvas. Font/posisi huruf diperiksa melalui computed styles DOM. Referensi tidak diekstrak source code atau shader-nya. Screenshot dan interaksi belum cukup untuk menjamin kesamaan easing/shader 100%.

## Implementasi awal Estara

- Entrance: huruf fade/translate 24px, durasi 1.15 detik; galeri terbuka dari tengah dengan clip-path selama 1.4 detik.
- Ribbon: loop horizontal 23 px/detik dengan tiga kelompok foto berulang.
- Wave: kartu bergeser vertikal menggunakan sinus (amplitudo 34px) dan rotasi maksimal 2.8 derajat.
- Input: drag/swipe, wheel dan panah; smoothing 0.09 per ticker.
- Pause: tombol eksplisit, hover, fokus keyboard, dialog aktif, tab tidak terlihat.
- Reduced motion: tidak ada entrance, autoplay, atau wave; navigasi galeri manual tetap tersedia.
- GSAP context, ticker, ResizeObserver, dan event listeners dibersihkan saat lifecycle berubah/unmount.

Nilai dapat ditinjau kembali setelah anotasi pengguna berikutnya. WebGL belum ditambahkan pada fondasi ringan ini.
