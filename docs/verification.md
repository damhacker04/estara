# Pemeriksaan fondasi desain

Pemeriksaan lokal 14 Oktober 2026:

- TypeScript, ESLint, Prettier, dan production build berhasil.
- Hero diperiksa pada desktop 1413 × 871 dan mobile 390 × 844.
- Tidak ditemukan overflow horizontal halaman atau gambar gagal dimuat pada viewport mobile.
- Mode horizontal/gelombang dan tombol jeda berfungsi.
- Panel About, Contact, preview foto, serta penutupan dialog dengan Escape diperiksa.
- Tautan Contact mengarah ke Instagram Estara.
- Navigasi keyboard ke foto menampilkan foto yang difokuskan; Enter membuka preview.
- Console browser tidak mencatat warning/error selama pemeriksaan akhir.

Preferensi reduced motion ditangani dalam kode, tetapi belum diuji dengan emulasi preferensi sistem. Animasi dan tipografi masih memerlukan review visual pemilik proyek terhadap referensi Sofia; pemeriksaan ini tidak menyatakan kesamaan 100%.

## Design study 02 — rekaman video

- Rekaman dianalisis melalui contact sheet dan frame pada fase intro, pembukaan album, grid, penutupan, serta distorsi lensa.
- Browser menampilkan renderer WebGL aktif. Pergantian mode memperlihatkan kurva lensa dan pemisahan kanal warna.
- Intro sampai pilihan suara, masuk tanpa suara, album editorial, GRID, CLOSE, dan Escape diperiksa.
- Drag pada galeri tidak membuka album secara tidak sengaja.
- Grid mobile 390 × 844 tidak memiliki overflow horizontal; tidak ada gambar gagal dimuat.
- Console browser tidak mencatat warning/error pada rangkaian QA.
- Suara opt-in tersedia, tetapi kualitas audio belum diverifikasi dengan pendengaran. Aksen suara orisinal, bukan salinan audio referensi.
- Reduced motion dan fallback WebGL ditangani dalam kode; emulasi preferensi sistem/context loss belum diuji di browser.

Preview lokal sengaja dibiarkan berjalan untuk sesi anotasi pengguna. Deployment produksi tetap ditunda.

## Design study 03 — hover, putaran, slider, logo

- Logo tengah diperiksa dari screenshot transisi: artwork menampilkan Estara, huruf kecil, ligature, dan bintang sesuai aset asli; tanda kurung dihapus.
- Hover diperiksa secara visual: satu foto menerima sorotan putih dan pemisahan warna; renderer WebGL aktif.
- Scroll di area kosong bawah galeri tetap menggerakkan strip dan menghasilkan bloom.
- Change Animation mengembalikan transform galeri ke posisi awal setelah putaran (hasil QA: -1079,66 px sebelum/sesudah, nilai slider 881 sebelum/sesudah).
- Slider menerima klik tengah (sekitar 50%), drag, serta Home/End; End mencapai nilai 1000/foto terakhir setelah animasi mereda.
- Mobile 390 × 844: lebar dokumen 390 px, slider tetap berada di viewport dan logo tidak bertabrakan dengan kontrol utama.
- Console browser tidak mencatat warning/error pada rangkaian pemeriksaan.

Efek mengikuti rekaman baru secara visual; belum ada klaim kesamaan shader atau timing sumber secara identik.

## Design study 04 — revisi tujuh anotasi hero

- Caption, label study/ilustrasi, tombol suara dan play/pause tidak lagi ada dalam hero.
- Artwork terpisah E / s / ta / ra; ta di kiri bawah dan ra di kanan bawah.
- Screenshot saat tombol mode ditekan menunjukkan cekung dan cembung sesuai mode baru.
- Tiga belas tombol penanda menggantikan input range. Klik posisi tengah dan Enter pada posisi terakhir memindahkan galeri serta penanda aktif.
- Posisi easing diselesaikan secara tepat di batas loop agar penanda pertama tidak tertahan pada posisi terakhir.
- Mobile 390 × 844: lebar dokumen 390 px, tidak ada gambar gagal dimuat, posisi huruf bawah tetap di dalam layar.

- Pengujian ulang sesudah perbaikan batas loop: klik penanda 13 lalu 1 mengaktifkan penanda yang tepat; console tanpa warning/error. Typecheck, lint, format, dan production build berhasil.
