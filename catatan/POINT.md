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
- [x] index.html: kamar + karakter, OS laptop, 12 aplikasi, 29 misi (Pemula 7, Menengah 7, Mahir 7, Expert 8)
- [x] tambah.html: tambah/ubah/hapus materi dan praktik, uji kunci, ekspor/impor JSON
- [x] database.rules.json, README.md (panduan Firebase, GitHub, Vercel)
- [x] Diuji di browser otomatis: 29/29 misi lulus, layar 1280px dan 375px, tanpa error JavaScript (mode lokal)
- [x] Config Firebase pengguna (project evermoreproject23) dipasang; data di bawah path dbsim/
- [ ] Pengguna: aktifkan Anonymous + Email/Password, buat akun pengajar, pasang rules dengan UID admin
- [ ] Koneksi Firebase asli belum diuji
- [ ] Belum diuji di perangkat HP/tablet fisik

## Struktur repository
docs/ (website), firebase/, catatan/, dev/ (src, build.py, tes), vercel.json dan README.md di akar.
Rewrites: /tambah dan /pengajar ke /tambah.html.

## Struktur kode (di dalam dev/)
src/engine.js (Firebase, mesin SQL, penilai), src/missions.js, src/app.js, src/app.css, src/tambah.js, *.tpl.html.
`python3 dev/build.py` menghasilkan index.html dan tambah.html. test_missions.js dan e2e.py untuk pengujian.

## Ide pengembangan berikutnya
Kuis per materi, sertifikat per level, dashboard progres kelas untuk pengajar, misi tambahan (replikasi, partisi), musik latar.

## Cara melanjutkan di akun lain
Unggah POINT.md ini beserta semua file proyek yang sudah ada, lalu tulis: "Lanjutkan proyek sesuai POINT.md".
