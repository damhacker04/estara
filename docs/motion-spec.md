# Hero motion — design study 06

## Urutan pengalaman

1. Intro: lima foto tersebar, durasi muncul 1,1 detik dengan stagger 0,28 detik. Persentase menunggu pemuatan aset sebelum mencapai 100%. Fade mengantar pilihan suara.
2. Pilihan masuk: tanpa suara secara default. AudioContext hanya dibuka setelah opt-in pada intro.
3. Wordmark: Potongan artwork logo E / s / ta / ra (ta di kiri bawah, ra di kanan bawah) bergabung di tengah lalu menuju posisi hero selama 1,1 detik. Galeri dan penanda muncul menyusul.
4. Galeri: tiga kelompok foto, diam tanpa input; tidak ada autoplay, input drag/wheel/panah dengan smoothing 0,09. WebGL memakai mesh 32 segmen per foto; kurva lensa dan pergeseran RGB mengikuti kecepatan input. Tombol mode menjalankan satu putaran penuh selama 1,05 detik dengan kurva, bloom, dan pemisahan RGB, kemudian kembali ke fase awal. Arah kurva mengikuti mode baru baik selama putaran tombol maupun scroll. Efek memudar dengan easing setelah putaran. Hover memberi spotlight pada foto di bawah pointer; scroll di seluruh hero menggerakkan galeri dan memicu bloom.
5. Album: posisi foto yang diklik menjadi titik awal. Foto membentuk tumpukan selama 0,55 detik sebelum menyebar ke layout editorial selama 0,95 detik.
6. Grid: GSAP Flip memindahkan ukuran dan posisi kartu dengan durasi 1,05 detik, stagger 0,035 detik. CLOSE/Escape memulai wordmark di balik album yang memudar; galeri baru tampil setelah wordmark. Timeline hero dibuat di luar context GSAP album.
7. Zoom foto: membesar dari rect foto ke ukuran yang menutupi viewport dalam 0,95 detik; pointer mengubah pan dengan smoothing 0,65 detik. CLOSE/Escape mengecilkan ke rect semula dalam 0,75 detik; scroll album dan fokus dipertahankan.
8. Tiga belas penanda bawah adalah tombol terpisah: klik/tap atau fokus Tab lalu Enter/Space memilih posisi. Tidak ada input range atau bingkai scrollbar. Penanda aktif mengikuti posisi.

## Aksesibilitas dan lifecycle

- Keyboard, tombol penanda semantik, dan native modal dialog tersedia. Caption, label study, tombol suara dan play/pause tidak ditampilkan di hero.
- Reduced motion melewati entrance, distorsi, dan transisi layout panjang; navigasi manual tetap tersedia.
- Jika WebGL tidak tersedia atau kehilangan context, foto DOM menjadi fallback.
- Texture, shader, buffer, GSAP context/timeline, ticker, ResizeObserver, listener, dan AudioContext dibersihkan saat tidak diperlukan.

Shader dan suara ditulis untuk Estara. Ini rekonstruksi berdasarkan rekaman, bukan hasil ekstraksi source referensi. Font berlisensi dan foto final belum tersedia; kesamaan 100% belum diklaim.

Audio memakai dua burst noise terfilter untuk rana; scroll memakai burst pendek dengan jeda minimum 55 ms. Tidak ada audio sebelum opt-in. INFO dalam album adalah contoh format pengguna, bukan EXIF terverifikasi.
