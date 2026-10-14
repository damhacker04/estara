# Hero motion — design study 03

## Urutan pengalaman

1. Intro: lima foto tersebar, durasi muncul 1,1 detik dengan stagger 0,28 detik. Persentase menunggu pemuatan aset sebelum mencapai 100%. Fade mengantar pilihan suara.
2. Pilihan masuk: tanpa suara secara default. AudioContext hanya dibuka setelah opt-in, dengan kontrol SOUND.
3. Wordmark: Potongan artwork logo E / s / t / ara bergabung di tengah lalu menuju posisi hero selama 1,1 detik. Galeri dan penanda muncul menyusul.
4. Galeri: tiga kelompok foto, diam secara default (autoplay opsional 23 px/detik), input drag/wheel/panah dengan smoothing 0,09. WebGL memakai mesh 32 segmen per foto; kurva lensa dan pergeseran RGB mengikuti kecepatan input. Tombol mode menjalankan satu putaran penuh selama 1,05 detik dengan kurva, bloom, dan pemisahan RGB, kemudian kembali ke fase awal. Efek memudar dengan easing setelah putaran. Hover memberi spotlight pada foto di bawah pointer; scroll di seluruh hero menggerakkan galeri dan memicu bloom.
5. Album: posisi foto yang diklik menjadi titik awal. Foto membentuk tumpukan selama 0,55 detik sebelum menyebar ke layout editorial selama 0,95 detik.
6. Grid: GSAP Flip memindahkan ukuran dan posisi kartu dengan durasi 1,05 detik, stagger 0,035 detik. CLOSE/Escape memudarkan album lalu mengulang transisi wordmark.
7. Bar penanda bawah adalah input range nyata: klik, drag/touch, tombol panah, Home/End mengubah posisi galeri. Penanda aktif mengikuti posisi.

## Aksesibilitas dan lifecycle

- Tombol jeda, kontrol suara, keyboard, dan native modal dialog tersedia.
- Reduced motion melewati entrance, autoplay, distorsi, dan transisi layout panjang; navigasi manual tetap tersedia.
- Jika WebGL tidak tersedia atau kehilangan context, foto DOM menjadi fallback.
- Texture, shader, buffer, GSAP context/timeline, ticker, ResizeObserver, listener, dan AudioContext dibersihkan saat tidak diperlukan.

Shader dan suara ditulis untuk Estara. Ini rekonstruksi berdasarkan rekaman, bukan hasil ekstraksi source referensi. Font berlisensi dan foto final belum tersedia; kesamaan 100% belum diklaim.
