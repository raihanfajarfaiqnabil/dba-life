# DBA Life: Database Administrator Simulator

## Struktur folder
```
(akar repository)
├── vercel.json              pengaturan Vercel (harus di akar)
├── README.md
├── docs/                    WEBSITE (hanya folder ini yang tayang)
│   ├── index.html           simulator siswa
│   └── tambah.html          panel pengajar
├── firebase/
│   └── database.rules.json  disalin manual ke Firebase Console
├── api/                     fungsi serverless Vercel (AI Gemini, key aman di server)
│   ├── _lib.js              verifikasi login, cek admin, kuota, panggil Gemini
│   ├── health.js            GET  /api/health   cek env sudah siap
│   ├── generate.js          POST /api/generate generate materi/tugas massal (admin)
│   └── chat.js              POST /api/chat     ngobrol dengan karakter AI
├── catatan/
│   └── POINT.md             catatan proyek
└── dev/                     kode sumber dan pengujian (opsional)
```
Folder website bernama `docs` karena GitHub Pages hanya bisa membaca akar repository atau folder `/docs`.
Setelah mengubah `dev/src/`, jalankan `python3 dev/build.py`. Jangan edit `docs/*.html` langsung bila memakai build, karena akan tertimpa.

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
