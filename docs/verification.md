# Pemeriksaan fondasi desain

## Design study 12 — About editorial

- Route `/about` dapat dibuka langsung, melalui tautan desktop, dan menu mobile. About → Index memulihkan galeri tanpa mengulang intro setelah intro pernah diselesaikan pada sesi navigasi tersebut.
- Desktop 1280 × 720 dan 1651 × 871: judul berganti kata, kolase tiga foto, banner penuh, cerita dua kolom, dan carousel diperiksa di browser.
- Mobile 384 × 824 dan 430 × 932: satu kolom, judul dan kolase tidak overflow horizontal, menu blur, navigasi ke Contact, dan footer diperiksa. Cormorant Garamond terkonfirmasi pada judul melalui computed styles. Escape menutup menu dan mengembalikan scroll; browser tidak mencatat error.
- Pergantian carousel memperbarui foto, judul, isi dan hitungan; pemilihan bagian menggulir ke target dan memperbarui indikator aktif.
- Initial render animasi kata diperbaiki agar putaran tidak meninggalkan kata pertama di bawah mask. Overlay menu tidak lagi menghalangi tautan logo; menu mengunci scroll halaman selama terbuka.
- Typecheck, lint, format check dan production build lolos. Reduced motion ditangani dalam kode, belum diuji lewat perubahan preferensi sistem. Foto masih berupa ilustrasi dan kredit tersedia pada footer.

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

## Design study 06 — intro, album, zoom dan suara kamera

- Dua video baru dianalisis pada frame pembesaran/pan/kembali dan penutupan album.
- Ukuran teks/tombol pembuka dan Change Animation dibandingkan dengan computed styles referensi; file font referensi tidak diambil.
- Hover isi lavender pada pilihan suara terlihat; pilihan tanpa suara memiliki underline hover/fokus.
- Album menampilkan judul ekstra tebal, INFO, nomor [001], dan satu kapsul CHANGE VIEW / CLOSE. Label SESI, ilustrasi dan kredit album sudah dihapus.
- CHANGE VIEW mengubah layout menjadi grid. Foto dari layout editorial dan grid mobile dapat diperbesar, dipan, dan dikembalikan; Escape zoom tidak menutup album induknya.
- Rangkaian screenshot CLOSE setelah pemisahan context GSAP menunjukkan logo utuh sebelum huruf menyebar dan galeri kembali, tanpa kilatan strip lama.
- Mobile 390 × 844 diperiksa untuk layout editorial, grid dan zoom; lebar dokumen 390 px.
- Jalur masuk dengan/tanpa suara diuji. Audio sintetis diubah dari nada menjadi burst mekanis rana/roda kamera dengan throttle 55 ms; kualitas bunyi belum dinilai melalui pendengaran.
- Warning ukuran gambar selama pembesaran ditangani dengan sizes sesuai rasio viewport; dua foto awal album dimuat eager.

## Design study 07 — revisi mobile

- Album 430 × 932: caption di atas foto, margin 20 px, foto 390 px satu kolom; kapsul bawah tidak tampil.
- Album 320 × 740: lebar dokumen 320 px, foto 280 px tanpa overflow horizontal.
- Menu → INDEX memperlihatkan wordmark Estara sebelum galeri kembali.
- Resize saat menu terbuka memulihkan interaksi desktop. CHANGE VIEW desktop masih berganti menjadi grid dengan ikon tiga lingkaran; kembali ke mobile memulihkan satu kolom meski state grid aktif.
- Pembesaran foto mobile masih membuka dialog foto tersendiri.
- Pilihan intro berjarak 28 px. Fill diubah menjadi bidang rata yang naik dari bawah.
- Burst klik dipersingkat dari 155 ms menjadi 73 ms dan gain diturunkan. Kualitas bunyi belum dinilai melalui pendengaran.
- Typecheck, lint, format dan production build berhasil. Reduced motion ditangani dalam kode, belum diuji dengan perubahan preferensi sistem.

## Design study 08 — navigasi mobile

- Hero mobile 384 × 824 dan 430 × 932 menampilkan menu dan caption; navbar inline, Change Animation, penanda posisi serta kontrol panah tidak tampil.
- ABOUT dan CONTACT dari menu membuka panel yang sesuai. CONTACT dari album menutup album dan membuka panel kontak.
- Escape pada menu album hanya menutup menu; album tetap terbuka. Dialog native menjaga fokus di dalam menu.
- Resize menu terbuka ke 1440 × 900 menutup dialog menu, memulihkan navbar desktop, tombol mode, dan penanda posisi; caption mobile tersembunyi.
- Typecheck, lint, format dan production build berhasil.

## Design study 10 — transisi album mobile

- Rekaman 11,37 detik diperiksa lewat frame pembukaan dengan interval 0,2 detik.
- Mobile 384 × 824: tumpukan foto terlihat di posisi foto asal, lalu melebar ke satu kolom; semua transform foto selesai pada skala 1 dan translasi 0, scroll kembali auto.
- Tombol Kembali berada di tengah setelah foto [012]. Klik dari dasar album memperlihatkan logo Estara dan mengembalikan galeri.
- Desktop 1440 × 900 tetap menampilkan kontrol CHANGE VIEW / CLOSE; Kembali tidak tampil.
- Console tanpa warning/error pada pengujian. Typecheck, lint, format dan production build lolos. Reduced motion tetap melewati animasi pembukaan.

## Design study 11 — pasangan font Estara

- Pada mobile 384 × 824, computed styles memastikan caption Cormorant Garamond 500 (21,12 px), menu DM Sans 500 (15 px), judul album Cormorant Garamond 500 (28 px), dan isi DM Sans 400 (16 px, line-height 24,8 px).
- Judul album menggunakan sentence case. Caption, judul, deskripsi dan footer diperiksa secara visual; lebar dokumen tetap 384 px tanpa overflow horizontal.
- Font yang dibutuhkan dimuat lokal melalui @fontsource. Typecheck, lint, format dan production build lolos.

## Design study 13 — komposisi dan motion referensi About

- Rekaman 85,37 detik ditinjau melalui frame setiap empat detik; posisi dan ukuran elemen dibandingkan dengan halaman referensi langsung pada desktop 1651 × 871 serta mobile 430 × 932.
- Navigasi bab bawah dihapus, termasuk state, observer dan CSS yang hanya dipakai navigasi tersebut.
- Desktop 1651 × 871: kolase lima lapis, banner judul vertikal, kedua foto cerita di kiri, panel melebar, pergantian latar, foto carousel keluar ke kiri, kolase penutup dan footer diperiksa. Setelah reload, panel mencapai width 100% dan clip latar kedua mencapai inset(0%).
- Mobile 384 × 824 dan 430 × 932: judul, kolase, footer, menu dan carousel diperiksa. Tidak ada overflow horizontal atau gambar gagal dimuat. Foto carousel diberi jarak 20 px di atas teks agar tidak menimpa baris pertama.
- Tombol titik dan ArrowRight mengganti cerita, foto dan status aria-pressed. Mask teks keluar/masuk mengikuti pergantian cerita.
- Escape menutup menu; body overflow kembali normal. Contact menutup menu lalu memindahkan fokus ke footer. Menu native menahan fokus selama terbuka.
- Typecheck, lint, format check dan production build lolos. Reduced motion dipertahankan dalam kode; preferensi sistem belum diubah untuk pengujian.
- Font, logo, isi dan foto tetap Estara/ilustrasi yang tersedia. Pemeriksaan ini tidak menyatakan kesamaan per piksel dengan Adovasio.

## Design study 14 — anotasi foto, header dan review

- Rekaman 10,7 detik diperiksa pada frame 0–10 detik serta frame detail 8,1 detik: strip foto lama muncul pada pergantian latar dengan clip. Pergantian diganti crossfade 0,6 detik yang terus selesai ketika scroll berhenti. Setelah perpindahan, opacity foto pertama 0 dan foto kedua 1, tanpa clip horizontal.
- Dua kolase (10 foto), dua foto cerita dan latar besar memakai mask entrance terpisah dari parallax. Kelima mask kolase pertama dan transform entrance gambar bersih setelah selesai.
- Trigger entrance dipertahankan sampai unmount dengan toggleActions play/none, sehingga refresh pada posisi scroll lama tidak memodifikasi koleksi trigger ketika GSAP sedang menghitungnya. Reload pada tengah halaman berhasil setelah perbaikan.
- Header menggunakan gaya navigasi desktop dan komponen menu mobile Index; logo header, strip tiga kata dan kontrol kredit footer dihapus. Kredit aset tetap ada dalam dokumentasi.
- Review memakai tiga nama/ulasan dummy atas permintaan pengguna, dengan penanda contoh. Jarak atas review ditambah 200 px desktop / 120 px mobile.
- Mask judul diberi ruang descender dan kolase dijauhkan sesuai ruang tersebut agar huruf g tidak tertutup foto.
- Desktop 1651 × 871 dan mobile 384 × 824 diperiksa: jarak awal foto review sekitar 166 px / 150 px dari awal section, jarak foto-teks mobile 20 px, dan tidak ada overflow horizontal. Menu mobile Contact menutup dialog, memulihkan scroll, dan memberi fokus pada footer.
- Typecheck, lint, format check dan production build lolos. Reduced motion tetap ditangani dalam kode; preferensi sistem belum diubah untuk pengujian.

## Design study 15 — one-page dan proporsi mobile

- Index, About dan Contact disusun dalam `/`; `/about` menjadi redirect `/#about`. Explore dan navigasi memakai anchor dengan fokus tujuan.
- Galeri hero menerima wheel horizontal atau Shift+wheel; wheel vertikal tetap menggulir dokumen. Drag touch memiliki penguncian arah 5 px dan gain 1,65, dengan easing mobile lebih cepat.
- Mobile menggunakan kartu DOM rasio 2:3, tanpa distorsi lensa. Canvas desktop diselaraskan dengan ukuran render dan memakai sudut membulat melalui shader. Semua wrapper foto memakai token radius 8–16 px.
- Dua kolase About diganti deretan portrait 2:3 dengan loop horizontal, tombol jeda, dan fallback gulir manual untuk reduced motion.
- Mask SplitText diberi ruang tambahan untuk ascender/descender dan overflow visible setelah entrance; pergantian kata menyiapkan posisi awal sebelum menampilkan kata berikutnya.
- Intro mobile mempertahankan lima foto kecil tersebar, persentase di atas dan kontrol masuk di bawah setelah loading, sesuai referensi. Body dikunci selama intro.
- Preview browser diperiksa pada 430 × 932, 390 × 650 dan 1651 × 871. Foto hero mobile terukur 193,5 × 290,25 px; wheel vertikal di galeri mengubah scroll dokumen, wheel horizontal mengubah posisi strip. Explore mencapai #about.
- Pengujian ini memakai viewport browser desktop, bukan Safari pada iPhone fisik. Gesture touch dan reduced motion ditangani dalam kode, belum diverifikasi di perangkat fisik.
- Reload desktop mengaktifkan renderer WebGL; tinggi canvas dan hero sama (871,33 px). Radius shader diperiksa secara visual. Endpoint lama `/about` mengembalikan HTTP 307 ke `/#about`.
- Typecheck, lint, format check, production build dan git diff check lolos.

## Design study 16 — pembuka, logo dan footer mobile

- Video pengguna berdurasi 15,63 detik diperiksa melalui sembilan frame: setelah intro, halaman langsung berpindah ke About. Pembuka sebelumnya menjalankan hash URL; sekarang hash awal dibersihkan, scroll restoration dikendalikan selama intro, dan posisi selalu kembali ke hero. Anchor tetap bekerja setelah pembuka selesai.
- Mobile 430 × 932 dari URL #about dan reload setelah #contact masuk otomatis tanpa gate suara, berakhir pada URL / dan scrollY 0. Desktop tetap menyediakan pilihan suara. Audio juga diabaikan ketika viewport mobile.
- Penyebab logo bertumpuk terukur pada perubahan lebar setelah scrollbar muncul: E dan s sebelumnya saling menimpa sekitar 6,4 px. Gutter scrollbar distabilkan dan scroll lock dilepas sebelum entrance; ukuran huruf diukur pada koordinat hero. Jarak optik E–s kini 6,48 px; potongan s–ta–ra menyambung tanpa overlap. Frame pembuka direkam dan diperiksa secara visual.
- Tombol Jeda galeri dihapus pada kedua deretan portrait; reduced motion tetap mematikan autoplay.
- Footer mobile tidak memiliki transform sebelum maupun setelah scroll ke atas. Tingginya terukur sekitar 434 px, sebelumnya minimum 600 px; ruang copyright 32 px dan jarak dari portrait penutup 40 px. Gerakan horizontal portrait tetap dipertahankan.
- Explore memakai fill gelap dari bawah pada hover/focus-visible; fokus keyboard terverifikasi dengan fill penuh dan teks terang.
- Typecheck, lint, format check, production build dan git diff check lolos. Pengujian mobile memakai viewport browser, bukan perangkat iPhone fisik.

## Design study 17 — autoplay, lensa mobile dan framing foto

- Galeri hero berjalan otomatis 22 px/detik pada desktop dan mobile. Hover pada kartu menghentikan posisi tanpa sisa easing; galeri kembali berjalan ketika kursor keluar. Sampel desktop tetap pada -563,399 px selama hover dan bergerak setelah kursor keluar; mobile tetap pada -829,937 px selama hover dan kembali bergerak setelah keluar.
- Input horizontal tetap menggerakkan galeri dengan efek lensa, termasuk mobile. Wheel vertikal di galeri mengubah scroll halaman dari 0 menjadi 932 px; posisi strip tetap ketika galeri berada di luar viewport.
- WebGL mobile diaktifkan kembali. Canvas memakai tinggi hero aktual: pada viewport 390 × 650, hero dan canvas sama-sama 700 px, sehingga tidak terkompresi ke tinggi layar. Kartu dasar tetap memiliki rasio 2:3; tidak ada overflow horizontal.
- Foto pada bagian Pengalaman mobile ditampilkan berurutan dengan teks, tanpa sticky crop dan dissolve. Foto pertama menggunakan rasio asli 1000:1503 dan foto kelompok 3:2, dengan object-fit contain. Pada viewport 430 × 932, foto kelompok berukuran sekitar 384,67 × 256,44 px dan keempat wajah terlihat utuh. Tampilan desktop mempertahankan pergantian latar sebelumnya.
- Autoplay dijeda saat drag, fokus keyboard pada foto, dialog terbuka, tab tersembunyi, atau galeri keluar viewport; input manual memberi jeda 1,4 detik sebelum autoplay boleh berlanjut. Reduced motion menonaktifkan autoplay dan renderer lensa; jalur ini diperiksa dalam kode, preferensi sistem tidak diubah.
- Typecheck, lint, format check, production build dan git diff check lolos. Pengujian mobile memakai viewport browser, bukan Safari pada iPhone fisik.

## Design study 18 — splash screen sebelum hydration

- Foto intro sekarang tersembunyi melalui CSS pada HTML awal (opacity 0 dan visibility hidden). GSAP menggunakan fromTo dengan autoAlpha 0 ke 1 serta target scale/y eksplisit, sehingga tidak mengambil kondisi tersembunyi CSS sebagai tujuan animasi.
- Build produksi lokal diuji dengan salinan HTML hasil build tanpa script, di luar repository. Kelima gambar selesai dimuat tetapi computed opacity tetap 0 dan visibility hidden; foto tidak tampil sebelum hydration.
- Dua puluh empat sampel pembukaan desktop selama sekitar empat detik memperlihatkan opacity masuk bertahap hingga 1 tanpa reset ke 0 selama entrance, kemudian fade-out normal sebelum pilihan suara. START WITHOUT SOUND melanjutkan ke hero, scrollY 0, dan scroll lock terlepas.
- Viewport mobile 430 × 932 tetap masuk otomatis tanpa gate suara dan berakhir di hero dengan scrollY 0. Tidak ada error console pada build produksi lokal. Reduced motion mempertahankan durasi dan stagger 0 di kode; preferensi sistem tidak diubah dalam pengujian ini.
- Typecheck, lint, format check, production build dan git diff check lolos. Perubahan dikerjakan pada dev tanpa commit, push, atau deployment Vercel.

## Design study 19 — kontrol review mobile dan WhatsApp

- Review mobile memiliki tombol sebelumnya/berikutnya berbentuk lingkaran 44 px di kedua sisi indikator. Fill hitam digunakan saat ditekan, hover, atau fokus keyboard; kontrol klik besar desktop tetap tersedia khusus desktop.
- Tombol booking berbentuk kapsul hitam dengan logo WhatsApp dan teks Booking sekarang muncul setelah hero dilewati. Tombol disembunyikan selama intro, album, dan dialog terbuka; posisi memperhitungkan safe area layar.
- Link mengarah ke 6281282494477 dengan pesan persis: Halo Estara, info pricelist nya dong kak! Nomor dan pesan dapat diubah di src/config/site.ts. Pengujian hanya memeriksa href; tidak mengirim pesan WhatsApp.
- Browser mobile 430 x 932: next berpindah ke review 2, previous kembali ke 1, previous dari 1 berputar ke 3, dan indikator dapat memilih review 1. Tampilan fill hitam diperiksa secara visual. Pada lebar 320 px, semua target kontrol berukuran 44 px dan tidak ada overflow horizontal.
- Desktop 1651 x 871: panah mobile tersembunyi, kontrol next desktop tetap berpindah ke review 2. Tombol booking tidak tampil di hero dan tampil setelah scroll ke review. Tidak ada error console selama pengujian. Mobile diuji melalui viewport browser, bukan perangkat fisik.
- Typecheck, lint dan production build lolos. Perubahan dilakukan pada dev tanpa commit atau push.

## Booking — transisi keluar

- Kapsul tetap terpasang saat tersembunyi agar exit dapat memudarkan opacity ke 0 dan menggeser turun 8 px selama 250 ms, lalu menyembunyikan visibility. Entrance tetap 300 ms ease-out dari 8 px. Transisi dapat berbalik saat arah scroll berubah.
- Saat exit dimulai, inert, aria-hidden dan pointer-events none menonaktifkan interaksi. Reduced motion menghapus jeda visibility; dialog terbuka juga memakai fade-out.
- Sampel DOM desktop menunjukkan opacity turun bertahap dari 1 ke 0 sebelum visibility hidden. Sampel mobile 430 x 932 menunjukkan penurunan bertahap dan inert aktif sejak exit dimulai. Typecheck, lint, format check, production build dan git diff check lolos; tanpa commit atau push.

## Design study 20 — logo kampus sebelum footer

- Sesuai koreksi penanda pengguna, deretan foto penutup setelah Untuk hari ini. Untuk nanti. diganti section Cerita dari berbagai kampus, dengan subjudul Beragam almamater, satu momen yang berarti. Carousel ulasan beserta kontrol mobile dikembalikan. Urutan akhir: ulasan, pesan penutup, logo kampus, footer.
- Lima logo dari pengguna tampil hitam putih melalui CSS grayscale, tanpa kotak/border: PTIQ, IIQ, UBL, UNINDRA, UIN Jakarta. Deretan logo berjalan horizontal pada desktop dan mobile dengan dua grup identik untuk loop 60 detik desktop dan 30 detik mobile (dua kali lebih cepat daripada sebelumnya). Grup duplikat disembunyikan dari pembaca layar; nama institusi hanya tersedia sebagai alt text, tanpa label di bawah logo.
- Semua aset WebP mempunyai alpha, maksimal 600 px, total sekitar 236 KiB. PTIQ, UNINDRA dan UIN mempertahankan alpha asli; IIQ dan UBL dibersihkan dengan imagegen bawaan. Sumber dan prompt edit dicatat di asset-credits.md.
- Pemeriksaan browser pada 1413 x 871, 430 x 932 dan 320 x 740: semua logo berhasil dimuat, object-fit contain menjaga bentuk utuh, dan lebar 320 tidak memiliki overflow horizontal. Ulasan tetap diberi penanda contoh/dummy. Tidak ada error console saat pemeriksaan.
- Judul/subjudul memakai reveal teks yang sama dengan bagian About; deretan logo memakai fade dan gerakan naik 25 px saat masuk viewport. Sampel mobile menunjukkan opacity 0 sebelum masuk, 0,6705 selama masuk, lalu 1. Transform track berubah dari -628,13 ke -817,485 px; desktop juga bergerak dan kedua grup memiliki lebar identik. Hover tidak menjeda loop sesuai anotasi terbaru. Reduced motion menggunakan grid statis tanpa duplikasi atau reveal; fallback ini diperiksa pada kode, preferensi sistem tidak diubah. Typecheck, lint, format check, production build dan git diff check lolos. Pekerjaan berada di dev, tanpa commit, push atau deployment.

- Koreksi alignment kampus: selector khusus title/subtitle menghindari reset margin umum About sehingga margin auto mobile bekerja. Pada viewport 430 px, pusat judul dan subjudul sama dengan pusat section (207,33 px setelah gutter). Padding penutup dikosongkan dan jarak menuju kampus menjadi 96 px desktop / 64 px mobile; pengukuran judul setelah mask sekitar 91 / 61 px. Loop berstatus running ketika wrapper benar-benar hover.

- Komposisi mobile diperbarui menjadi 2,5 slot logo per lebar area: setiap slot 40cqw, satu grup lima logo 200cqw, dengan offset awal -10cqw. Saat satu slot tepat di tengah, slot tetangga terlihat sekitar tiga perempat; komposisi terus berubah mengikuti marquee. Pada lebar 430 dan 320 px rasio terukur sekitar 2,5 tanpa overflow halaman. Desktop tetap slot 190 px dan loop 60 detik. Typecheck, lint komponen, format file dan diff check lolos.

## Design study 21 — album memenuhi viewport mobile

- Album dan pembesaran foto memakai tinggi 100dvh (fallback 100%) menggantikan 100svh, agar mengikuti tinggi viewport ketika bilah browser mobile berubah. Backdrop transparan tetap dipertahankan untuk animasi pembukaan.
- Album mengunci overflow root dan body, memulihkan nilai sebelumnya saat ditutup, serta membatasi overscroll vertikal pada scroller album.
- Browser viewport mobile 430 x 932: album terbuka, foto pertama dapat digulir utuh, zoom foto bisa dibuka/ditutup, menu About menutup album sebelum navigasi, dan Kembali mengembalikan hero. Scroll lock root/body pulih setelah tutup; scroll halaman tetap 0 selama scroll album.
- Resize album terbuka ke tinggi 780 dan 980 px menghasilkan tinggi dialog yang sama dengan viewport. Desktop 1413 x 871 tetap memenuhi layar. Tidak ada error console yang tercatat saat pemeriksaan. Pengujian memakai viewport browser desktop; perilaku bilah alamat Android pada perangkat fisik belum diverifikasi langsung.
- Typecheck, lint, pemeriksaan format file perubahan, production build dan git diff check lolos. Perubahan pada dev tanpa commit atau push.

## Design study 22 — kembali dari album mobile ke awal hero

- Video pengguna memperlihatkan hero bagian atas terlewat sesudah menekan Kembali. Sebelumnya penutupan album hanya menghapus dialog dan menjalankan ulang entrance, tanpa memulihkan posisi scroll halaman.
- Pada mobile, scroll diatur ke awal sebelum fade keluar; setelah dialog selesai dilepas dan fokus native dipulihkan, fokus diarahkan ke hero dengan preventScroll dan posisi atas ditegaskan kembali. Tujuan menu About/Contact tetap memakai navigasi section.
- Pengujian viewport 384 x 824: halaman digulir ke scrollY 206, foto dibuka dengan klik, lalu Kembali di bagian akhir album ditekan. Hasil akhir scrollY 0, hero top 0, fokus pada index, serta overflow root/body pulih. Screenshot memperlihatkan hero utuh. Perilaku toolbar pada Android fisik belum diuji langsung.
- Typecheck, lint, format file perubahan, production build dan diff check lolos. Perubahan di dev tanpa commit atau push.

## Design study 23 — scroll mobile terkunci selama entrance Estara

- Entrance hero memakai pengunci scroll CSS tersendiri pada root/body khusus mobile selama timeline GSAP berjalan. Cleanup splash/album tidak dapat melepas pengunci ini lebih awal. Scroll dibuka pada onComplete, atau cleanup ketika animasi dihentikan, breakpoint berubah, atau reduced motion aktif.
- Viewport 384 x 824: percobaan scroll saat entrance awal aktif tetap menghasilkan scrollY 0 dan overflow hidden. Pada entrance setelah Kembali, dialog sudah tertutup namun pengunci tetap aktif dan scrollY tetap 0. Sesudah timeline selesai atribut pengunci hilang, overflow pulih dan halaman dapat digulir (scrollY 412).
- Typecheck, lint, format file perubahan, build dan diff check lolos. Pemeriksaan dilakukan pada browser viewport, bukan perangkat Android fisik. Tanpa commit atau push.

- Pengunci entrance diperluas ke desktop sesuai permintaan berikutnya. Pada viewport 1413 x 871, scroll saat animasi kembali dari album tetap di scrollY 0 dengan dialog sudah tertutup dan overflow root hidden. Reduced motion tetap melewati animasi tanpa pengunci. Typecheck, lint, build dan diff check lolos.

## Design study 24 — posisi kembali album desktop

- Video desktop menunjukkan halaman masih berada di tengah hero setelah CLOSE. Pemulihan scroll/fokus yang sebelumnya hanya berlaku di mobile kini berlaku untuk semua ukuran layar.
- Viewport 1413 x 871: album dibuka dengan klik dari halaman pada scrollY 400, isi album digulir, lalu CLOSE ditekan. Selama entrance, percobaan scroll tetap menghasilkan scrollY 0, hero top 0, fokus index dan pengunci aktif.
- Typecheck, lint, format file perubahan dan production build lolos. Tidak ada commit atau push.

## Design study 25 — swipe review mobile

- Review menerima gesture horizontal pada viewport sampai 600 px. Swipe kiri membuka review berikutnya; swipe kanan membuka review sebelumnya, tetap berputar antar tiga review. Panah, indikator dan keyboard tetap tersedia.
- Arah dikunci setelah gerakan awal; swipe minimal 48 px dan dominan horizontal diperlukan. Gesture vertikal, sentuhan pendek, pembatalan pointer dan multitouch tidak mengganti review. Touch-action pan-y pinch-zoom mempertahankan scroll vertikal dan zoom browser; gesture dari tombol diabaikan.
- Pengujian drag pointer pada browser viewport 430 x 932: kiri 1 ke 2, kanan 2 ke 1, kanan 1 ke 3, dan tombol next 3 ke 1 berhasil. Drag vertikal dan gerakan 20 px mempertahankan review 1. Scroll halaman tetap berfungsi. Gesture jari pada perangkat fisik belum diuji langsung.
- Typecheck, lint, format file perubahan, production build dan diff check lolos. Perubahan di dev, tanpa commit, push atau deployment staging.

## Audit frontend — 16 Oktober 2026

- Audit dilakukan pada branch dev; staging diperiksa secara read-only untuk metadata SEO. Tidak ada commit, push, atau deployment.
- Refactor mempertahankan markup, konten, timing/easing animasi dan CSS aktif: menghapus Dialog generik beserta CSS dan usePageNavigation yang tidak diimpor; menghapus selector lama Hero dan About yang tidak dipakai; memisahkan useReviewMotion serta memakai helper prepareLineMasks/revealTextLines bersama reveal About. Export helper internal About dan alias scrollTo yang tidak diperlukan juga dirapikan.
- Browser lokal: desktop 1413 x 871, mobile 430 x 932 dan 320 x 740. Tidak ditemukan overflow horizontal atau gambar gagal dimuat pada pemeriksaan DOM. Album desktop, zoom, Escape dan pergantian grid berfungsi. Menu mobile Contact memulihkan overflow dan fokus ke contact; swipe review 1 ke 2 dan tombol previous kembali ke 1 berfungsi setelah refactor.
- Album mobile mempunyai tinggi 932 px pada viewport 932 px. Setelah Kembali, dialog tertutup, fokus index, scrollY 0 dan pengunci entrance aktif. Percobaan scroll selama entrance desktop dan mobile tetap menghasilkan scrollY 0. Hero terlihat utuh setelah entrance selesai. Tidak ada error console tercatat pada tab pengujian.
- Bug terverifikasi: Ctrl+klik link About di footer tidak membuka tab baru, tetapi mengubah hash tab saat ini ke tentang. Handler preventDefault tidak mengecualikan modifier key. Dilaporkan, belum diperbaiki pada audit ini.
- Risiko dari inspeksi kode (bukan kegagalan jaringan yang direproduksi): Intro menunggu Promise.all gambar tanpa timeout; request yang menggantung dapat menahan pembuka. Gallery ticker tetap memperbarui style dan memanggil renderer di luar viewport; kondisi inView hanya membatasi autoplay, sehingga ada pekerjaan render yang tidak diperlukan. Dampak CPU/baterai belum diukur.
- Catatan konten: metadata album masih contoh; label Focal Length bernilai f/1.8 adalah aperture, bukan panjang fokus. Tidak diubah agar konten/tampilan tetap sama.
- SEO: HTML staging benar-benar mengirim meta robots noindex, nofollow; robots.txt mengembalikan 404. Noindex menjelaskan kegagalan audit indexing, tetapi angka 63 tidak bisa diatribusikan seluruhnya tanpa laporan Lighthouse lengkap. Metadata staging sengaja dipertahankan. Tidak dilakukan audit Lighthouse ulang. Canonical, sitemap dan metadata berbagi sosial belum disiapkan untuk produksi; ketiadaannya bukan bukti penyebab seluruh pengurangan skor.
- Typecheck, lint, format check, production build dan git diff check lolos. Pengujian UI memakai viewport browser desktop, bukan perangkat Android/iOS fisik. Reduced motion diperiksa lewat kode; preferensi OS tidak diubah. Audit ini tidak menjamin semua kemungkinan perangkat, jaringan, dan interaksi bebas bug.

## Perbaikan hasil audit dan gesture review — 16 Oktober 2026

- Review desktop sekarang menerima drag mouse/touch serta wheel horizontal. Swipe kiri atau wheel ke kanan maju; swipe kanan atau wheel ke kiri mundur. Gesture vertikal dan pinch tetap ditangani browser. Click setelah drag dicegah agar tidak memicu tombol next kedua kali; momentum wheel dibatasi satu perpindahan per gesture.
- Perpindahan beruntun menunggu transisi foto dan seluruh baris teks selesai, kemudian menjalankan tujuan terbaru yang menunggu. Durasi/easing, posisi, ukuran, warna, dan kontrol visual lama dipertahankan. Reduced motion menyelesaikan perpindahan langsung.
- Intro memakai batas waktu pemuatan gambar 10 detik, lalu melanjutkan urutan pembuka yang sama. Callback gambar dan timer dibersihkan saat selesai, gagal, timeout, atau unmount. Uji terisolasi dengan Image tiruan memverifikasi menunggu semua gambar, error gambar, request menggantung, cancel berulang, cleanup dan input kosong.
- Galeri melewati pembaruan DOM/WebGL saat di luar viewport, document hidden, intro belum selesai, atau album menyembunyikan hero. Frame dipertahankan agar kembali ke hero tidak meloncat karena autoplay tersembunyi.
- Link About footer mempertahankan perilaku modifier keyboard. Ctrl+klik terverifikasi membuka tab baru dengan hash tentang tanpa mengubah URL tab asal. Label metadata f/1.8 dikoreksi dari Focal Length menjadi Aperture; nilai metadata lain tetap data contoh, bukan metadata pemotretan yang telah diverifikasi.
- Browser desktop 1280 x 720: drag kiri 1 ke 2, drag kanan 2 ke 1, wheel kanan/kiri 1 ke 2 ke 1 berhasil. Dua klik cepat menghasilkan review 2 lalu 3 setelah animasi selesai. Wheel vertikal menggulir halaman tanpa mengganti review. Style posisi track hero tetap sama selama berada di luar layar.
- Browser mobile 430 x 932: intro otomatis tanpa suara, swipe kiri 1 ke 2, kanan 2 ke 1, drag vertikal tetap review 1. Tidak ada error console pada tab pengujian desktop/mobile. Gesture diuji memakai input pointer pada viewport browser, belum jari pada Android/iOS fisik. Reduced motion diperiksa di kode, tanpa mengubah preferensi OS.
- Typecheck, lint, format check, production build, dan diff check lolos. Metadata SEO staging tidak diubah. Perubahan pada dev tanpa commit atau push.

## Pengembalian swipe review — 16 Oktober 2026

- Sesuai permintaan pengguna, interaksi review dikembalikan ke versi sebelum perubahan gesture terakhir (76e8cb0): swipe khusus mobile, navigasi langsung tanpa antrean transisi, dan klik next desktop. Dukungan drag/wheel horizontal desktop serta penundaan perpindahan beruntun dihapus.
- Tombol panah mobile, indikator, keyboard, styling dan animasi review sebelumnya dipertahankan. Hook useReviewNavigation dihapus karena tidak digunakan lagi.
- Perbaikan timeout preload intro, penghentian render galeri tersembunyi, Ctrl+klik footer, dan koreksi label Aperture tetap dipertahankan. SEO staging tidak berubah. Perubahan hanya lokal di dev, tanpa commit, push atau deployment.
