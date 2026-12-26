# DBA Life: Database Administrator Simulator

## Struktur folder
```
(akar repository)
├── vercel.json              pengaturan Vercel (harus di akar)
├── README.md
├── docs/                    WEBSITE (hanya folder ini yang tayang)
│   ├── index.html           simulator siswa (memuat modul terpisah dari assets/)
│   ├── tambah.html          panel pengajar
│   ├── manifest.json        konfigurasi PWA (install ke HP & Desktop)
│   ├── firebase-messaging-sw.js  Service Worker PWA + Web Push FCM
│   ├── icon-192.png / 512   ikon aplikasi PWA
│   └── assets/
│       ├── css/app.css      desain UI/UX workstation realistis, Font Awesome 6, HP roleplay, Kamar & Perumahan 3D
│       └── js/              modul terpisah: icons.js, engine.js, missions.js, gfx3d.js, room3d.js, world3d.js, social_phone.js, phone.js, apps.js, ide.js, career.js, app.js, guide.js, tambah.js
├── firebase/
│   └── database.rules.json  disalin manual ke Firebase Console
├── api/                     fungsi serverless Vercel (key rahasia aman di server)
│   ├── _lib.js              verifikasi login, cek admin, kuota, panggil Gemini
│   ├── health.js            GET  /api/health   cek env sudah siap
│   ├── generate.js          POST /api/generate generate materi/tugas massal (admin)
│   ├── chat.js              POST /api/chat     ngobrol & telepon suara dengan karakter AI
│   ├── notify.js            GET/POST /api/notify Web Push FCM ke semua siswa
│   ├── proxy.js             GET  /api/proxy    proxy web & mesin pencari aman untuk Browser Chrome OS
│   └── yt.js                GET  /api/yt       pencarian video YouTube untuk aplikasi YouTube desktop
├── catatan/
│   └── POINT.md             catatan proyek
└── dev/                     kode sumber (`dev/src/`) dan pengujian (`test_missions.js`, `e2e.py`)
```
Folder website bernama `docs` karena GitHub Pages hanya bisa membaca akar repository atau folder `/docs`.
Setelah mengubah `dev/src/`, jalankan `python3 dev/build.py` untuk menyinkronkan file modular ke `docs/assets/` dan memperbarui `docs/index.html` & `docs/tambah.html`.

## Kontrol, Kamera, Aksi, dan Tutorial (Tahap 18)

| Fungsi | HP/Tablet | Laptop |
|---|---|---|
| Berjalan | joystick kiri bawah, atau ketuk lantai | `W A S D` atau panah, klik lantai |
| Memakai benda | tombol biru yang muncul saat dekat, atau ketuk bendanya | tombol `E`, atau klik bendanya |
| Ganti kamera (Bebas, Belakang, Depan, Mata) | tombol 🎥 | `C` |
| Zoom | cubit dua jari, atau ＋/－ | scroll, atau ＋/－ |
| Putar kamera (mode Bebas) | geser layar | seret mouse |
| Sensor gerak | tombol 📳: miringkan untuk melihat-lihat, kocok untuk menari | tidak tersedia |

Di kamera **Belakang** dan **Mata**, atas/bawah berarti maju/mundur dan kiri/kanan berarti belok.

**Aksi beranimasi:** ambil dan minum kopi, makan roti (Rp8.000), minum air, baca buku, elus kucing, siram tanaman (dua terakhir setelah dibeli), tidur, peregangan.

**Tutorial terpandu** muncul otomatis untuk pemain baru (10 langkah, dari bergerak sampai mengirim tugas pertama). Bisa dilewati, dan diulang lewat tombol ❓.

**Perbaikan:** tangan dan kaki karakter tidak lagi menekuk ke belakang, posisi tidur menghadap ke atas, karakter tidak meloncat kembali ke kursi setelah berjalan, dan tombol bawah di HP menjadi satu baris yang bisa digeser.

**Catatan:** sensor butuh HTTPS (Vercel sudah HTTPS) dan izin di iPhone. Kamar 3D tidak aktif pada Mode Ringan atau saat perangkat meminta gerakan dikurangi, sehingga joystick juga tidak muncul.

## Kak Dini, pemandu bersuara (Tahap 19)
- Menjelaskan setiap langkah tutorial dengan suara (Text-to-Speech Bahasa Indonesia), mulut bergerak, dan kalimat yang sedang dibaca disorot.
- Tombol **👩‍🏫 Jelaskan** pada setiap tugas membacakan instruksi dan materinya.
- Tombol 🔊/🔇 untuk suara dan ↻ untuk mengulang. Tanpa suara, sorotan teks tetap berjalan.
- Suara memakai bawaan perangkat. Jika tidak ada suara Indonesia, pasang paket suara Bahasa Indonesia di pengaturan HP/komputer. Sebagian browser baru bersuara setelah layar disentuh.

**Keamanan `/api/proxy`:** halaman luar kini diisolasi lewat header CSP `sandbox`, alamat IPv6 literal, nama internal, dan port khusus ditolak, serta setiap pengalihan diperiksa. Proxy masih bisa dipakai tanpa login dan tidak memeriksa hasil resolusi DNS.

## Tahap 26: perbaikan tombol tutup, sensitivitas kamera, materi otomatis, eksplorasi

- **Tombol X**: notifikasi HP tidak lagi menimpa tombol tutup; `Esc` menutup lapisan paling atas; layar transisi pintu punya batas waktu supaya tidak nyangkut.
- **Kamera**: slider sensitivitas (0,3x sampai 2,5x) dan opsi balik atas/bawah di panel Kamera (di kamar, berlaku juga untuk geser layar di perumahan). Kamera bebas di kamar kini mengikuti karakter.
- **Materi otomatis**: `autogen.js` membuat materi, tugas SQL, dan kuis baru tanpa API (minimal 2 tugas belum selesai, ditambah 1 tiap hari permainan, maksimal 200). Temanya berputar dari 8 jenis soal dan 5 tempat.
- **Eksplorasi**: 5 kristal data per hari di kamar dan 5 di perumahan, dikumpulkan dengan berjalan mendekatinya; ada 2 misi eksplorasi baru.
- **Mode imersif**: deretan tombol bawah disembunyikan secara bawaan; tombol "Menu cepat" menampilkannya lagi.
- **Suasana 3D**: berkas sinar jendela dan debu melayang (siang, cuaca cerah).
- **Skill 3D**: panduan dari [MengTo/Skills](https://github.com/MengTo/Skills) (MIT, hanya berkas `.md`) ada di `.claude/skills/`.

## Tahap 27: alarm server di dunia 3D dan otomatisasi

- **Alarm server**: kira-kira 90 detik setelah mulai (lalu tiap 5 menit) server menyala merah di kamar dan di Kantor Server. Jalan ke sana, perbaiki dengan SQL dalam 150 detik (6 kasus). Hadiah Rp75.000 dan 90 XP, atau Rp40.000 dan 40 XP kalau memakai petunjuk.
- **Otomatisasi**: `.github/workflows/otomatis.yml` menjalankan build `dev/src` ke `docs/`, cek sintaks, dan uji soal SQL setiap push ke `main`, lalu menyimpan `docs/` bila berubah. Vercel men-deploy sendiri setiap commit di `main`.
- **Di komputer sendiri**: `npm install`, lalu `npm run docs` (butuh Python 3) dan `npm test`.

## Tahap 28: cerita sinematik dan tutorial otomatis

- **Cerita pembuka** kini berupa 7 adegan di kamar 3D: kamera bergerak, karakter beraksi, teks muncul bertahap, suara bacaan, efek suara, musik latar pelan, dan 2 pilihan jawaban. Berjalan sendiri setelah tombol "Ketuk untuk mulai" (browser memblokir suara sebelum ada ketukan). Bisa dijeda, dibisukan, dilewati, dan diputar ulang dari Menu. Tanpa 3D, cerita ilustrasi lama dipakai.
- **Tutorial** punya tombol "Putar otomatis": kursor tangan memperagakan jalan, klik, dan mengetik SQL, lalu berhenti di "Kirim jawaban" supaya dikerjakan pemain. Kalau dikerjakan sendiri, langkah jalan dan ketik lanjut otomatis.
- Suara memakai suara bahasa Indonesia paling alami yang tersedia di perangkat; kualitasnya berbeda antar HP.
- Panduan skill game-development dari MengTo/Skills ada di `.claude/skills/`.

## Tahap 29: film cerita layar penuh, loading lebih lama, iklan di dalam game

- Cerita pembuka kini animasi 2D layar penuh: 7 adegan bersambung, narator dan Bu Rina bersuara (suara perangkat), ada pilihan dan aksi, bisa dijeda, dibisukan, atau dilewati.
- Layar loading tampil minimal 3 detik.
- Iklan bisa dibuka di dalam game (webview) atau di tab baru. Bila sponsor menolak tampil di dalam bingkai, halaman akan kosong: pakai ikon tab baru.
- Kamar 3D tidak dirender selama film supaya lebih ringan.

## Tahap 30: rumah hidup, kamera 360, mall dan wisata

- Kamera kamar mengikuti karakter di tengah layar. WASD berjalan, tombol panah memutar kamera, E atau T memakai benda terdekat, di HP cukup ketuk bendanya.
- Kamar punya empat dinding, plafon, lantai keramik, dan cat tembok baru yang dibeli dengan RAIE.
- Rebahan di kasur atau sofa, duduk di kursi, nonton TV (YouTube dan browser), pesan antar mie ayam.
- Karakter berambut penuh dan berwajah, pilihan cowok atau cewek, model kuncir.
- Di luar: mall DBA Town Square, Wisata Bukit Data, upgrade halaman, mobil, dan lantai dua.
- Tombol robot: asisten AI yang membaca situasi permainan dan menjawab dengan suara (butuh Gemini; tanpa itu memakai petunjuk offline).

## Tahap 31: ruangan 3D, buat karakter, barang bisa dipakai

- Pemain baru membuat karakter: nama, cowok/cewek, model dan warna rambut, warna baju, dengan pratinjau 3D.
- Mall, kafe, dan kantor adalah ruangan 3D yang bisa dimasuki. Barang dibeli dari etalase, baju dan rambut dicoba langsung.
- Bianglala bisa dinaiki, mobil bisa dikendarai (WASD atau analog).
- Barang kamar beranimasi: AC berembus dengan suhu, kulkas terbuka, gitar dimainkan, server, lampu, RGB, kursi gaming. Barang yang baru dibeli disorot kamera.
- Tutorial mengikuti perangkat: keyboard di laptop, analog di HP. Menu dikelompokkan dan HUD dibuka bertahap.

## Keseharian

Baca buku di meja buku, minum kopi di meja kerja, bersandar saat duduk, geser panel lewat garis di atasnya, dan pakai skincare atau tisu di wastafel.

## HP dan toko Raipee

HP punya layar kunci, beranda, Kamera (depan dan belakang), Galeri, dan Setelan. Belanja di Raipee, tunggu kurir, ambil paket di depan pintu, lalu atur posisinya. Di Raipee juga ada cat dinding, lantai, dan renovasi warna furnitur.

## Jalan-jalan: pantai dan kafe

Keluar lewat pintu depan, lalu ketuk gerbang. Pilih tujuan (pantai atau kafe), kendaraan (motor, mobil, Rajek, atau dijemput teman), dan teman pergi. Tekan "Pulang" untuk kembali.

## Mandi dan Spa Time (18+)

Mandi menampilkan karakter berkimono handuk tertutup, dengan baju tergantung dan sepatu tertata. Ada easter egg di kamar mandi. Di bawah 18 tahun, mandi tetap di balik pintu.

## Tahap 57: musim, lemari lengkap, ekspresi, dan Akademi ngobrol
- **Cuaca dan musim** (tombol awan matahari): pilih cuaca, salju/gugur/semi/kemarau, matikan petir.
- **TV**: layar penuh dan Nobar; video tetap jalan saat remot ditutup.
- **Lemari**: model atasan dan bawahan, rok, motif, warna bebas; juga untuk Kakak.
- **Ekspresi dan lompat**: gerakan untuk Aku/Kakak/Berdua, Spasi untuk lompat atau bangun.
- **Akademi** (tombol hati): latihan PDKT yang sopan (18+) atau latihan berteman.
- **Bantuan** (tombol tanya): panduan semua fitur di HP dan laptop.

## Tahap 56: animasi sehari-hari dan Kakak serba bisa
- **HUD atas**: Kamera dan Asisten AI, panelnya bisa digeser dan ditutup. Kamera otomatis mengikuti karakter.
- **Saklar dinding** LAMPU/AC/RGB dan **lampu RGB plafon**; laptop tersambung ke monitor dan CPU.
- **Seduh kopi** dan **mie ayam** selangkah demi selangkah; Kakak bisa dibelikan porsi, disuapi, atau masak bareng.
- **Kakak**: obrolan bisa dibalas, kerja cari uang, ambil paket di teras, ganti baju, dan menuruti perintah ketik (panel bisa diperkecil).
- **Halaman berpagar**, kotak paket, jendela bergorden, dan pencarian YouTube di remot TV.

## Tahap 52-55: kamar hidup dan Kakak AI
- **Perintah bebas ke Kakak** (menu Kakak): ketik atau bicara, misalnya "matikan lampu lalu buatkan kopi". Butuh `GEMINI_API_KEY` di Vercel; tanpa itu hanya perintah sederhana.
- **Benda punya menu**: kasur dan selimut, sofa, dapur, gorden, jam, pintu, teras, kamar mandi, proyektor.
- **Kamar mandi berpintu** dan **teras depan** dengan pemandangan desa.
- **Proyektor** memutar cerita bersambung "Desa Data" (pilihan tersimpan).
- **Telepon suara bergantian** (butuh peramban yang mendukung pengenalan suara, misalnya Chrome).
- **Mode laptop** bersih: ketuk dua kali untuk tombol tutup; menu daya di bilah tugas.
- **Akun Google**: aktifkan penyedia Google di Firebase Authentication dan tambahkan domain situs ke Authorized domains.

## Tahap 50: bareng Kakak

- Masuk kamar: bangun tidur, lalu Kakak menyapa dengan suara dan kamu memilih jawaban.
- Ketuk Kakak: menu pilihan (ngobrol, sayang, bercanda, dilayani, nonton, tanya database). Peluk dan cium untuk 18+ setelah jadian.
- Tombol off duty (ikon daya): HP dan laptop mati, tanpa notifikasi dan insiden.
- HP 3D di tangan, TV layar penuh, peta mini dan kristal XP dihapus, alarm sisa dunia luar dimatikan.

## Tahap 49: prolog yang dimainkan

- Prolog 3D bersama Kakak: kamu menekan sendiri aksinya (matikan alarm, terima teh, makan mie ayam, angkat telepon, backup database). Bisa dilewati dengan "Langsung main".

- Tombol "Atur kamar" (ikon panah empat arah): ketuk barang, lalu ketuk lantai; bisa diputar dan dikembalikan.
- Meja makan, tong sampah, makan mie ayam beranimasi bersama Kakak, suara langkah dan napas.
- Asisten AI mengerti "matikan lampu", "nyalakan AC", "tutup gorden", dan sejenisnya.

## Tahap 48: kamar lebih hidup

- Tekstur kain pada baju, pinggang tidak lagi tembus celana.
- Foto berbingkai emas, layar laptop berisi aplikasi, monitor kedua, CPU, kursi baru.
- Cuaca otomatis (cerah, mendung, hujan, badai petir) dan gorden bisa dibuka tutup (ketuk gorden).
- Kakak bersantai di sofa menonton TV saat tidak dipanggil; sapaannya muncul kecil di atas namanya.

## Tahap 41
- Hijab dibuat ulang: menempel mengikuti kepala dan wajah (tanpa celah), tepi halus, kain jatuh rata dengan lipatan.
- Pengatur hijab: maju/mundur, garis dahi naik/turun, lebar bukaan, panjang kain; posisi kacamata bisa dinaik-turunkan (bawaan sejajar mata).
- Lipstik lebih lembut.

## Tahap 40
- Pengaturan wajah (tirus, mata, hidung, alis), lipstik, blush on, bedak/glowing, jenggot, kumis, tato lengan, warna rambut.
- Badan langsing sampai gemuk, panjang kaki, besar kepala.
- Model baju: rok mekar, gamis, lengan lonceng, tunik; kain berayun kena angin dan saat bergerak; serat kain terlihat.
- Hijab puncaknya mucuk dan mengikuti dagu; kacamata merah.
- Kakak pembimbing bisa dipilih (karakter dan sifat); tombol putus di daftar teman.
- Teks syarat umur di layar buat karakter disembunyikan (batasan umur tetap berlaku).
- Foto pilihan Fafa, Fuli, Feye diambil dari tampilan asli di game.

## Tahap 39
- Tiga karakter baru dari lembar karakter Raihan Evermore: Fafa (cokelat & krem), Fuli (biru & krem), Feye (brokat hitam). Bisa dipilih pemain dan muncul sebagai warga.
- Pashmina lilit, celana lebar (kulot), tunik brokat, tas selempang (krem, kepang, rantai), jam tangan, kacamata bening dan bingkai hitam.
- Foto pilihan karakter memakai potret dari lembar karakter; model 3D-nya pendekatan dari lembar tersebut.

## Tahap 38
- Empat karakter wanita Asia dewasa baru (Citra, Yuki, Mei Lin, Hana); karakter lama disegarkan (kulit, riasan tipis, warna mata).
- Tiga warga baru dewasa: Yuki, Mei Lin, Hana (obrolan AI sesuai sifat).
- Rok panjang, kacamata kotak, dan kacamata hitam; pencahayaan pratinjau lebih terang.
- Peta mini bisa diketuk untuk diperbesar dan ditandai; tanda muncul sebagai tiang cahaya di 3D.
- Tekstur: daun pohon, genteng, trotoar conblock, aspal, rumput, plester dinding, dan selimut kasur.

## Tahap 37: Jelajah tanpa menu cepat

- Tombol Menu cepat dihapus. Benda dipakai dengan mendekatinya; fitur lain ada di HP, laptop, dan tombol menu di header.
- Laptop dan aplikasi desktop hanya bisa dibuka di kamar.
- Peta mini kanan atas (kamar dan perumahan).
- Ekspresi wajah (senyum, kedip, kaget, cium jauh, sedih), kedip otomatis, bibir bergerak saat bicara; jongkok (Z) dan ekspresi (X).
- Belanja online diantar kurir: paket muncul di depan pintu, ambil untuk memasang. Beli di mall langsung terpasang.
- Gambar lebih tajam (antialias, bloom dikurangi); grafis turun otomatis di perangkat lemah.

## Tahap 36: Lobi 3D, latar pemandangan, gerobak mie ayam

- Lobi 3D saat membuka game (untuk karakter yang sudah dibuat) dan lewat Menu cepat > Lobi.
- Empat latar 3D buatan sendiri: senja di dermaga, jalan desa & gunung, jalan sakura, kota malam. Ganti dengan tombol Latar; latar juga tampil di layar karakter dan baju.
- Gerobak mie ayam 3D di food court mall, panel neon heksagon di kamar.
- Baju baru (kategori Kekinian): gingham, kebaya brokat marun dan putih, rajut marun, set sage.

## Tahap 35: Studio karakter 3D

- Saat membuat karakter, mengganti baju/hijab/aksesori/badan, atau melihat warga, karakter berdiri 3D dan langsung berubah. Bisa diputar, lihat badan atau wajah.
- 3D tidak lagi mati hanya karena perangkat disetel "kurangi animasi" (pilihan 2D Ringan tetap ada).
- Hijab: bentuk lebih bulat, ada lipatan, serat kain, lis wajah; kuncir rambut tidak menembus lagi. Kacamata dirapikan.

## Tahap 34: Pasangan, kamera terbang, header ringkas

- Header transparan, sembunyi sendiri; muncul lewat tombol kecil di atas atau ketuk dua kali di layar 3D.
- Misi bisa ditutup dan mengecil sendiri; notifikasi hilang sendiri; petunjuk tombol diperkecil.
- Kamera: dekatkan, jauhkan, dan mode terbang (tombol burung atau G; R naik, F turun).
- Pasangan (hanya 18+ dengan karakter dewasa): ikut ke mana saja, ngobrol, peluk, cium, elus kepala, suapi, minta disuapi, tidur berdampingan, curhat (AI), antar pulang. Suara dan kalimat mengikuti sifat.
- Kunci pintu kamar: tidak ada tamu, telepon, atau notifikasi. Saat berdua juga tenang.
- Geser barang (kulkas, tanaman, server, gitar, kucing) lewat Kamar Gaming & Perlengkapan.

## Tahap 33: Lemari nusantara, warga bersifat, rumah Indonesia, suara

- Saat membuat karakter pemain mengisi umur. Di bawah 18 tahun: pacaran, pelukan, ciuman, dan halaman sponsor tidak tersedia. Siswa SMA/SMK hanya bisa jadi teman.
- Baju & badan: batik (parang, kawung, megamendung, truntum), tenun, songket, sasirangan, koko, seragam SMA/SMK/pramuka, almamater, outfit viral, warna atasan/celana/sepatu/kaos kaki, hijab (segi empat, pashmina, bergo), kacamata, kalung, peci, topi, warna kulit, bentuk badan.
- 12 warga baru (siswa, mahasiswa, pekerja) dengan sifat dan suasana hati; bisa ngambek dan dimintai maaf. Menu cepat: Warga & teman.
- Pemain dewasa bisa punya pacar (karakter dewasa), memanggilnya ke rumah, ngobrol, berpelukan, dan mencium.
- Gaya rumah: kost, rumah desa, joglo, gedongan (Menu cepat: Gaya rumah).
- Suara langkah, benturan, ketikan, dengkuran, petir, pintu, dan uang masuk; pintu bisa dibuka/ditutup; garis arahan yang bisa dilewati.
- Cerita pembuka memakai karakter realistis dan lebih ramai.
- Nametag kecil tanpa latar, tombol HP hanya di layar sentuh, layar penuh mendatar.

## Tahap 32: Manusia realistis, Kak Dini datang, komputer dibuka secara 3D

- Karakter memakai model manusia 3D bertekstur (Microsoft Rocketbox, lisensi MIT, `docs/assets/chars/LICENSE.txt`): 3 cowok, 3 cewek (termasuk berhijab), dan Kak Dini.
- Gerakan asli: diam, jalan, lari, duduk, bicara, melambai, minum, meregang, menguap. Berlaku di kamar dan dunia luar.
- Pilih karakter saat membuat profil. Gaya kartun lama tetap bisa dipilih.
- Tombol Laptop: karakter jalan ke kursi, duduk, kamera masuk ke layar, baru komputer terbuka.
- Kak Dini berjalan dari pintu, melambai, dan bicara (saat tutorial dan saat masuk game).
- Model dimuat bertahap dari server sendiri; jika gagal dimuat, karakter lama tetap tampil.

## Riwayat Progres & Perubahan (Changelog)
- **Tahap 0–1 — Keamanan & Backend AI Gemini**: Rules Firebase ketat (`firebase/database.rules.json`), endpoint serverless Vercel (`/api/health`, `/api/generate`, `/api/chat`) dengan `GEMINI_API_KEY` aman di Environment Variables Vercel, verifikasi Firebase ID token, cek admin `dbsim/admins`, dan kuota harian anti-reset.
- **Tahap 2 — Generate Massal AI & Review Berkala**: Panel pengajar (`/tambah`) dapat generate hingga 40 materi + kuis + praktik SQL sekaligus via Gemini dan diuji otomatis dengan SQLite sebelum terbit; pembagian tugas unik per UID siswa + aplikasi **Review & Kuis** (*spaced repetition* 1/3/7/14/30 hari).
- **Tahap 3 — Akun & Cloud Sync**: Profil & Login/Daftar Email + Password opsional (akun tamu di-link tanpa kehilangan progres), filter usia, sinkronisasi cloud (`dbsim/users/<uid>`).
- **Tahap 4–5 — UI/UX Glassmorphism & Simulator Kamar 3D**: Redesign UI modern + kamar 3D interaktif (`Three.js`) dengan karakter beranimasi (duduk mengetik, pegang cangkir kopi, peregangan, tidur di kasur, jalan kaki) + mode 2D ringan otomatis.
- **Tahap 6–7 — Teman, Chat & Toko Upgrade**: 5 karakter AI Gemini (Bu Rina, Pak Dimas, Sari, Nadia, Raka) + tambah teman sesama pengguna & chat realtime Firebase; Toko & Upgrade perlengkapan 3D dengan efek XP/gaji/energi/fokus.
- **Tahap 8 — PWA Installable & Web Push FCM**: Dapat diinstall ke layar utama HP/Desktop (`manifest.json` + SW), Web Push FCM (`/api/notify`), dan pengingat tugas berkala tiap 3 jam.
- **Tahap 9 — Cloudinary, File Explorer & Mode 18+**: Upload gambar/file ke Cloudinary (`nwtv2889` / `evermore_upload`), aplikasi **File Explorer** (pasang wallpaper kustom, foto profil, skrip `.sql`), dan centang **Mode 18+ & Easter Egg** di Pengaturan.
- **Tahap 10 — Mode Telepon Suara (TTS) & Easter Egg Terminal**: Telepon suara dengan senior/teman memakai Text-to-Speech sesuai gender + input mikrofon + telepon masuk otomatis saat kesulitan misi; perintah Terminal `matrix`, `hack`, `secret`, `sudo`.
- **Tahap 11 — Misi Lanjutan, Sertifikat PNG, Lo-Fi BGM & Dashboard Kelas**: 32 misi bawaan (+CTE, Partisi, Replikasi), unduh sertifikat kelulusan PNG per level, musik latar Lo-Fi WebAudio, dan Dashboard Progres Kelas + Ekspor CSV + Broadcast Push di `/tambah`.
- **Tahap 12–15 — Arsitektur Modular, Menu Game, Modifikasi Kamar, HP Roleplay, Chrome Browser & Perumahan 3D Multiplayer**:
  - Kode dipisah menjadi modul terpisah di `docs/assets/js/` & `docs/assets/css/`.
  - **Menu Utama Game (`☰ Menu`)** & **Modifikasi Kamar (`🛋️ Dekorasi & Toko`)**: ganti cat dinding 3D, gaya lantai, beli/pasang/lepas perlengkapan, interaksi gitar & elus kucing, serta efek suara langkah kaki/pintu/gitar/kucing.
  - **Sistem Roleplay Smartphone (`📱 Ambil HP`)**: karakter 3D memegang HP & layar HP mengambang bisa dibuka **bersamaan** dengan Laptop OS (telepon senior sambil ngoding SQL!).
  - **Browser Chrome Lengkap**: multi-tab, akses internet nyata lewat `/api/proxy`, simulasi **VPN** (ID/SG/JP/US/DE), **Proxy** (Direct/HTTP/SOCKS5), dan **Ekstensi** (`AdBlocker`, `Dark Reader`, `SQL Quick Ref`).
  - **Perumahan 3D Multiplayer (`🏘️ Perumahan`)**: keluar rumah ke lingkungan perumahan 3D, jalan bebas (WASD / klik tanah / D-Pad HP), bertemu & mengobrol realtime dengan pemain lain (`dbsim/world`) dan tetangga AI.
- **Tahap 16 — Kafe DBA, Kantor Server, Tantangan Cepat SQL & Aktivasi Admin 1-Klik**:
  - **☕ Kafe DBA & 🏢 Kantor Server** interaktif di Perumahan 3D: beli menu kafe (energi/fokus), absen shift harian (`+Rp75.000`), klik tetangga AI untuk langsung chat/telepon di HP, dan **D-Pad sentuh** untuk pemain HP.
  - **⚡ Tantangan Cepat SQL (90 Detik)**: misi acak berbatas waktu dengan bonus `+Rp100.000 & +100 XP`.
  - **⚡ Aktivasi Admin 1-Klik** di `/tambah` agar pengajar langsung bisa memakai Generate Massal AI Gemini tanpa perlu mengutak-atik Firebase Console.
- **Tahap 17 — Fullscreen/Belah Layar, Wi-Fi/IP/Waktu, E-Wallet DANE, Ganti Mesin Pencari & Perbaikan AI Gemini**:
  - **Window OS**: tombol **◧ Belah Kiri**, **◨ Belah Kanan**, dan **⛶ Layar Penuh / Lepas** (plus klik ganda titlebar).
  - **Wi-Fi, Alamat IP & Waktu (`netcfg`)**: ikon tray taskbar (`📶 Wi-Fi` & `🕒 Jam`), atur jaringan Wi-Fi On/Off, DHCP/Static IPv4/Subnet/Gateway/DNS (terbaca di Browser & perintah `ipconfig`/`ifconfig` Terminal), serta atur jam/siang/malam (langsung ubah pencahayaan kamar 3D).
  - **E-Wallet DANE (`dane`)**: tersedia di Laptop OS & Smartphone Roleplay — saldo sinkron, **Top Up Saldo** (VA/Minimarket/Debit), **Kirim Saldo**, **Bayar QRIS & Cashback Harian**, dan riwayat transaksi.
  - **Browser Chrome**: tambah pilihan **Mesin Pencari** (DuckDuckGo, Google, Bing, Wikipedia) & mode offline saat Wi-Fi mati.
  - **Perbaikan Layanan AI Gemini**: auto-discovery model via `ListModels`, fallback model otomatis, trim API key, dan diagnostik `/api/health?probe=1`.
- **Tahap 18–19 — Gerak Karakter 3D, 4 Mode Kamera, Sensor Gerak & Kak Dini Pemandu Bersuara**: karakter bisa berjalan dengan joystick/WASD, 4 sudut kamera, sensor gerak perangkat, animasi aksi (makan/minum/baca/siram/joget/elus), Kak Dini pemandu bersuara (TTS), dan isolasi keamanan CSP sandbox `/api/proxy`.
- **Tahap 20 — Fix Mesin Pencari & Proxy Web, Mode Privat/Incognito, Toko OS Laptop & HP, Fullscreen & Orientasi Layar**:
  - **Fix Mesin Pencari & Proxy Web (`/api/proxy`)**: hasil pencarian Google, DuckDuckGo, Bing, dan Wikipedia sekarang diambil & dirender lewat server sehingga tidak lagi muncul error *"refused to connect"* (`X-Frame-Options`); link & form di dalam halaman situs otomatis diarahkan kembali melalui proxy, plus tombol **↗ Tab Asli**.
  - **Mode Privat / Incognito (`🕵️`)**: jelajah & cari bebas dengan tema privat tanpa riwayat browsing, bisa langsung dibuka dari Chrome maupun `☰ Menu`.
  - **Toko OS Laptop & Smartphone Baru (`Toko & Upgrade`)**: beli & ganti OS Laptop (**DBA Linux**, **Windows 11 Pro**, **macOS Sonoma**, **Kali Cyber OS**) yang langsung mengubah tampilan taskbar/window desktop, serta beli & ganti OS HP (**Android 15**, **iPhone 16 Pro iOS**, **ROG Cyber Phone**) yang langsung mengubah skin & UI HP roleplay.
  - **Fullscreen Perangkat & Orientasi Layar Adaptif**: tombol **⛶ Layar Penuh** di HUD dan **Mode Orientasi** (**Auto**, **Horizontal/Miring**, **Vertikal**) di `☰ Menu` yang otomatis menyesuaikan tata letak UI/UX, ukuran HP roleplay, dan menu pada HP maupun desktop.
- **Tahap 21 — Sistem Sponsor Smartlink Anti-Spam & Tab Baru/Iklan Browser Chrome**:
  - **Smartlink Pass Anti-Spam (`SmartAd`)**: akses fitur Premium (**OS Windows 11/macOS/Kali**, **HP iPhone/ROG**, **VPN Pro SG/JP/US/DE**, **Mode Privat/Incognito**, **Mode 18+**, dan **Bonus Sponsor DANE +Rp25.000**) cukup mengunjungi halaman sponsor selama ±4 detik lalu kembali ke tab DBA Life agar akses **otomatis terbuka selama 15 menit penuh** tanpa spam berulang.
  - **Chrome Tab Baru (`chrome://newtab`) & Tab/Banner Sponsor (`chrome://sponsor`)**: tombol `+` kini membuka halaman Tab Baru lengkap (pencarian, pintasan cepat, & kartu sponsor), dilengkapi banner sponsor yang bisa ditutup dan tab sponsor otomatis (maksimal 1x tiap 10 menit saat AdBlocker nonaktif agar tetap nyaman & anti-spam).
- **Tahap 22 — Simulator WFH Realistis, Loading Screen, Cerita Intro Bersuara, Kamar Gaming 3D Luas, Teman Berkunjung, XAMPP/phpMyAdmin/Laravel Herd/YouTube & Font Awesome 6**:
  - **Loading Screen Resmi**: layar boot `DBA SIMULATOR / DATABASE ADMINISTRATOR SIMULATOR · POWERED BY RAIHAN EVERMORE` dengan bilah progres pemuatan mesin SQLite & kamar 3D.
  - **Cerita Intro Animasi Bersuara (`StoryIntro`)**: kisah 4 babak bergambar animasi & narasi suara TTS Bahasa Indonesia sebelum tutorial (berperan sebagai Freelancer DBA WFH), dapat diputar ulang kapan saja dari Menu/Pengaturan.
  - **Kamar 3D Luas (`11m x 8m`), Kamar Gaming & Perangkat Interaktif**: perluasan zona kerja & ruang santai, **Lampu Kamar** + saklar dinding, **PC Gaming Dual Monitor RGB**, **Kursi Gaming**, **AC Split Inverter** (dengan partikel angin dingin), **Smart TV 55"** (layar menyala), **Sofa Ruang Tamu**, **Mini Kulkas**, jam dinding 3D bergerak real-time, animasi **pintu membuka/menutup** terhubung mulus ke **Perumahan 3D**, serta tombol **atur kamera 4 arah (Atas/Bawah/Kiri/Kanan)** + mode tampak **Atas**.
  - **Animasi Realistis, Lapar & Waktu Bermain**: mata berkedip, napas halus, memegang cangkir kopi, indikator **Lapar/Kenyang** (perut keroncongan & gestur pegang perut saat lapar, menguap saat lelah), serta penghitung **Waktu Bermain** (`playSec`) & jam WFH realtime.
  - **Teman Berkunjung ke Kamar 3D**: undang Bu Rina, Pak Dimas, Sari, Nadia, atau Raka masuk melalui pintu 3D, ngobrol teks maupun suara (mikrofon + TTS gender), minta **Ajarkan SQL**, atau ikut **Kuis Dadakan** sambil animasi bicara.
  - **Aplikasi Desktop Praktik Database & YouTube (`dev/src/apps.js`, `api/yt.js`)**: **XAMPP Control Panel** (Start/Stop Apache, MySQL, dll.), **phpMyAdmin** (terhubung live ke database SQLite, Browse/Structure/SQL/Insert/Export `.sql`/Operations + simulasi error `#2002` saat MySQL mati), **Laravel Herd** (Sites `.test`, PHP 8.1–8.4, Services, Terminal Artisan `migrate`/`db:show`/`tinker`), dan **YouTube** (pencarian video live + pemutar embed & daftar tutorial SQL/Laravel/Lo-Fi).
  - **AI Pemantau Layar (Auto-Voice), Mixer Volume & Ikon Font Awesome 6**: Kak Dini otomatis memandu lewat suara saat membuka aplikasi atau query error (bisa On/Off), slider volume terpisah untuk **Musik Latar (BGM)**, **Voice/TTS**, dan **Efek/Notifikasi**, nada dering telepon berulang, serta penggantian emoji menjadi ikon **Font Awesome 6** yang bersih & realistis (tanpa membatasi fitur yang ada — sponsor bersifat opsional berhadiah Boost XP +50% & DANE +Rp25.000).
- **Tahap 23 — Karier Freelancer, Tagihan WFH, Insiden Server Darurat, Visual ER Designer, Ujian/Sandbox, Duel SQL 60d, Cuaca 3D, Lemari Outfit, Dapur, Kafe WFC & Suara Ambient Dinamis**:
  - **Freelance Hub (`freelance`)**: 6 kontrak proyek klien WFH berbatas tenggat hari game, **negosiasi bayaran** (`+0%` sampai `+45%`), **rating bintang klien**, penalti keterlambatan, dan uji + serah terima hasil SQL langsung ke klien.
  - **Tagihan Hidup WFH & Belanja Dapur (`bills`)**: perhitungan listrik dinamis dari perangkat menyala (AC, TV, PC Gaming, Lampu), tagihan Wi-Fi Fiber tiap 3 hari game (Wi-Fi melambat jika menunggak), bayar via DANE, serta belanja stok bahan masak kulkas & makanan kucing.
  - **Insiden Server Darurat & Disaster Recovery (`incident`)**: alarm darurat & panggilan suara Pak Dimas untuk 4 skenario produksi (*Slow Query* + `EXPLAIN QUERY PLAN` + `INDEX`, *Simulasi Ransomware* + pemulihan backup `.sql`, salah hapus transaksi, dan *Deadlock*/`REVOKE`) dengan timer SLA 120 detik.
  - **Visual ER Designer Drag & Drop (`erd`)**: kartu tabel dapat digeser bebas, garis relasi *Foreign Key* otomatis, tambah tabel baru & hubungkan relasi visual, lalu jalankan DDL SQL langsung ke database.
  - **Ujian Sertifikasi & Mode Sandbox Bebas (`exam`)**: ujian 5 soal acak berbatas waktu + **review kesalahan otomatis lewat suara Kak Dini**, plus 4 template skema database nyata (`E-Commerce`, `Rumah Sakit`, `Perbankan`, `Kampus`) untuk eksperimen bebas.
  - **Duel Query SQL 60 Detik (`duel`)**: adu cepat query SQL lawan **Bot Rival** (Junior/Senior/Architect) maupun **Multiplayer Realtime Firebase** via kode ruang.
  - **Cuaca 3D, Lampu Jalan, Lemari Outfit, Dapur Mini, Kucing & Kafe WFC**: cuaca dinamis (`Cerah`, `Mendung`, `Hujan` dengan partikel hujan di jendela kamar & Perumahan 3D + lampu jalan menyala otomatis saat senja/malam/hujan), **Lemari Pakaian 3D** (5 outfit + 4 gaya rambut + 6 warna rambut), **Dapur Mini** untuk memasak, **Mangkuk Kucing** untuk memberi makan, teman berkunjung ikut berjalan ke Perumahan & **WFC di Kafe DBA**.
  - **Suara Ambient Kamar Dinamis (`AmbientAudio`)**: ketikan keyboard mekanikal saat ngoding, suara hujan rintik saat cuaca hujan, dengung halus AC saat ON, dan suara lembut TV saat menyala.
- **Tahap 24 — Arsitektur Visual 3D PBR Realistis, Animasi Smooth Anti-Sliding, Post-Processing HDR & Toggle Grafis Low/High (`dev/src/gfx3d.js`, `room3d.js`, `world3d.js`)**:
  - **Engine `Gfx3D` & Three.js r160**: migrasi ke Three.js `0.160.0` (ES Module + importmap) dengan 14 tekstur prosedural HTML5 Canvas PBR (**Albedo + RoughnessMap + MetalnessMap + BumpMap + Anisotropy**) untuk kayu, plester, bata, kain, karpet, marmer, batu tulis, aspal, beton, rumput, kulit kayu, daun, logam, dan kulit — menggantikan seluruh warna solid polos, ditambah `MeshPhysicalMaterial` berlapis *clearcoat* pada kaca, cangkir, kompor, kulkas, dan casing PC.
  - **Pencahayaan Alami, PMREM Sky Dome IBL & Bayangan Halus**: Image-Based Lighting via `PMREMGenerator` dari sky dome prosedural (`day`/`dusk`/`night`/`overcast`/`rain`) ke `scene.environment`, dipadukan `HemisphereLight`, `DirectionalLight` berbayangan `PCFSoftShadowMap` dengan frustum rapat mengikuti pemain (bias & normalBias anti-acne), serta kabut atmosfer `FogExp2` yang menyatu dengan horizon.
  - **Kedalaman, Siluet & Efek Material Khusus**: **Contact Shadow** lunak di bawah furnitur, karakter, dan objek taman; **Fresnel Rim Light** (`onBeforeCompile`) pada karakter & kucing untuk pemisahan siluet; **Subsurface Translucency** pada daun, tirai jendela, dan kulit; **Wind Sway** vertex shader (`uTime`) pada tirai, dedaunan, pohon & rumput; **Planar `Reflector`** pada cermin lemari & **Kolam Taman Perumahan 3D** dengan shader **Water Caustics** animasi (otomatis fallback ke `scene.environment` di mode Low).
  - **Animasi Karakter Smooth Anti-Sliding & Secondary Motion**: hierarki pivot pinggul-dada-kepala-rambut, state machine terinterpolasi *frame-rate independent* (`damp` & `dampAngle`, `dt <= 0.05s`), sinkronisasi langkah kaki terhadap kecepatan aktual (*anti-sliding*), dukungan **Sprint (`Shift`)**, condong maju saat akselerasi, *banking* saat berbelok, *counter-rotation* pinggul/bahu, napas dada, lirikan kepala, serta **Spring Physics** untuk goyangan rambut.
  - **Camera Juice, Partikel Pooled & Post-Processing HDR**: kamera *spring-damped* zero-GC dengan **FOV dinamis saat sprint** & micro screen-shake; sistem partikel `InstancedMesh` object-pooling (debu langkah, uap kopi/masak, embusan AC, siraman tanaman, daun beterbangan, percikan hujan & air mancur); `ACESFilmicToneMapping`, `SRGBColorSpace`, serta `EffectComposer` `HalfFloatType` dengan **`SSAOPass`** dan **`UnrealBloomPass` (threshold > 1.05)** agar hanya elemen emissive HDR (lampu, layar, neon RGB, LED server, lampu jalan) yang berpendar.
  - **Optimasi 60 FPS & Toggle Grafis 3D (Low / High)**: `InstancedMesh` batching untuk pepohonan, rumput, batu, pagar, marka jalan & tiang lampu; pembatasan `pixelRatio` (HP maks `1.5`, desktop maks `2`); serta tombol **Grafis 3D (Low / High)** di HUD, toolbar kamera, `☰ Menu`, dan Pengaturan (otomatis mulai di **Low** pada HP/layar kecil dan **High** pada desktop).
- **Tahap 25 — Perbaikan UI/UX HP & Fullscreen Sejati, Kontrol Analog + HUD Game 3D Anti-Tembus, Kak Dini 3D & Misi Eksplorasi, Rebrand RAIE + Top-Up Iklan Bertingkat + Bonus IG @raihanevermore Rp1.000.000, Materi Lengkap + VS Code IDE + Ekosistem Medsos HP (`dev/src/ide.js`, `social_phone.js`)**:
  - **Fix Notifikasi Kak Dini & Fullscreen Aplikasi Sejati**: perbaikan bug CSS inline pada `#aiMonitorPill` sehingga tombol **Tutup**, **×**, dan **Matikan** berfungsi 100%; mode **Fullscreen Sejati (`body.win-full`)** menyembunyikan header `#hud` saat aplikasi diperbesar agar tidak terhalang menu atas, plus tombol **Fullscreen & Horizontal** (`toggleFullscreen(true)`) untuk kenyamanan bermain di layar HP mendatar.
  - **Overhaul UI/UX HP & Kontrol Analog + Action HUD ala Game Simulator**: layout mobile portrait & landscape anti-tumpuk dengan **Virtual Analog Joystick** (`#stick` di Kamar 3D & `#wStick` di Perumahan 3D) dan klaster tombol jempol **Action HUD** (tombol aksi kontekstual `E`/ambil makanan/buka benda, **Lari/Sprint**, **Ganti POV 3rd/1st**, **Buka HP** dengan badge notif, serta drawer **Kamera** lipat).
  - **Anti-Tembus (Zero Clipping), Kak Dini Tutor 3D di Map & 9 Misi Eksplorasi (`QuestSys`)**: tabrakan *circle-AABB* & lingkaran penuh di seluruh furnitur/dinding Kamar 3D dan semua bangunan/pohon/batu/pagar/kolam Perumahan 3D agar karakter tidak menembus objek; **NPC Tutor 3D Kak Dini** hadir langsung di Kamar 3D dan Perumahan 3D (bisa didekati & diajak berbicara bersuara); serta **9 Misi Eksplorasi** dengan kartu progres lipat (`#questHud`) dan **3D Floating Quest Waypoint Beacon** penunjuk arah emas.
  - **Rebrand E-Wallet `DANE` → `RAIE`, Top-Up Bertingkat & Promo Follow IG `@raihanevermore`**: seluruh e-wallet resmi berganti nama menjadi **RAIE Pay** (dengan migrasi otomatis data lama), **Top-Up Saldo RAIE** kini memakai verifikasi kunjungan iklan sponsor (`SmartAd.verifyChain`) sesuai nominal (`Rp50rb = 1×`, `Rp150rb = 2×`, `Rp350rb = 3×`, `Rp600rb = 4×`, `Rp1jt = 5×`, atau nominal kustom), plus tombol **Follow Instagram `@raihanevermore`** untuk klaim **GRATIS Rp1.000.000 Saldo RAIE** (1× per akun).
  - **Kurikulum Materi Lengkap (`IDE_APPS.materi`)**: 14 modul DBA & SQL terstruktur lengkap dengan **Pengertian**, **Fungsi & Kegunaan**, **Sintaks & Contoh Nyata**, **Tips DBA**, tombol **`Uji Demo di Sini`** (jalankan langsung di kartu materi), dan **`Praktik Langsung di SQL Workbench`**.
  - **Code Editor Gaya VS Code (`IDE_APPS.code`)**: *Activity Bar*, *File Explorer* multi-berkas (`index.html`, `style.css`, `script.js`, `query.sql`, `+ File`), multi-tab, *Line Numbers Gutter* tersinkron, *Live Preview* split pane, dan **Panel Bawah Terpadu** berisi **Terminal** (`mysql -e`, `ls`, `cat`, `touch`, `npm run`, `php artisan`, `clear`, `help`), **Output/SQL**, serta **Problems** linter.
  - **Ekosistem Smartphone, App Store, Media Sosial & Notifikasi Real-Time (`social_phone.js`, `phone.js`)**: **DBA App Store** (install/hapus aplikasi HP + bar penyimpanan), **Instagram** (Stories, Feed, Like, Komentar, Buat Post + upload Cloudinary, promo `@raihanevermore`), **WhatsApp** (daftar chat, centang biru `✓✓`, indikator mengetik, balasan AI/offline, langsung telepon suara), **Threads** (posting, like, repost, balas + sinkron Firebase), mini-app **Catatan** & **Kalkulator**, mirror aplikasi medsos di Laptop OS, serta **Notifikasi Real-Time (`PhoneNotif`)** berupa banner slide-down `#phoneBanner`, pusat notifikasi HP, dan badge jumlah belum dibaca di seluruh HUD.

## AI Gemini (aman, lewat Environment Variables Vercel)
API key Gemini **tidak pernah** ditulis di kode atau dikirim ke browser. Browser memanggil `/api/*`, lalu server Vercel yang memanggil Gemini.

1. Buat key di https://aistudio.google.com/apikey
2. Vercel → project `dba-life` → **Settings → Environment Variables** → tambah:

| Nama | Nilai | Wajib |
|---|---|---|
| `GEMINI_API_KEY` | key dari AI Studio | ya |
| `GEMINI_MODEL` | default `gemini-2.5-flash` | tidak |
| `ADMIN_DAILY_LIMIT` | batas generate per admin per hari (default 60) | tidak |
| `CHAT_LIMIT_GUEST` / `CHAT_LIMIT_USER` | batas chat per hari tamu / akun (default 30 / 120) | tidak |
| `FIREBASE_SERVICE_ACCOUNT` | isi JSON Service Account Firebase (untuk kirim Web Push FCM saat pengguna di luar browser via `/api/notify`) | tidak |
| `CRON_SECRET` | token rahasia opsional untuk memicu `GET /api/notify` dari layanan cron berkala (mis. tiap 3 jam) | tidak |

3. **Deployments → Redeploy** (env baru berlaku setelah deploy ulang).
4. Cek: buka `https://NAMA.vercel.app/api/health` dan pastikan muncul `"gemini": true`.

Keamanan: endpoint hanya melayani pengguna yang login Firebase. Generate massal hanya untuk admin (`dbsim/admins/<UID> = true`), dan kuota harian dicatat di `dbsim/quota` (Rules hanya mengizinkan naik +1).

## A. Unggah ke GitHub (pakai laptop)
1. Ekstrak `dba-life.zip`.
2. Di https://github.com, klik **New repository**, beri nama `dba-life`, lalu **Create repository**.
3. Klik tautan **uploading an existing file**.
4. Buka folder hasil ekstrak, pilih **semua isinya** (bukan folder luarnya), lalu seret ke halaman GitHub.
5. Klik **Commit changes**.
6. Periksa: `vercel.json` dan folder `docs` harus terlihat di halaman utama repository.

## B. Deploy ke Vercel
1. Masuk ke https://vercel.com memakai akun GitHub.
2. **Add New > Project**, lalu **Import** repository `dba-life`.
3. Framework Preset: **Other**. Root Directory: biarkan `./`. Build Command: kosongkan. Output Directory sudah diatur oleh `vercel.json`.
4. Klik **Deploy**.

| Alamat | Halaman |
|---|---|
| `https://NAMA.vercel.app/` | simulator |
| `https://NAMA.vercel.app/tambah` atau `/pengajar` | panel pengajar (rewrite) |
| `https://NAMA.vercel.app/tambah.html` | panel pengajar (langsung) |

Setiap commit baru di GitHub otomatis dideploy ulang oleh Vercel.

## C. GitHub Pages (opsional, jika ingin selain Vercel)
**Settings > Pages > Deploy from a branch**, pilih `main` dan folder `/docs`, lalu **Save**.
GitHub Pages tidak membaca `vercel.json`, jadi `/tambah` dan `/pengajar` tidak berlaku. Gunakan `/tambah.html`.
Repository private memerlukan paket GitHub berbayar untuk Pages.

## D. Firebase (wajib agar realtime berfungsi)
Konfigurasi project `evermoreproject23` sudah ada di kedua file HTML. Semua data disimpan di bawah `dbsim/`.

1. **Authentication > Sign-in method**: aktifkan **Anonymous** dan **Email/Password**.
2. **Authentication > Users > Add user**: buat akun pengajar, salin **User UID**.
3. **Realtime Database > Rules**: tempel seluruh isi `firebase/database.rules.json`, lalu **Publish**.
   Rules ini menutup semua path di luar `dbsim/`. Kalau project dipakai aplikasi lain, gabungkan bloknya secara manual.
4. **Realtime Database > Data**: di dalam `dbsim`, tambahkan child `admins`, lalu di dalamnya key `<UID pengajar>` bernilai `true` (boolean).
   Admin lain cukup ditambahkan dengan cara yang sama, tanpa mengubah Rules.

Jangan menulis password pengajar di file mana pun. `apiKey` web Firebase memang terlihat publik, dan pelindungnya adalah Rules.
Kebalikannya, **API key Gemini bersifat rahasia** dan hanya boleh disimpan di Environment Variables Vercel.


## E. Cek setelah deploy
1. Buka alamat utama: kamar dan karakter muncul.
2. Buka `/tambah`: muncul form login dan tulisan "Terhubung ke Firebase".
3. Login, terbitkan satu materi.
4. Di HP, buka alamat utama, laptop, lalu **Materi**: materi tadi terlihat.

## Jika ada masalah
| Gejala | Penyebab dan solusi |
|---|---|
| Vercel menampilkan 404 NOT_FOUND | `vercel.json` atau `docs` tidak di akar repository. Pindahkan, atau isi Root Directory dengan folder yang memuat keduanya |
| Deploy gagal membaca `vercel.json` | Ada salah ketik JSON (koma berlebih, tanda petik). Salin ulang file asli |
| Login anonim gagal | Aktifkan **Anonymous** (langkah D1) |
| `auth/operation-not-allowed` saat login pengajar | Aktifkan **Email/Password** |
| `auth/invalid-credential` | Email atau password akun pengajar salah |
| `PERMISSION_DENIED` saat menyimpan | Rules belum di-Publish atau UID admin salah |
| "Mode lokal" di `/tambah` | Skrip Firebase gagal dimuat: periksa internet atau pemblokir iklan |
| "Gagal memuat mesin database" | cdnjs tidak terjangkau: periksa internet lalu muat ulang |

## Batasan
- Mesin SQL adalah SQLite; sintaks khusus MySQL tertentu tidak tersedia.
- User, GRANT, processlist, variabel server, terminal, dan CPU adalah simulasi.
- Penilaian berjalan di browser siswa sehingga bisa dicurangi. Jangan jadikan peringkat sebagai nilai resmi.

## Tahap 42: karakter anime 3D
- 7 karakter anime orisinal di bagian bawah pilihan wajah: Raihan, Kairo, Arsa, Genta, Sekar, Nara, Mika.
- Dibuat penuh dengan kode (`dev/src/anime.js`): tubuh, wajah berekspresi, rambut per helai, busana sendiri, garis tepi khas anime.
- Bisa diam, jalan, lari, duduk, melambai, berkedip, bicara.
- Busananya menyatu dengan karakter, jadi menu ganti baju tidak berlaku untuk mereka.

## Tahap 43: semua di kamar
- Dunia luar (perumahan, kafe, kantor, mall, bianglala, mobil) dihapus. Game berlangsung di kamar saja.
- Pintu terkunci permanen. Terbuka setelah semua misi bawaan di laptop selesai: karakter jatuh ke api (akhir cerita), lalu bisa "Hidup lagi". Data tidak dihapus.
- Mabar di kamar (menu Mabar): undang teman, teman menekan Terima. Butuh akun email dan sudah berteman. Maksimal 4 teman.
- Bu Rina, Pak Dimas, Sari, Nadia, Raka memakai tubuh realistis (dulu boneka kotak).
- Celana lebar dibentuk dari badan (tidak ditumpuk), tanpa saku/jahitan lama; hijab berhenti di bahu; tas jadi tas kotak.
- Menu utama dirampingkan: pintasan yang sudah ada di HUD, HP, atau laptop dihapus.

## Tahap 44: karakter Kia (18+)
- Karakter anime dewasa "Kia": sanggul, kacamata bulat, jam, kaos hijau, celana panjang.
- Hanya muncul di pilihan karakter jika umur yang diisi 18 tahun ke atas.

## Tahap 45: karakter Rea (18+)
- Rea memakai model Hana: rambut kuncir, kacamata bulat, jam, atasan olahraga hijau lengan pendek berlis putih, celana pendek hijau, sepatu kets.
- Ada di bagian "Pilih wajah", hanya muncul untuk umur 18 tahun ke atas.

## Tahap 46
- Fafa, Fuli, Feye: celana lebar dibuat ulang jadi satu bentuk menyambung dari pinggang (tanpa celah/benjolan), kaki asli di bawahnya disembunyikan, manset lengan dirapikan.
- Karakter cowok baru **Arka** (jaket cokelat, celana gelap, sepatu kets) di samping Fafa.
- Zoom karakter di lobi: cubit dua jari (HP/tablet), roda mouse, atau tombol +/−.
- Game tidak berjalan dan tidak bersuara sebelum pemain selesai memilih dan menekan mulai (`dev/src/gerbang.js`).

## Tahap 47
- Cerita pembuka baru (ada Ibu, atasan, Bu Rina) dan adegan akhir yang menampilkan semua karakter pilihan; bisa ditonton ulang dari lobi.
- Loading screen baru (langit senja, gunung, jalan, Fafa & Arka).
- Kamera lebih sensitif (slider sampai 3x), tombol sentuh di HP lebih besar, peta diturunkan agar tidak menabrak bilah atas.
- Laptop: tombol Layar penuh (F), bilah atas/bawah sembunyi dan muncul dengan klik dua kali atau sentuh tepi layar; cari aplikasi (Ctrl+K atau /), L = laptop, H = HP, B = lempar bantal, J = tepok jidat.
- Jendela menampilkan langit, gunung, sawah, jalan raya; waktu pagi/siang/sore/malam (tombol awan-matahari atau ketuk jendela).
- Kasur dan dapur bertekstur baru.
- Lempar bantal ke Kakak tutor: kaget, kesakitan, marah, ngambek, bisa dibujuk. Tepok jidat untuk diri sendiri.
- Dirapikan: ikon Instagram, WhatsApp desktop, Threads, YouTube, Herd, Duel, Telepon desktop, XAMPP, Tagihan, File Explorer, Browser tidak dipajang di desktop; HP hanya WhatsApp, RAIE, Telepon, App Store, Sync; 9 warga yang jarang dipakai dihapus.

## Pembaruan: tutorial otomatis dan kamar yang hidup

- Tutorial awal berupa adegan otomatis sampai tugas pertama terkirim.
- Remote TV dari jarak jauh, video tampil di layar TV kamar.
- Layar laptop dan monitor mengikuti keadaan permainan.
- Tas (roti, air, kopi), Kakak berjalan memutari perabot, pijat kaki di kasur/sofa, dan tidur bareng (18+, pasangan).
- Perbesar/perkecil pandangan dengan cubit layar atau roda mouse.


## Alur awal
1. Ketuk untuk mulai (layar penuh, mendatar; HP tegak diminta diputar).
2. Buat karakter: nama, umur, laki-laki/perempuan, wajah.
3. Prolog 3D bercabang: jawaban serius, ngawur, ngambek, atau tidur. Menunda membuat ceritanya lanjut ke besok paginya.
4. Pilih "Bangun dan main" atau "Ke lobi dulu".
5. Bangun tidur dengan menguap dan regangan, lalu tutorial. Petunjuk tombol muncul di atas layar.

## Halaman rumah
Keluar lewat pintu kamar. Ada kolam renang dan pelampung, air mancur, kebun dan pohon buah, WC bilas, jemuran, kursi santai, dan lampu pagar. Dekati bendanya lalu tekan tombol biru.

## Komplek
Ke gerbang, pilih "Joging / jalan komplek". Bisa joging otomatis, jalan bebas, mampir warung, dan sapa tetangga.
