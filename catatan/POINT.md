# POINT.md: Catatan Diskusi Proyek "Database Administrator Simulator"
Terakhir diperbarui: 25 Desember 2026 (tahap 4: struktur GitHub dan rewrites Vercel)

## Permintaan pengguna (lengkap)
1. Website Database Simulator seperti "simulator manusia": karakter mengerjakan tugas di laptop/komputer.
2. Tugas dan misi beragam, sesuai mata kuliah/pelajaran Database Administrator.
3. Grafis komputer lengkap: ikon asli, aplikasi, system, fungsi; bisa ngoding, atur database, preview nyata seperti website.
4. Level pemula sampai expert.
5. Firebase Realtime Database; ada tempat khusus memasukkan materi dan praktik.
6. HTML/CSS/JS dalam 1 file `index.html`, plus `tambah.html` dan lainnya; bisa deploy di GitHub dan Vercel.
7. Bisa dimainkan di HP, tablet, laptop.
8. Pahami dulu skill https://github.com/MengTo/Skills/tree/main/agent-skills/game-development
9. Catat setiap poin diskusi di POINT.md, terutama menjelang limit token, agar bisa dilanjutkan di akun lain.

## Skill yang sudah dibaca
ship-web-games, test-playable-web-games, design-glass-game-hud, build-game-audio-feedback (sisanya fokus Three.js 3D, tidak dipakai).

## Keputusan desain
- index.html: kamar + karakter (energi, fokus, XP, gaji) dan "OS" laptop (desktop, taskbar, jendela).
- Aplikasi: Email/Tiket, Materi, SQL Workbench, Code Editor + preview web, Browser, Terminal, ERD, Monitor Server, User & Hak Akses, Backup, Profil/Leaderboard, Pengaturan.
- SQL asli memakai sql.js (SQLite WASM); perintah DBA (CREATE USER, GRANT, dll.) disimulasikan.
- Level: Pemula, Menengah, Mahir, Expert.
- tambah.html: panel pengajar untuk materi dan praktik, dengan uji soal sebelum terbit.
- Tanpa config Firebase, aplikasi tetap jalan memakai localStorage (mode lokal).
- Tulis materi/praktik dilindungi Firebase Auth (akun admin) lewat database.rules.json.

## Status
- [x] Baca skill, rancang arsitektur
- [x] index.html: kamar 3D (Three.js + fallback 2D ringan) + karakter beranimasi (mengetik, pegang cangkir kopi, peregangan, tidur di kasur, jalan), OS laptop glassmorphism, 15 aplikasi, 29 misi bawaan
- [x] tambah.html: tambah/ubah/hapus materi & praktik, uji kunci, ekspor/impor JSON, **generate massal via AI Gemini** (diuji otomatis sebelum terbit)
- [x] api/: endpoint serverless Vercel (`/api/health`, `/api/generate`, `/api/chat`) dengan `GEMINI_API_KEY` aman di Environment Variables Vercel, verifikasi token Firebase, cek admin `dbsim/admins`, dan kuota harian anti-reset
- [x] Pembagian tugas hasil AI unik per pengguna (hash UID) + aplikasi **Review & Kuis** berkala (spaced repetition 1/3/7/14/30 hari)
- [x] Profil & Akun opsional (nama, tahun lahir, warna avatar, daftar/login Email+Password, link akun tamu tanpa hilang progres, cloud save sync)
- [x] Aplikasi **Teman & Chat** (5 karakter AI Gemini dengan filter usia <18 sahabat / 18+ pasangan sopan + tambah teman & chat realtime antar pengguna)
- [x] Aplikasi **Toko & Upgrade** (7 item upgrade dengan efek XP/gaji/energi/fokus + tampil di kamar 3D/2D)
- [x] **PWA Installable** (`manifest.json`, `icon-192.png`, `icon-512.png`, `firebase-messaging-sw.js`) + **Web Push FCM** (`api/notify.js`, registrasi token `dbsim/pushTokens`, pengingat berkala tiap 3 jam)
- [x] **Cloudinary Upload** (`nwtv2889` / `evermore_upload`) + aplikasi **File Explorer** (upload gambar/dokumen, pasang wallpaper kustom, foto profil, buat/edit skrip SQL)
- [x] **Mode Telepon** (`phone`): telepon suara dengan senior/teman/pasangan memakai Text-to-Speech sesuai gender + input suara mikrofon + telepon masuk otomatis jika kesulitan misi
- [x] **Centang Mode 18+ & Easter Egg** di Pengaturan (tema Cyberpunk 18+, mode pasangan sopan, perintah rahasia Terminal `matrix`, `hack`, `secret`, `sudo`)
- [x] **Misi tambahan** (32 misi bawaan: tambah CTE `h8`, Partisi Horizontal `x9`, Replikasi Trigger `x10`), **Sertifikat PNG per level**, **Musik Latar Lo-Fi (WebAudio)**, dan **Dashboard Progres Kelas + Ekspor CSV + Broadcast Push** di panel pengajar
- [x] Rules Firebase ketat (`firebase/database.rules.json`) + `README.md` diperbarui
- [x] Diuji di browser otomatis: 32/32 misi lulus, semua 17 aplikasi & panel pengajar lulus, layar 1280px dan 375px, 0 error JS
- [x] Pengguna: `GEMINI_API_KEY` aktif di Vercel (`/api/health` → `"gemini": true`)
- [ ] Pengguna: pasang `firebase/database.rules.json` terbaru di Firebase Console + buat `dbsim/admins/<UID> = true` (dan opsional `FIREBASE_SERVICE_ACCOUNT` di Vercel untuk push background luar browser)

## Struktur repository
docs/ (website), api/ (serverless Vercel untuk Gemini & FCM), firebase/, catatan/, dev/ (src, build.py, tes), vercel.json dan README.md di akar.
Rewrites: /tambah dan /pengajar ke /tambah.html.

## Struktur kode (di dalam dev/)
src/engine.js (Firebase, helper AI, Cloudinary, PWA/FCM, mesin SQL, penilai), src/missions.js, src/room3d.js (kamar 3D Three.js), src/app.js, src/app.css, src/tambah.js, *.tpl.html.
`python3 dev/build.py` menghasilkan index.html dan tambah.html. test_missions.js dan e2e.py untuk pengujian.

## Ide pengembangan berikutnya
Mode duel SQL / tantangan harian berjangka waktu, kostumisasi furnitur kamar 3D lanjutan, ekspor rapor PDF per siswa.

## Cara melanjutkan di akun lain
Unggah POINT.md ini beserta semua file proyek yang sudah ada, lalu tulis: "Lanjutkan proyek sesuai POINT.md".

## Tahap 18 (25 Des 2026)
Permintaan: karakter bisa digerakkan, sensor/motion, zoom dan kamera depan/belakang, animasi mengambil/minum/makan, tutorial terarah, README diperbarui.
Selesai: dev/src/room3d.js (gerak, 4 kamera, sensor, aksi benda), dev/src/guide.js (joystick, keyboard, tombol kamera, tutorial). Cache service worker dinaikkan ke dbalife-v3.
Diuji di browser otomatis 1280px dan 375px (tanpa Firebase/AI asli). Sensor belum diuji di HP fisik.

## Tahap 19 (25 Des 2026)
Permintaan: karakter penjelas dengan text-to-speech dan animasi. Selesai: Kak Dini di tutorial + tombol Jelaskan di tugas (dev/src/guide.js). /api/proxy diisolasi (CSP sandbox) dan pengalihan diperiksa. Belum diuji dengan suara asli di HP dan proxy di Vercel.
Masih terbuka (belum diperbaiki): proxy tanpa login/kuota; Mode 18+ hanya centang; rules Firebase menutup akses di luar dbsim; CRON_SECRET wajib diisi bila notifikasi dipakai.

## Tahap 26 (26 Des 2026)
- Permintaan: fix bug close, sensitivitas kamera, materi bertambah otomatis, misi explore, game lebih 3D (bukan hanya tombol/menu), pasang skill 3D MengTo.
- Selesai: lihat README bagian Tahap 26. Berkas baru: dev/src/autogen.js, dev/src/extras.js, .claude/skills/.
- Diuji di browser headless (390x780 dan 1280x760); belum diuji di HP asli, Firebase asli, dan Gemini.
- Ide lanjutan: interaksi server langsung di 3D, NPC pemberi tugas di perumahan, suara langkah dan lingkungan.

## Tahap 27 (26 Des 2026)
- Permintaan: lanjutkan, dan otomatiskan upload/deploy ke GitHub.
- Selesai: misi alarm server 3D (dev/src/incident3d.js), GitHub Actions (.github/workflows/otomatis.yml), package.json untuk uji.
- Cukup edit dev/src lalu push: build, uji, dan deploy berjalan otomatis.
- Jangan tambahkan script bernama "build" di package.json: Vercel akan menjalankannya saat deploy.

## Tahap 28 (26 Des 2026)
- Permintaan: cerita dan tutorial lebih interaktif, bisa bermain sendiri, bersuara, tidak kaku; terapkan skill game-development MengTo.
- Selesai: dev/src/cinema.js, Room3D.cine(), mode Putar otomatis. Diuji di browser headless tanpa suara asli.
- Belum: uji suara di HP asli; rekaman suara manusia (MP3) bisa menggantikan suara perangkat bila disediakan.

## Tahap 29 (26 Des 2026)
- Permintaan: loading terlalu cepat; iklan ada yang webview dan ada yang tab baru; cerita harus animasi layar penuh dengan alur, bukan kotak-kotak.
- Selesai: dev/src/cinema.js (film canvas), loading minimal 3 detik, openWebview() di dev/src/app.js. Kartu cerita lama di guide.js dan Room3D.cine() dihapus (diganti film).
- Diuji di browser headless (390x780 dan 1280x720): film, pilihan, lewati ke tutorial, putar ulang dari laptop, hadiah iklan. Belum: HP asli, suara asli, tampilan sponsor asli di webview (jaringan uji memblokirnya).
- Risiko: banyak jaringan iklan melarang klik berhadiah atau tampil di iframe; cek aturan sponsor agar akun tidak ditahan.

## Tahap 30 (26 Des 2026)
- Permintaan: simulator rumah (dapur, mie ayam online, TV YouTube/browser, rebahan), lantai keramik, plafon, kamera 360 dengan panah, karakter di tengah, tombol T, rambut, cat tembok di shop, mall/wisata, upgrade rumah, asisten AI.
- Selesai: dev/src/home.js (baru), room3d.js, world3d.js. Diuji di browser headless (1000x620 dan 390x780).
- Belum: HP asli, asisten AI dengan Gemini asli (baru jawaban offline yang diuji), mengendarai mobil, interior mall yang bisa dijelajahi, telepon suara dua arah dari tombol robot.
- Gaya visual masih kotak-kotak (low poly). Model manusia realistis perlu aset GLB berlisensi.

## Tahap 31 (26 Des 2026)
- Permintaan: semua jadi 3D (bukan menu/teks), tutorial sesuai tombol yang tampil, HUD bertahap, input nama dan pilih karakter.
- Aturan dari user: fitur baru harus berupa benda/ruangan 3D dengan animasi, jangan hanya modal teks.
- Selesai: dev/src/town3d.js (interior, bianglala, mengemudi), buat karakter dan menu berkelompok di home.js.
- Masih berupa panel: ujian/tugas di laptop, HP, toko OS, tagihan, absen kantor, ajak teman. Orang masih low poly (perlu aset GLB berlisensi).
- Diuji di browser headless (1000x620 dan 390x780). Belum HP asli.

## Tahap 32 (26 Des 2026)
- Permintaan: kamar 3D yang bisa dikelilingi, buka laptop secara 3D, tidur, Kak Dini datang dan bicara, karakter manusia realistis (bukan patung).
- Dikerjakan: dev/src/human.js (model Rocketbox + animasi), Human.attach pada rig lama, Room3D.toLaptop/diniVisit, pilihan karakter P.look (m1-m3, f1-f3, klasik).
- Aset: Microsoft Rocketbox Avatar Library (MIT). Wajib sertakan docs/assets/chars/LICENSE.txt.
- Diuji di browser tanpa kartu grafis (desktop dan ukuran HP). Belum diuji di HP asli dan suara asli.
- Belum: adegan tidur/duduk memakai pose sederhana (belum ada animasi naik ke kasur); benda di tangan belum pas sempurna dengan jari.

## Tahap 33 (26 Des 2026)
- Permintaan: pelajar & mahasiswa, outfit/hijab/aksesori/bentuk badan, batik, umur (di bawah 18 dibatasi), analog khusus HP, suara, rumah khas Indonesia, pintu, pacar, nametag kecil, cerita ramai, layar penuh, efek uang, garis arahan, warga bersifat.
- File baru: dev/src/wardrobe.js (motif, hijab, aksesori, badan), warga.js (umur, warga, pacar), suasana.js (suara, rumah, pintu, layar penuh). assets/chars/mask_*.png (peta bagian baju), story.webp (sprite cerita).
- ATURAN TETAP: romantis hanya pemain 18+ dengan karakter 18+. Karakter anak/remaja hanya teman.
- Batasan: motif mengganti warna/corak, bukan potongan baju (belum ada rok/sarung/kebaya 3D baru); wajah terbatas pada model yang ada; bentuk dada tidak disediakan, hanya lebar badan; umur diisi sendiri (tidak diverifikasi); layar penuh otomatis tidak didukung iPhone Safari.
- Belum diuji di HP asli, suara asli, dan multiplayer.

## Tahap 34 (26 Des 2026)
- File baru: dev/src/kasih.js (naskah per sifat, adegan pasangan, ikut, kunci pintu, header ringkas, kamera terbang, geser barang). api/chat.js: persona warga dewasa untuk curhat.
- ATURAN TETAP: adegan pasangan hanya 18+ dengan karakter 18+, sopan; "tidur bareng" berpakaian lengkap dan hanya tidur.
- Belum: gandengan tangan, adegan pasangan di luar rumah (di luar hanya mengikuti), suara asli dan AI curhat belum diuji di server.

## Tahap 35 (26 Des 2026)
- Permintaan: pemilihan baju dll harus 3D realistis, karakter berdiri dan sesuai pilihan.
- dev/src/studio.js (window.Studio) dipakai Creator, panel Baju & badan, dan kartu warga dari daftar. Jalankan build setelah ubah.
- Sebab tampil kartun: canWebGL() menolak 3D jika prefers-reduced-motion; syarat itu dihapus.
- Belum: hijab masih model sederhana (Nisa punya hijab bawaan yang paling nyata); pemilih rumah dan barang belum punya pratinjau 3D.

## Tahap 36 (26 Des 2026)
- Permintaan: referensi.zip (124 gambar) dijadikan 3D: karakter, pakaian, pemandangan, jalan, rumah, kamar, properti, latar lobi.
- KEPUTUSAN: foto orang tidak dipakai sama sekali (orang asli, ada pelajar berseragam tercampur foto sensual). Foto lain hanya inspirasi; tidak disalin ke repo (hak cipta tidak jelas).
- Selesai: dev/src/scenery.js (latar + window.Lobby + gerobak), neon kamar, 5 outfit.
- Belum dikerjakan dari referensi: rumah mewah dengan kolam, interior mobil & mobil sport, air terjun/pantai, mesin minuman, kamar gaming lengkap, pilihan warna HP.

## Tahap 37 (26 Des 2026)
- Permintaan: foto semua orang jadi referensi model (versi anime dll), ekspresi, gerakan, peta, tanpa menu cepat, laut, masuk rumah, kunci, air, pacar via HP/laptop, rumah mewah, daun & tanah realistis, antar paket, 120fps.
- Tetap: foto orang asli TIDAK dipakai sebagai acuan karakter; adegan 18+ tetap sopan.
- Selesai: dev/src/dunia.js (peta, jongkok/ekspresi, kurir), ekspresi di human.js, menu cepat disembunyikan, laptop hanya di kamar.
- Belum: laut/pantai, masuk rumah tetangga, animasi kunci, tekstur daun/tanah/rumput dan rumah mewah, cari pacar sebagai aplikasi di HP/laptop, jongkok di luar rumah. 120fps tergantung layar & perangkat (belum diukur di HP asli).

## Tahap 38 (26 Des 2026)
Permintaan: karakter wanita Asia muda yang cantik, outfit, peta bisa ditandai, tekstur asli di dalam/luar rumah, grafik lebih baik.
Dikerjakan: 4 karakter baru (library Rocketbox, MIT), 3 warga baru, rok panjang, 2 kacamata, peta besar + tanda, tekstur daun/genteng/trotoar/aspal/rumput/dinding/kasur.
Catatan: foto orang pada referensi tidak dipakai sebagai acuan karakter. Simpanan lama tetap memakai tampilan lama (ganti lewat menu atas > Nama & karakter).
Belum: laut/pantai, masuk rumah lain, animasi kunci, interior mobil, jongkok di luar, hijab masih sederhana, belum diuji di HP asli.

## Tahap 39 (26 Des 2026)
Permintaan: tambahkan Fafa (baju cokelat), Fuli (biru), Feye (hitam) dari lembar karakter.
Dikerjakan: preset busana + model dasar library, hijab lilit, kulot, tunik, tas, jam, kacamata; warga baru w_fafa, w_fuli, w_feye (dewasa).
Belum mirip penuh: wajah berasal dari library (bukan wajah di lembar), lipatan hijab masih sederhana. Agar persis perlu model 3D khusus (.glb/.fbx) dari pembuat model atau layanan image-to-3D.

## Tahap 40 (26 Des 2026)
Permintaan: slider wajah/badan, make up, jenggot, tato, model baju + angin, hijab mucuk, pilih kakak/pacar, teks lobi, foto pilihan asli.
Tidak dibuat: ukuran payudara/pantat dan tanpa busana (konten seksual).
Keterbatasan: tato hanya terlihat di baju lengan pendek; model rambut ikut pilihan wajah; tepi bawah hijab masih agak bergerigi; wajah belum semirip lembar karakter (perlu model 3D khusus).

## Tahap 41 (26 Des 2026)
Keluhan: hijab seperti pocong dan bolong, kacamata terlalu bawah.
Dikerjakan: hijab dibungkus dari bentuk kepala, pengatur posisi hijab dan kacamata.
Tetap tidak dibuat: pengatur ukuran payudara/bagian intim.

## Tahap 42 (26 Des 2026)
Permintaan: tambah karakter anime di pilihan bawah, 3D dan baju dibuat sendiri (tidak memakai baju lama).
Dikerjakan: 7 karakter orisinal dewasa, terinspirasi gaya busana referensi.
Tidak dibuat: tiruan karakter anime milik orang lain, karakter siswi, dada dibesarkan/terbuka, senjata.
Keterbatasan: belum semirip gambar referensi; belum bisa ganti baju/atur wajah; sendi tanpa kulit menyatu; belum diuji di HP asli.

## Tahap 43 (26 Des 2026)
Permintaan: hapus luar ruangan dan kafe, mabar undang-terima di kamar, pintu terkunci sampai tamat lalu jatuh ke api, perbaiki tekstur/hijab/baju, rampingkan menu, ganti karakter senior.
Keterbatasan: mabar baru diuji dengan database tiruan (belum dua HP asli); tiap pemain melihat dekorasi kamarnya sendiri; baju teman di mabar hanya garis besar.

## Tahap 44 (26 Des 2026)
Permintaan: karakter baru "Kia", muncul untuk usia 18+.
Dikerjakan: Kia versi berpakaian santai, proporsi wajar, terkunci usia.
Tidak dibuat: bikini, bentuk tubuh menonjol, atau tiruan dari gambar yang dikirim.

## Tahap 45 (26 Des 2026)
Permintaan: karakter "Rea" dengan baju olahraga hijau, usia 18+.
Dikerjakan: Rea di model Hana (f7), bentuk tubuh bawaan model.
Tidak dibuat: bentuk dada/pinggul seperti di gambar.

## Tahap 46 (26 Des 2026) — permintaan: rapikan tekstur Fafa/Fuli, zoom lobi 2 jari, cowok Gen-Z pendamping Fafa, jangan ada suara sebelum mulai
- Fafa, Fuli, Feye: celana lebar dibuat ulang jadi satu bentuk menyambung dari pinggang (tanpa celah/benjolan), kaki asli di bawahnya disembunyikan, manset lengan dirapikan.
- Karakter cowok baru **Arka** (jaket cokelat, celana gelap, sepatu kets) di samping Fafa.
- Zoom karakter di lobi: cubit dua jari (HP/tablet), roda mouse, atau tombol +/−.
- Game tidak berjalan dan tidak bersuara sebelum pemain selesai memilih dan menekan mulai (`dev/src/gerbang.js`).

## Tahap 47 (26 Des 2026) — permintaan: story & loading, kamera, tombol HP, layar penuh laptop, waktu & jendela, kasur/dapur, usil+bujuk, kurangi NPC/aplikasi
- Cerita pembuka baru (ada Ibu, atasan, Bu Rina) dan adegan akhir yang menampilkan semua karakter pilihan; bisa ditonton ulang dari lobi.
- Loading screen baru (langit senja, gunung, jalan, Fafa & Arka).
- Kamera lebih sensitif (slider sampai 3x), tombol sentuh di HP lebih besar, peta diturunkan agar tidak menabrak bilah atas.
- Laptop: tombol Layar penuh (F), bilah atas/bawah sembunyi dan muncul dengan klik dua kali atau sentuh tepi layar; cari aplikasi (Ctrl+K atau /), L = laptop, H = HP, B = lempar bantal, J = tepok jidat.
- Jendela menampilkan langit, gunung, sawah, jalan raya; waktu pagi/siang/sore/malam (tombol awan-matahari atau ketuk jendela).
- Kasur dan dapur bertekstur baru.
- Lempar bantal ke Kakak tutor: kaget, kesakitan, marah, ngambek, bisa dibujuk. Tepok jidat untuk diri sendiri.
- Dirapikan: ikon Instagram, WhatsApp desktop, Threads, YouTube, Herd, Duel, Telepon desktop, XAMPP, Tagihan, File Explorer, Browser tidak dipajang di desktop; HP hanya WhatsApp, RAIE, Telepon, App Store, Sync; 9 warga yang jarang dipakai dihapus.

## Tahap 48 (26 Des 2026) — permintaan: tekstur kain & baju bertabrakan, foto berbingkai emas, layar laptop, kursi, suasana kamar
- Selesai: tekstur anyaman kain kembali (polos karena perubahan Tahap 46), pinggang baju tidak lagi tembus celana.
- Selesai: foto Raihan berbingkai emas di dinding, layar laptop menampilkan desktop dan SQL Workbench, monitor kedua, CPU, keyboard, mouse, kursi lebih ramping.
- Selesai: cuaca berubah sendiri termasuk badai petir (tombol cuaca dihapus sesuai permintaan), gorden bisa dibuka tutup.
- Selesai: Kakak santai di sofa menonton TV (gaya YouTube) sambil pegang remote saat tidak dipanggil, label nama tanpa "Tutor", sapaan kecil di atas namanya, bisa duduk bareng di sofa.
- Catatan: foto_raihan.jpg ikut publik karena repo dan situs publik.
- Belum (Tahap 49): pasangan Kakak 18+ (peluk, cium, tidur bareng, pijat kaki, tanpa adegan 21+), shop gabungan diantar Kakak, meja makan, tutor menunjuk komponen, ganti baju Kakak, emote, warna dan hiasan kamar.
- Belum (Tahap 50): teman pasang PC di kamar, kerja bareng, obrolan suara WebRTC.

## Tahap 49 (26 Des 2026) — permintaan: story bareng Kakak, jelas sebagai game, kamar lega, barang bisa dipindah, dapur dan makan, suara badan, asisten AI
- Story: prolog baru 3D yang dimainkan (bukan film), Kakak (kakak tingkat, tetangga kos) menggantikan Ibu, layar judul "Play Game".
- Buka baju / bukain baju: tidak dibuat. Yang tersedia ganti baju dengan pakaian sopan.
- Kamar: susunan lebih lega (sofa, dapur, gitar, meja camilan digeser); tombol "Atur kamar" untuk memindah dan memutar barang (meja kerja dan lemari belum bisa).
- Meja makan dan tong sampah; mie ayam dimakan di meja dengan sumpit dan suara seruput, Kakak ikut duduk.
- Suara: langkah, napas saat capek, aduh saat kena bantal. Asisten AI bisa menyalakan/mematikan lampu, AC, TV, gorden.
- Belum: makan di sofa, memasak di panci sampai jadi makanan, pasangan Kakak 18+, shop gabungan, tutor menunjuk komponen, ganti baju Kakak, emote, warna kamar, mabar PC dan obrolan suara.

## Tahap 50 (26 Des 2026) — permintaan: hapus insiden luar ruangan, cari bug, bangun tidur disapa Kakak, rapikan HUD, hapus peta, interaksi penuh berbasis pilihan, HP nyata, off duty, TV layar penuh
- Bug diperbaiki: alarm merah sisa dunia luar (dimatikan; insiden tetap ada di aplikasi Insiden), suara langkah dobel, posisi bangun dari sofa/kasur yang sudah dipindah, rebahan di sofa dan kasur.
- Kristal XP di kamar dan peta mini dihapus sesuai permintaan.
- Bangun tidur lalu disapa Kakak (bersuara) dengan pilihan jawaban.
- Menu Kakak: ngobrol, sayang, pukul pelan, minta dilayani (kopi, masak, pijat kaki 18+), nonton, tanya database. Peluk dan cium hanya 18+ setelah jadian (akrab minimal 25). Tidak ada adegan 21+.
- HP 3D dipegang di depan dada, off duty, TV layar penuh, spanduk notifikasi hanya saat HP/laptop dibuka.
- Belum: tempel tautan YouTube sendiri ke TV, masak sampai jadi hidangan, shop gabungan, tutor menunjuk komponen, ganti baju Kakak, warna kamar, mabar PC dan obrolan suara.

## Tahap 51

- Tutorial awal berjalan otomatis seperti cerita: bangun, Kakak bicara, pemain berjalan ke laptop, Email Tugas dibuka, SQL diketik, dijalankan, dikirim. Hanya ada tombol Lewati. Diputar ulang: tugas tidak dikirim otomatis.
- TV bisa dinyalakan dari mana saja lewat remote; video YouTube ditempel di layar TV dalam kamar; layar penuh tetap ada.
- Layar laptop mencerminkan jendela, ketikan, dan hasil yang sedang terbuka; monitor menampilkan jumlah baris tabel asli, jam, XP, dan saldo.
- Tombol zoom dihapus atas permintaan (cubit layar atau roda mouse tetap bisa).
- Kakak memutari perabot (jalur.js) dan saling berhadapan saat menyapa dan berinteraksi.
- Benda dipegang tegak di tangan, spatula di atas panci, remote Kakak mendatar.
- Tas berisi roti, air, dan kopi; diisi ulang dari meja camilan.
- Posisi rebahan di kasur di bantal; pijat kaki di kasur dan sofa (18+); suapi, tos.
- Tidur bareng (18+, sudah jadian): peluk dan cium selamat malam, tidur berdampingan berpakaian lengkap, lampu mati, bangun pagi. Tanpa adegan seksual.
- Belum diuji: suara, video YouTube sungguhan, dan HP asli.


## Tahap 52–55 (26 Des 2026) — permintaan: perintah bebas ke Kakak, menu benda, jam realtime, jendela desa, teras, kamar mandi, proyektor, telepon suara, mode laptop, login Google, simpan online
- Jam dipindah ke tembok kanan: jarum, angka, dan digital, mengikuti jam asli perangkat (bisa dimatikan untuk loncat waktu).
- Jendela: gorden buka tutup, desa dengan sapi merumput dan burung. Teras depan rumah bisa didatangi.
- Kamar mandi berpintu: kloset, shower, ember dan kran, wastafel, saklar lampu, pemanas.
- Selimut bisa dipakai, dibuka, dirapikan; bantal guling dipindah agar tidak ditembus. Peluk, elus, dan pijat dilakukan di tempat (duduk/rebahan).
- Menu benda: kasur, sofa, dapur, gorden, jam, pintu, teras, kamar mandi, proyektor; emote sendiri atau bareng Kakak; jongkok untuk mencari koin dan mengelus kucing.
- Proyektor: cerita bersambung "Desa Data" 4 episode, pilihan di akhir episode tersimpan.
- Perintah bebas ke Kakak (ketik atau bicara) lewat api/agent.js (Gemini); tanpa AI memakai perintah sederhana. Peluk/cium/pijat hanya 18+.
- Telepon: suara bergantian otomatis, mikrofon bisa dimatikan untuk mengetik.
- Mode laptop: hanya tombol Tutup laptop (ketuk dua kali), menu daya (kunci, tidurkan, mulai ulang, matikan).
- Masuk/daftar dengan akun Google; status simpan online tampil di menu Akun.
- Belum diuji: AI Gemini sungguhan, pengenalan suara, suara, login Google, HP asli.
- Perlu diatur pemilik: Firebase Console > Authentication > aktifkan penyedia Google, dan tambahkan dbasim.vercel.app ke Authorized domains. GEMINI_API_KEY tetap hanya di Vercel.

## Tahap 56 (26 Des 2026) — permintaan: tombol kamera/AI di HUD, saklar nyata, kamera otomatis, animasi realistis, kopi, mie ayam, kerja Kakak, paket, RGB, halaman
- Tombol Kamera dan Asisten AI ada di HUD atas; panelnya muncul di tengah, bisa digeser dan ditutup.
- Kamera otomatis kembali pelan ke belakang karakter (bisa dimatikan); tetap bisa 360 derajat dan zoom.
- Saklar dinding LAMPU, AC, RGB dengan tuas yang bergerak; lampu RGB di pinggir plafon (warna bisa diganti).
- Laptop tersambung kabel ke monitor luar dan CPU. Pemantau layar AI hanya aktif saat laptop dibuka.
- Seduh kopi per langkah (kopi, gula, air panas, aduk, seruput). Mie ayam per suapan, bisa belikan porsi Kakak, menyuapi, atau Kakak masak lalu makan bareng.
- Kamar mandi bertahap di balik pintu tertutup (gantung baju, siram, tisu, cuci tangan).
- Kakak: percakapan bisa dibalas dan bervariasi, kerja cari uang (maks 3x sehari, tugas tetap dikerjakan pemain), ambil paket, ganti baju.
- Halaman berpagar dan gerbang, kotak paket di teras. TV: cari YouTube dari remot.
- Perbaikan: foto tidak tertimpa rak, jendela belakang bergambar desa dengan gorden, kaki Kakak tidak lagi masuk lantai, posisi kepala saat peluk/kecup, misi kristal yang mustahil diganti.
- Tidak dibuat: copot pakaian, mandi bareng, posisi saling menindih. Perintah seperti itu ditolak dengan halus. Peluk, cium, dan rebahan bareng hanya untuk 18+.
- Belum diuji: AI Gemini sungguhan, pencarian YouTube di server, suara, HP asli.

## Tahap 57 (26 Des 2026) — permintaan: TV nobar, pengaturan cuaca dan musim, baju lebih lengkap, ekspresi dan gerakan, lompat, gombalan dan tutor PDKT, Kakak tidur di sofa, samakan HP dan laptop, siap rilis
- Cuaca bisa dipilih (otomatis, cerah, mendung, hujan, badai) dan kilat/guntur bisa dimatikan.
- Musim: biasa, semi, kemarau, gugur, salju; berlaku di jendela, halaman, pohon, atap, dan partikel.
- TV: video yang sama tampil di TV kamar dan layar penuh, tetap berjalan saat remot ditutup, ada Nobar.
- Lemari: lengan pendek, crop top (18+), panjang celana, 6 jenis rok, motif, warna bebas, dan bisa untuk Kakak. Bagian yang terbuka digambar kulit, jadi celana bawaan tidak menimpa.
- Ekspresi: 20 gerakan, 9 wajah, emoji, untuk Aku/Kakak/Berdua. Spasi atau tombol panah untuk lompat dan bangun.
- Akademi: latihan PDKT bertahap dengan alasan tiap jawaban, bahan obrolan, gombalan (18+). Di bawah 18: latihan berteman.
- Kakak tidur di sofa saat kamu tidur di kasur. Bila sudah pasangan, "Ajak tidur bareng" tetap ada.
- Tombol Bantuan berisi panduan dan jalan ke Asisten AI.
- Perbaikan: kamera teras tidak lagi masuk atap, gerakan baru mengganti gerakan lama, tombol remot TV tidak terpotong di HP.
- Belum diuji: HP asli, YouTube sungguhan, suara, AI Gemini, login Google.
- Tahap 57b (27 Des 2026): mandi untuk 18+ kini terlihat. Karakter memakai kimono handuk tertutup, baju, hijab, sepatu, dan kaos kaki tampak di gantungan. Easter egg "Spa Time": ketuk bebek karet 3 kali. Di bawah 18 tetap di balik pintu. Tidak ada adegan lepas pakaian atau tampilan pakaian dalam.

## Tahap 58 (27 Des 2026) — tata letak dari screenshot
- Pintu kamar mandi diperlebar dan diberi kusen, tidak ada celah.
- Tong sampah pindah ke dekat dapur. Kasur dan lemari digeser, sakelar tidak menempel kusen pintu.
- Tembok depan diberi lukisan dan rak tanaman.
- Gantungan baju kamar mandi pindah ke dinding kanan, bebek ke pojok.

## Tahap 59 (27 Des 2026) — meja makan dan kamera
- Sumpit digenggam, mie terulur dari mangkuk, suapan ke mulut (diri sendiri dan Kakak).
- Setelah mie ada es teh dan buah penutup. Mangkuk buah di meja bisa dimakan kapan saja.
- Kamera adegan (makan, kopi, mandi) tidak terkunci: geser untuk memutar, cubit atau scroll untuk zoom.

## Tahap 60 (27 Des 2026) — teras, gerbang, pantai dan kafe
- Area teras diperluas sampai pagar, pagar kayu dibuka di tengah, tekstur rumput/kayu/dinding/atap/batu, jalan raya.
- Pintu dibuka dengan animasi saat keluar dan masuk. Gerbang bisa dibuka tutup.
- Pergi ke pantai atau kafe naik motor, mobil, Rajek (Rp12.000), atau dijemput teman, sendiri atau bareng Kakak. Ada adegan perjalanan berangkat dan pulang.
- Pantai: ombak, buih, payung, kursi santai, kelapa muda, istana pasir, gali lubang, pengunjung datang dan pergi.
- Kafe: barista, tamu datang dan pulang, pesan minum, duduk bersandar.
- Kegiatan kamar tidak tampil selama di luar.

## Tahap 61 (27 Des 2026) — HP seperti asli dan toko Raipee
- HP menyala dengan logo, layar kunci, beranda berwallpaper, aplikasi terpisah, kamera depan dan belakang, galeri, setelan.
- Raipee (HP, juga dibuka dari panel dekorasi laptop): perabot, bingkai foto dari Galeri, rak buku, lampu, hiasan. Diantar ke depan pintu.
- Barang bisa digeser, diputar, pindah dinding, disimpan, dijual. Cat, lantai, dan renovasi warna furnitur.
- Foto hanya disimpan di perangkat ini, tidak ikut Firebase.

## Tahap 62 (27 Des 2026) — keseharian
- Buku bisa dipilih dan dibaca (ada teks halamannya); kursi ditarik, diputar, lalu dikembalikan.
- Kopi di meja kerja bisa diminum. Saat duduk ada tombol Bersandar.
- Panel obrolan dan kegiatan tembus pandang dan bisa digeser.
- Lemari langsung membuka layar ganti baju, tutup kembali ke kamar.
- Mandi (18+): genangan yang tersedot, gayung, sabun, sampo, skincare. Wastafel: skincare dan tisu.
- Belum: animasi benda untuk buang air (tertutup pintu), dan uji di HP asli serta suara.

## Tahap 63: alur awal baru (27 Des 2026)
- Permintaan: layar penuh mendatar → loading → pilih karakter (gender) → prolog bercabang → pilih lobi/langsung main → tidur → bangun pelan-pelan → petunjuk tombol.
- "Ketuk untuk mulai" meminta layar penuh dan orientasi mendatar (browser butuh satu ketukan). HP yang tegak diminta diputar (iPhone tidak bisa dikunci otomatis), ada tombol main tegak.
- Buat karakter: pilih Laki-laki/Perempuan, daftar wajah mengikuti.
- Prolog: tiap bab punya jawaban ngawur, ngambek, atau tidur; tunda/bolos membuat cerita lanjut ke hari berikutnya. Ditutup adegan tidur.
- Bangun tidur: gumam, kucek mata, menguap, duduk di tepi kasur, regangan (tanpa desahan), bisa dilewati.
- Sisa permintaan besar berikutnya: tahap 64–68 (halaman dan kolam, komplek dan joging, pengaturan dan HP, meja kerja dan rumah, Kakak lebih hidup).

## Tahap 64: halaman modern (27 Des 2026)
- Buka pintu kamar sekarang terlihat halaman (bukan tembok); karakter berjalan melewati ambang pintu. Pintu teras berengsel.
- Lantai halaman dicor, halaman diperlebar, rumah lebih lebar.
- Kolam renang: berenang gaya bebas, mengambang di pelampung bebek, main air, tangga. Keluar kolam baju basah.
- WC luar untuk bilas dan ganti (di balik pintu tertutup), keranjang cucian, cuci dan jemur (kering 1 menit).
- Air mancur, kebun sayur, 4 lubang pohon buah (tanam, siram, petik), 3 kursi santai, es kelapa, musik.
- Lampu pagar dengan sakelar di gerbang, awan bergerak, burung, daun tertiup angin. Halaman hanya dirender saat di luar.
- Belum: pemain lain bergabung (baru tersedia 3 tempat santai), tempat simpan buah (kulkas, tahap 67).

## Tahap 65: komplek dan joging (27 Des 2026)
- Gerbang → "Joging / jalan komplek", sendiri atau ajak Kakak.
- Rumah tetangga 2 lantai bergerbang, taman, selokan, trotoar, warung, tiang dan kabel listrik, lampu jalan menyala malam, lampu merah.
- Kendaraan lewat: moge, bebek (astrea), matic, mobil dengan roda berputar; berhenti saat lampu merah atau ada kamu. Pejalan dan pelari.
- Joging/jalan otomatis keliling, atau jalan bebas pakai analog; jarak dan kalori; minum di warung; sapa tetangga.
- Panah petunjuk misi tidak ikut tampil di luar rumah.
- Komplek hanya dibuat dan dirender saat dikunjungi.
