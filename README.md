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
├── catatan/
│   └── POINT.md             catatan proyek
└── dev/                     kode sumber dan pengujian (opsional)
```
Folder website bernama `docs` karena GitHub Pages hanya bisa membaca akar repository atau folder `/docs`.
Setelah mengubah `dev/src/`, jalankan `python3 dev/build.py`. Jangan edit `docs/*.html` langsung bila memakai build, karena akan tertimpa.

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
3. **Realtime Database > Rules**:
   - Project khusus simulator: tempel seluruh isi `firebase/database.rules.json`.
   - Project dipakai aplikasi lain: **jangan timpa**, tambahkan hanya blok `"dbsim"` ke dalam `"rules"` yang ada.
   - Ganti `GANTI_DENGAN_UID_ADMIN` dengan UID pengajar, lalu **Publish**.

Jangan menulis password pengajar di file mana pun. `apiKey` web memang terlihat publik; pelindungnya adalah Rules.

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
