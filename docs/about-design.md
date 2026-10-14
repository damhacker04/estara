# About Estara — study 12

Halaman `/about` menggantikan panel About pada hero. Referensi: https://www.adovasio.it/about, khususnya judul berganti kata per huruf, kolase bertumpuk, pengungkapan teks, foto penuh, susunan foto/teks, gambar melebar saat scroll, serta navigasi antarbagian. Adaptasi diringkas dan ditulis untuk fotografi wisuda Estara.

## Isi dan identitas

- Pembuka “Made of memories / moments / meaning”, kolase tiga foto dan cerita singkat Estara.
- Banner “A journey. A moment. Yours.” serta dua bagian tentang perjalanan klien dan pendekatan fotografi.
- Pengalaman: foto melebar dan carousel tiga cerita yang dikendalikan pengguna.
- Footer ajakan menghubungi Instagram resmi serta kredit foto ilustrasi.
- Tidak ada nama tim, riwayat usaha, layanan berbayar, atau testimoni rekaan. Materi tim dan portofolio asli masih menunggu aset resmi.
- Cormorant Garamond 300 reguler/italic untuk editorial; DM Sans 400/500 untuk informasi dan kontrol. Logo asli, paper/ink/lavender memakai identitas Estara.

## Motion dan responsivitas

- Entrance judul dengan mask dari bawah; tiga kata berganti melalui stagger per huruf. Berhenti saat judul di luar viewport atau tab tersembunyi.
- Reveal foto/teks sekali saat masuk viewport, parallax foto dengan scrub, dan clip gambar besar melebar mengikuti scroll. Semua animasi GSAP berada dalam hook dengan context dan listener cleanup.
- Carousel fade/reveal saat tombol dipilih; tanpa autoplay.
- Navigasi halaman memakai fade/geser 400 ms. Navigasi bagian memakai native smooth scroll dan fokus target. Reduced motion meniadakan rotasi, parallax, reveal, dan smooth scroll.
- Desktop memakai cerita dua kolom dan navigasi inline. Mobile memakai cerita satu kolom, kolase kompak, serta menu blur yang sudah dipakai Estara.
- Pilihan bab dan panah mengarahkan ke Tentang, Cerita kami, Pengalaman, dan Mari bercerita. CTA membuka Instagram, tidak mengirim pesan atau melakukan booking otomatis.
