/* ---------- Modul Pendidikan DBA Lengkap (Pengertian, Fungsi, Sintaks, Praktik) & VS Code IDE + Terminal ---------- */
const CURRICULUM = [
  {
    id: 'cur_intro_db', level: 'Dasar', cat: 'Konsep', title: '1. Pengenalan Database & RDBMS',
    pengertian: 'Database (Basis Data) adalah kumpulan data terstruktur yang disimpan secara elektronik agar mudah diakses, dikelola, dan diperbarui. RDBMS (Relational Database Management System) seperti MySQL, PostgreSQL, dan SQLite menyimpan data dalam bentuk tabel (baris & kolom) yang saling berelasi.',
    fungsi: [
      'Menyimpan data aplikasi secara permanen, terorganisir, dan aman dari duplikasi.',
      'Memungkinkan pencarian, penyaringan, dan pelaporan data dalam hitungan milidetik.',
      'Menjaga integritas data melalui Primary Key, Foreign Key, dan transaksi ACID.'
    ],
    sintaks: `SHOW TABLES;\nSELECT sqlite_version() AS versi_db;`,
    contoh: 'Toko online menyimpan tabel `produk`, `pelanggan`, dan `pesanan` di dalam satu database RDBMS agar stok otomatis berkurang saat transaksi berhasil.',
    tips: 'Biasakan menamai tabel dengan huruf kecil dan konsisten (misal `produk`, `transaksi`), serta selalu miliki kolom `id` sebagai Primary Key.',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER, stok INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop Pro','Elektronik',12500000,8),(2,'Mouse Wireless','Aksesori',250000,40),(3,'Keyboard RGB','Aksesori',650000,15),(4,'Monitor 27"','Elektronik',3400000,6);`,
      sql: `-- Praktik 1: Tampilkan semua data dari tabel lab_produk\nSELECT * FROM lab_produk;`
    }
  },
  {
    id: 'cur_select', level: 'Dasar', cat: 'DQL', title: '2. SELECT, DISTINCT & Alias (AS)',
    pengertian: '`SELECT` adalah perintah utama SQL (Data Query Language) untuk membaca dan menampilkan data dari satu atau lebih tabel. `DISTINCT` menghapus nilai duplikat, sedangkan `AS` memberi nama alias pada kolom agar laporan lebih mudah dibaca.',
    fungsi: [
      'Mengambil seluruh kolom (`SELECT *`) atau hanya kolom tertentu yang dibutuhkan aplikasi.',
      'Menghitung ekspresi langsung (misal `harga * stok AS nilai_aset`).',
      'Menampilkan daftar kategori unik dengan `SELECT DISTINCT kategori`.'
    ],
    sintaks: `SELECT kolom1, kolom2 AS nama_baru\nFROM nama_tabel;\n\nSELECT DISTINCT kategori FROM lab_produk;`,
    contoh: 'Menampilkan nama produk, harga, dan total nilai stok (`harga * stok`) untuk laporan inventaris harian.',
    tips: 'Di sistem produksi besar, hindari `SELECT *` secara berlebihan—pilih kolom yang benar-benar dibutuhkan untuk menghemat bandwidth & memori server.',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER, stok INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop Pro','Elektronik',12500000,8),(2,'Mouse Wireless','Aksesori',250000,40),(3,'Keyboard RGB','Aksesori',650000,15),(4,'Monitor 27"','Elektronik',3400000,6);`,
      sql: `-- Praktik 2: Pilih kolom nama, harga & hitung nilai stok\nSELECT nama, kategori, harga, (harga * stok) AS nilai_stok\nFROM lab_produk;`
    }
  },
  {
    id: 'cur_where', level: 'Dasar', cat: 'DQL', title: '3. Filtering Data: WHERE, AND/OR, LIKE & IN',
    pengertian: 'Klausa `WHERE` digunakan untuk menyaring baris data berdasarkan kondisi logika tertentu sebelum ditampilkan, diubah, atau dihapus.',
    fungsi: [
      'Menyaring data berdasarkan angka (`>`, `<`, `>=`, `BETWEEN`), teks (`=`, `LIKE`), atau daftar nilai (`IN`).',
      'Menggabungkan beberapa syarat sekaligus menggunakan operator logika `AND`, `OR`, dan `NOT`.',
      'Mencegah operasi `UPDATE` atau `DELETE` menyentuh seluruh tabel secara tidak sengaja.'
    ],
    sintaks: `SELECT * FROM lab_produk\nWHERE kategori = 'Elektronik' AND harga >= 3000000;\n\nSELECT * FROM lab_produk WHERE nama LIKE '%Pro%';`,
    contoh: 'Mencari produk kategori Aksesori dengan stok di bawah 20 agar tim gudang bisa segera melakukan restock.',
    tips: 'Wildcard `%` pada `LIKE` cocok dengan teks sepanjang apa pun (`%kopi%` mencari kata "kopi" di mana saja).',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER, stok INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop Pro','Elektronik',12500000,8),(2,'Mouse Wireless','Aksesori',250000,40),(3,'Keyboard RGB','Aksesori',650000,15),(4,'Monitor 27"','Elektronik',3400000,6),(5,'Headset Pro','Aksesori',890000,12);`,
      sql: `-- Praktik 3: Saring produk dengan stok <= 15 dan nama mengandung 'Pro' atau kategori Elektronik\nSELECT nama, kategori, harga, stok\nFROM lab_produk\nWHERE stok <= 15 AND (kategori = 'Elektronik' OR nama LIKE '%Pro%');`
    }
  },
  {
    id: 'cur_order_limit', level: 'Dasar', cat: 'DQL', title: '4. Pengurutan & Paginasi: ORDER BY, LIMIT & OFFSET',
    pengertian: '`ORDER BY` mengurutkan hasil query secara menaik (`ASC`) atau menurun (`DESC`). `LIMIT` membatasi jumlah baris yang dikembalikan, dan `OFFSET` melompati sejumlah baris untuk membuat halaman (pagination).',
    fungsi: [
      'Menampilkan produk termurah, termahal, atau leaderboard skor tertinggi (`ORDER BY skor DESC LIMIT 5`).',
      'Mengimplementasikan halaman 1, 2, 3 pada daftar produk e-commerce.',
      'Menjaga performa UI agar tidak merender ribuan baris sekaligus.'
    ],
    sintaks: `SELECT nama, harga FROM lab_produk\nORDER BY harga DESC\nLIMIT 3 OFFSET 0;`,
    contoh: 'Mengambil 3 produk paling mahal di katalog untuk ditampilkan di bagian "Featured Products".',
    tips: 'Jika tidak ditulis, arah default `ORDER BY` adalah `ASC` (kecil ke besar / A ke Z).',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER, stok INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop Pro','Elektronik',12500000,8),(2,'Mouse Wireless','Aksesori',250000,40),(3,'Keyboard RGB','Aksesori',650000,15),(4,'Monitor 27"','Elektronik',3400000,6),(5,'SSD NVMe 1TB','Komponen',1450000,22);`,
      sql: `-- Praktik 4: Tampilkan 3 produk termahal\nSELECT nama, kategori, harga\nFROM lab_produk\nORDER BY harga DESC\nLIMIT 3;`
    }
  },
  {
    id: 'cur_dml', level: 'Dasar', cat: 'DML', title: '5. Manipulasi Data (DML): INSERT, UPDATE & DELETE',
    pengertian: 'DML (Data Manipulation Language) adalah kelompok perintah untuk menambah (`INSERT`), mengubah (`UPDATE`), dan menghapus (`DELETE`) data di dalam tabel.',
    fungsi: [
      '`INSERT INTO`: memasukkan baris data baru (misal pendaftaran user atau pesanan baru).',
      '`UPDATE ... SET`: memperbarui kolom tertentu seperti mengubah stok atau status pengiriman.',
      '`DELETE FROM`: menghapus baris usang atau data uji.'
    ],
    sintaks: `INSERT INTO lab_produk (nama, kategori, harga, stok) VALUES ('Webcam HD', 'Aksesori', 480000, 18);\nUPDATE lab_produk SET stok = stok - 1 WHERE id = 1;\nDELETE FROM lab_produk WHERE stok = 0;`,
    contoh: 'Menambah produk baru ke katalog, lalu menaikkan harga monitor sebesar Rp100.000.',
    tips: 'SELALU cek klausa `WHERE` dengan `SELECT` terlebih dahulu sebelum menjalankan `UPDATE` atau `DELETE` di database produksi!',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER, stok INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop Pro','Elektronik',12500000,8),(2,'Mouse Wireless','Aksesori',250000,40);`,
      sql: `-- Praktik 5: Tambah 1 produk baru, update stok, lalu tampilkan hasilnya\nINSERT INTO lab_produk (id, nama, kategori, harga, stok) VALUES (3, 'Webcam 4K', 'Aksesori', 750000, 10);\nUPDATE lab_produk SET stok = 35 WHERE id = 2;\nSELECT * FROM lab_produk;`
    }
  },
  {
    id: 'cur_agg', level: 'Menengah', cat: 'Agregasi', title: '6. Fungsi Agregasi: COUNT, SUM, AVG, MIN, MAX & GROUP BY',
    pengertian: 'Fungsi agregasi merangkum banyak baris data menjadi satu nilai statistik. Klausa `GROUP BY` mengelompokkan baris berdasarkan kolom tertentu, dan `HAVING` menyaring hasil setelah pengelompokan.',
    fungsi: [
      'Menghitung total omzet (`SUM`), jumlah transaksi (`COUNT`), rata-rata harga (`AVG`), serta nilai `MIN`/`MAX`.',
      'Membuat laporan ringkasan per kategori, per kota, atau per bulan dengan `GROUP BY`.',
      'Menyaring grup tertentu menggunakan `HAVING` (berbeda dengan `WHERE` yang menyaring sebelum grup).'
    ],
    sintaks: `SELECT kategori, COUNT(*) AS jml, SUM(stok) AS total_stok, AVG(harga) AS rata_harga\nFROM lab_produk\nGROUP BY kategori\nHAVING COUNT(*) >= 2;`,
    contoh: 'Dashboard admin menghitung jumlah produk dan total stok untuk masing-masing kategori.',
    tips: 'Ingat urutan eksekusi SQL: `FROM` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `ORDER BY` -> `LIMIT`.',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_penjualan;
CREATE TABLE lab_penjualan (id INTEGER PRIMARY KEY, kota TEXT, produk TEXT, total INTEGER);
INSERT INTO lab_penjualan VALUES (1,'Jakarta','Laptop',12500000),(2,'Bandung','Mouse',250000),(3,'Jakarta','Keyboard',650000),(4,'Surabaya','Monitor',3400000),(5,'Bandung','SSD',1450000),(6,'Jakarta','Headset',890000);`,
      sql: `-- Praktik 6: Hitung jumlah transaksi & total omzet per kota\nSELECT kota, COUNT(*) AS transaksi, SUM(total) AS omzet, ROUND(AVG(total)) AS rata_rata\nFROM lab_penjualan\nGROUP BY kota\nORDER BY omzet DESC;`
    }
  },
  {
    id: 'cur_join', level: 'Menengah', cat: 'Relasi', title: '7. Relasi Tabel: INNER JOIN & LEFT JOIN',
    pengertian: '`JOIN` menggabungkan baris dari dua atau lebih tabel berdasarkan kolom relasi (biasanya `Foreign Key` ke `Primary Key`). `INNER JOIN` hanya menampilkan data yang cocok di kedua tabel, sedangkan `LEFT JOIN` mempertahankan semua baris dari tabel kiri meski belum punya pasangan di kanan.',
    fungsi: [
      'Menghindari pengulangan data (normalisasi) dengan memisahkan tabel `pelanggan` dan `pesanan`.',
      'Menampilkan nama pelanggan di samping daftar pesanannya secara dinamis.',
      'Menemukan pelanggan yang belum pernah bertransaksi (`LEFT JOIN ... WHERE pesanan.id IS NULL`).'
    ],
    sintaks: `SELECT p.nama, o.tanggal, o.total\nFROM pelanggan p\nLEFT JOIN pesanan o ON o.pelanggan_id = p.id;`,
    contoh: 'Menggabungkan tabel `karyawan` dengan `departemen` agar laporan menampilkan nama divisi, bukan sekadar angka ID.',
    tips: 'Gunakan alias pendek (`p`, `o`) saat menulis `JOIN` agar query ringkas dan hindari error "ambiguous column name".',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_pelanggan;
DROP TABLE IF EXISTS lab_pesanan;
CREATE TABLE lab_pelanggan (id INTEGER PRIMARY KEY, nama TEXT, kota TEXT);
CREATE TABLE lab_pesanan (id INTEGER PRIMARY KEY, pelanggan_id INTEGER, item TEXT, total INTEGER);
INSERT INTO lab_pelanggan VALUES (1,'Andi','Jakarta'),(2,'Sari','Bandung'),(3,'Raka','Surabaya');
INSERT INTO lab_pesanan VALUES (101,1,'Laptop Pro',12500000),(102,1,'Mouse',250000),(103,2,'Monitor',3400000);`,
      sql: `-- Praktik 7: Gabungkan pelanggan & pesanan dengan LEFT JOIN (Raka tetap muncul walau 0 pesanan)\nSELECT p.nama, p.kota, COALESCE(o.item, '(Belum order)') AS item, COALESCE(o.total, 0) AS total\nFROM lab_pelanggan p\nLEFT JOIN lab_pesanan o ON o.pelanggan_id = p.id;`
    }
  },
  {
    id: 'cur_ddl', level: 'Menengah', cat: 'DDL', title: '8. Desain Skema (DDL): CREATE TABLE, Constraints & ALTER',
    pengertian: 'DDL (Data Definition Language) mendefinisikan struktur database: membuat tabel (`CREATE TABLE`), mengubah struktur (`ALTER TABLE`), dan menghapus tabel (`DROP TABLE`) beserta aturan integritas (Constraints).',
    fungsi: [
      '`PRIMARY KEY`: identitas unik tiap baris.',
      '`NOT NULL`, `UNIQUE`, `CHECK`, `DEFAULT`: mencegah data rusak atau kosong masuk ke tabel.',
      '`FOREIGN KEY`: menjamin relasi antar tabel tetap valid.'
    ],
    sintaks: `CREATE TABLE karyawan (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  nama TEXT NOT NULL,\n  email TEXT UNIQUE NOT NULL,\n  gaji INTEGER CHECK (gaji >= 0) DEFAULT 5000000\n);`,
    contoh: 'Membuat tabel `absensi` dengan Foreign Key merujuk ke tabel `karyawan`.',
    tips: 'Selalu rancang tipe data dan constraint sejak awal agar aplikasi tidak perlu terus-terusan membersihkan data kotor.',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_karyawan;`,
      sql: `-- Praktik 8: Buat tabel lab_karyawan dengan constraint lalu isi data\nCREATE TABLE lab_karyawan (\n  id INTEGER PRIMARY KEY,\n  nama TEXT NOT NULL,\n  email TEXT UNIQUE NOT NULL,\n  gaji INTEGER CHECK(gaji > 0)\n);\nINSERT INTO lab_karyawan VALUES (1,'Dini','dini@dba.id',12000000),(2,'Budi','budi@dba.id',8500000);\nSELECT * FROM lab_karyawan;`
    }
  },
  {
    id: 'cur_subquery_cte', level: 'Menengah', cat: 'Lanjutan', title: '9. Subquery & CTE (WITH Clause)',
    pengertian: 'Subquery adalah query yang berada di dalam query lain. CTE (Common Table Expression) menggunakan kata kunci `WITH` untuk menulis query sementara yang rapi, mudah dibaca, dan dapat dipakai ulang dalam satu statement.',
    fungsi: [
      'Membandingkan nilai baris terhadap nilai agregat (misal produk dengan harga di atas rata-rata).',
      'Memecah query laporan kompleks menjadi langkah-langkah logis yang bersih.',
      'Menghindari nested subquery berlapis yang membingungkan tim developer.'
    ],
    sintaks: `WITH rata AS (SELECT AVG(harga) AS avg_h FROM lab_produk)\nSELECT nama, harga FROM lab_produk, rata\nWHERE harga > avg_h;`,
    contoh: 'Menampilkan semua karyawan yang gajinya lebih tinggi dari rata-rata gaji perusahaan.',
    tips: 'Jika subquery dipakai lebih dari sekali atau lebih dari 2 tingkat, ubahlah menjadi CTE (`WITH ... AS (...)`).',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, harga INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop',12500000),(2,'Mouse',250000),(3,'Keyboard',650000),(4,'Monitor',3400000),(5,'SSD',1450000);`,
      sql: `-- Praktik 9: Pakai CTE untuk mencari produk di atas harga rata-rata\nWITH statistik AS (\n  SELECT AVG(harga) AS rata_harga FROM lab_produk\n)\nSELECT p.nama, p.harga, ROUND(s.rata_harga) AS rata_rata\nFROM lab_produk p, statistik s\nWHERE p.harga > s.rata_harga;`
    }
  },
  {
    id: 'cur_view_idx', level: 'Menengah', cat: 'Performa', title: '10. VIEW & INDEX (Optimasi Kecepatan Query)',
    pengertian: '`VIEW` adalah tabel virtual yang menyimpan query SQL sehingga bisa diakses layaknya tabel biasa. `INDEX` adalah struktur data pencarian cepat (B-Tree) agar database tidak perlu membaca seluruh tabel (Full Table Scan).',
    fungsi: [
      '`VIEW` menyederhanakan query laporan rumit dan membatasi kolom sensitif (seperti password/gaji) dari pengguna biasa.',
      '`INDEX` mempercepat pencarian `WHERE`, `JOIN`, dan `ORDER BY` hingga 100x lebih kencang pada tabel jutaan baris.',
      '`EXPLAIN QUERY PLAN` membantu DBA memverifikasi apakah index benar-benar digunakan.'
    ],
    sintaks: `CREATE INDEX idx_produk_kat ON lab_produk(kategori);\nCREATE VIEW v_produk_aktif AS SELECT id, nama, harga FROM lab_produk WHERE stok > 0;\nEXPLAIN QUERY PLAN SELECT * FROM lab_produk WHERE kategori = 'Elektronik';`,
    contoh: 'Menambahkan index pada kolom `email` dan `created_at` agar login dan pencarian riwayat transaksi tetap instan.',
    tips: 'Jangan membuat terlalu banyak index pada tabel yang sangat sering di-`INSERT`/`UPDATE`, karena setiap tulis harus memperbarui index juga.',
    practice: {
      setup: `DROP VIEW IF EXISTS v_elektronik;
DROP TABLE IF EXISTS lab_produk;
CREATE TABLE lab_produk (id INTEGER PRIMARY KEY, nama TEXT, kategori TEXT, harga INTEGER);
INSERT INTO lab_produk VALUES (1,'Laptop','Elektronik',12500000),(2,'Mouse','Aksesori',250000),(3,'Monitor','Elektronik',3400000);`,
      sql: `-- Praktik 10: Buat Index + View lalu cek EXPLAIN QUERY PLAN\nCREATE INDEX idx_kat ON lab_produk(kategori);\nCREATE VIEW v_elektronik AS SELECT nama, harga FROM lab_produk WHERE kategori = 'Elektronik';\nEXPLAIN QUERY PLAN SELECT * FROM lab_produk WHERE kategori = 'Elektronik';\nSELECT * FROM v_elektronik;`
    }
  },
  {
    id: 'cur_tx', level: 'Mahir', cat: 'Keandalan', title: '11. Transaksi ACID (BEGIN, COMMIT & ROLLBACK)',
    pengertian: 'Transaksi memastikan sekumpulan operasi SQL dieksekusi sebagai satu kesatuan utuh (All-or-Nothing) berdasarkan prinsip **ACID** (Atomicity, Consistency, Isolation, Durability).',
    fungsi: [
      'Menjamin transfer saldo antar rekening: jika pengirim didebit tapi kredit penerima gagal, seluruh transaksi dibatalkan (`ROLLBACK`).',
      'Mencegah data setengah jadi saat server mati mendadak.',
      'Menjaga konsistensi stok barang saat banyak pengguna checkout bersamaan.'
    ],
    sintaks: `BEGIN TRANSACTION;\nUPDATE akun SET saldo = saldo - 500000 WHERE id = 1;\nUPDATE akun SET saldo = saldo + 500000 WHERE id = 2;\nCOMMIT; -- atau ROLLBACK jika gagal`,
    contoh: 'Transfer saldo RAIE antar pengguna membungkus potongan saldo, penambahan saldo, dan pencatatan mutasi dalam satu transaksi.',
    tips: 'Usahakan transaksi berlangsung sesingkat mungkin agar tidak mengunci baris terlalu lama (lock contention).',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_akun;
CREATE TABLE lab_akun (id INTEGER PRIMARY KEY, pemilik TEXT, saldo INTEGER);
INSERT INTO lab_akun VALUES (1,'Raihan',2000000),(2,'Nadia',500000);`,
      sql: `-- Praktik 11: Transfer Rp250.000 dalam 1 transaksi aman\nBEGIN TRANSACTION;\nUPDATE lab_akun SET saldo = saldo - 250000 WHERE id = 1;\nUPDATE lab_akun SET saldo = saldo + 250000 WHERE id = 2;\nCOMMIT;\nSELECT * FROM lab_akun;`
    }
  },
  {
    id: 'cur_window', level: 'Mahir', cat: 'Analitik', title: '12. Window Functions (ROW_NUMBER, RANK, SUM OVER)',
    pengertian: 'Window Function melakukan perhitungan lintas sekumpulan baris terkait tanpa menggabungkan baris seperti `GROUP BY`, sehingga detail tiap baris tetap utuh.',
    fungsi: [
      'Membuat peringkat/ranking penjualan per kategori (`RANK() OVER (PARTITION BY ...)`).',
      'Menghitung saldo berjalan (running total) transaksi harian (`SUM(nominal) OVER (ORDER BY id)`).',
      'Membandingkan data hari ini dengan kemarin menggunakan `LAG()` dan `LEAD()`.'
    ],
    sintaks: `SELECT nama, kategori, harga,\n  RANK() OVER (PARTITION BY kategori ORDER BY harga DESC) AS peringkat\nFROM lab_produk;`,
    contoh: 'Mencari 2 produk terlaris di setiap kategori secara bersamaan dalam satu query analitik.',
    tips: '`PARTITION BY` membagi jendela per grup, sedangkan `ORDER BY` menentukan urutan perhitungan di dalam tiap grup.',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_nilai;
CREATE TABLE lab_nilai (nama TEXT, divisi TEXT, skor INTEGER);
INSERT INTO lab_nilai VALUES ('Andi','DBA',95),('Sari','DBA',88),('Raka','Backend',92),('Nadia','Backend',97),('Budi','DBA',91);`,
      sql: `-- Praktik 12: Ranking skor tertinggi per divisi dengan Window Function\nSELECT nama, divisi, skor,\n  RANK() OVER (PARTITION BY divisi ORDER BY skor DESC) AS peringkat_divisi\nFROM lab_nilai;`
    }
  },
  {
    id: 'cur_norm', level: 'Mahir', cat: 'Arsitektur', title: '13. Normalisasi Database (1NF, 2NF, 3NF)',
    pengertian: 'Normalisasi adalah proses merancang struktur tabel secara sistematis untuk menghilangkan redundansi data dan mencegah anomali saat insert, update, atau delete.',
    fungsi: [
      '**1NF**: setiap kolom berisi satu nilai atomik (tidak menyimpan daftar koma seperti `"Mouse, Keyboard"` dalam 1 sel).',
      '**2NF**: setiap kolom non-key bergantung penuh pada seluruh Primary Key.',
      '**3NF**: tidak ada ketergantungan transitif (kolom non-key tidak bergantung pada kolom non-key lain).'
    ],
    sintaks: `-- Contoh 3NF: pisahkan tabel master & detail\nCREATE TABLE kategori (id INTEGER PRIMARY KEY, nama TEXT UNIQUE);\nCREATE TABLE barang (id INTEGER PRIMARY KEY, nama TEXT, kategori_id INTEGER REFERENCES kategori(id));`,
    contoh: 'Memisahkan `alamat_pelanggan` dari tabel `transaksi` agar saat pelanggan pindah rumah, kita cukup update 1 baris di tabel `pelanggan`.',
    tips: 'Normalisasi hingga 3NF adalah standar industri OLTP; denormalisasi hanya dilakukan secara sadar untuk kebutuhan analitik/reporting skala besar.',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_barang;
DROP TABLE IF EXISTS lab_kat;
CREATE TABLE lab_kat (id INTEGER PRIMARY KEY, nama TEXT);
CREATE TABLE lab_barang (id INTEGER PRIMARY KEY, nama TEXT, kat_id INTEGER REFERENCES lab_kat(id), harga INTEGER);
INSERT INTO lab_kat VALUES (1,'Perangkat Keras'),(2,'Jaringan');
INSERT INTO lab_barang VALUES (1,'Router Wi-Fi 6',2,950000),(2,'SSD Server 2TB',1,2800000);`,
      sql: `-- Praktik 13: Query skema 3NF yang rapi\nSELECT b.nama AS barang, k.nama AS kategori, b.harga\nFROM lab_barang b JOIN lab_kat k ON k.id = b.kat_id;`
    }
  },
  {
    id: 'cur_backup_sec', level: 'Mahir', cat: 'Keamanan', title: '14. Keamanan DBA, SQL Injection & Backup Recovery',
    pengertian: 'DBA bertanggung jawab atas ketersediaan (High Availability), pencadangan berkala (`mysqldump`), hak akses minimal (Least Privilege), dan pencegahan serangan SQL Injection.',
    fungsi: [
      'Mencegah SQL Injection dengan **Prepared Statements / Parameterized Queries** (jangan pernah menyambung string input user langsung ke SQL).',
      'Menjalankan strategi backup **3-2-1** (3 salinan, 2 media berbeda, 1 di luar lokasi/cloud) dan rutin menguji restore.',
      'Memantau slow query & koneksi aktif (`SHOW PROCESSLIST`) untuk mencegah downtime server.'
    ],
    sintaks: `-- AMAN (Parameterized): SELECT * FROM users WHERE email = ?;\n-- BERBAHAYA: "SELECT * FROM users WHERE email = '" + input + "'";\n\n-- Cek proses & backup di Terminal DBA:\nSHOW PROCESSLIST;`,
    contoh: 'Saat ada lonjakan trafik atau error human error (`DROP TABLE`), DBA melakukan restore dari snapshot terakhir agar bisnis pulih dalam menit.',
    tips: 'Backup yang tidak pernah diuji restore-nya sama saja dengan tidak punya backup!',
    practice: {
      setup: `DROP TABLE IF EXISTS lab_audit;
CREATE TABLE lab_audit (id INTEGER PRIMARY KEY, aksi TEXT, aktor TEXT, status TEXT);
INSERT INTO lab_audit VALUES (1,'Daily Backup','cron_dba','OK'),(2,'Grant ReadOnly','admin','OK'),(3,'Blocked SQLi Attempt','waf','BLOCKED');`,
      sql: `-- Praktik 14: Periksa log audit keamanan & proses server aktif\nSELECT * FROM lab_audit;\nSHOW PROCESSLIST;`
    }
  }
];

const IDE_APPS = {
  /* ---------- Modul Materi Lengkap: Kurikulum 14 Topik + Materi Misi + Pengajar + Praktik Langsung ---------- */
  materi(el) {
    let tab = el._tab || 'kurikulum', query = '';
    const render = () => {
      el._tab = tab;
      const cur = mission();
      const allM = materiList().concat(missions().filter(m => m.materi));
      el.innerHTML = `<div style="display:flex;flex-direction:column;height:100%;gap:8px">
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button data-mt="kurikulum" class="${tab === 'kurikulum' ? 'pri' : ''}">${ic('book-open')} Kurikulum Lengkap (${CURRICULUM.length})</button>
          <button data-mt="misi" class="${tab === 'misi' ? 'pri' : ''}">${ic('mail')} Materi Misi (${allM.length})</button>
          <input id="matSearch" placeholder="Cari topik, fungsi, atau perintah SQL..." value="${esc(query)}" aria-label="Cari materi" style="flex:1;min-width:160px">
        </div>
        <div id="matList" style="flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px"></div>
      </div>`;
      $$('[data-mt]', el).forEach(b => b.onclick = () => { tab = b.dataset.mt; render(); });
      const list = $('#matList', el);
      const draw = q => {
        query = q;
        const lq = q.toLowerCase();
        if (tab === 'kurikulum') {
          const items = CURRICULUM.filter(c => (c.title + c.cat + c.level + c.pengertian + c.fungsi.join(' ') + c.sintaks).toLowerCase().includes(lq));
          list.innerHTML = items.map((c, idx) => `<details class="card" ${idx === 0 && !lq ? 'open' : ''}>
            <summary style="cursor:pointer;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <b style="flex:1">${esc(c.title)}</b>
              <span class="tag ok">${esc(c.cat)}</span>
              <span class="tag">${esc(c.level)}</span>
            </summary>
            <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;font-size:13px">
              <div><b style="color:var(--acc)"><i class="fa-solid fa-circle-info"></i> Pengertian</b><p style="margin:4px 0 0;color:#e2e8f0">${esc(c.pengertian)}</p></div>
              <div><b style="color:#34d399"><i class="fa-solid fa-gears"></i> Fungsi &amp; Kegunaan</b>
                <ul style="margin:4px 0 0 18px;padding:0;color:#cbd5e1">${c.fungsi.map(f => `<li style="margin:2px 0">${md(f)}</li>`).join('')}</ul>
              </div>
              <div><b style="color:#fbbf24"><i class="fa-solid fa-code"></i> Sintaks &amp; Contoh Nyata</b>
                <pre style="margin:4px 0;background:#020617;padding:8px 10px;border-radius:8px;border:1px solid var(--bd);overflow:auto"><code>${esc(c.sintaks)}</code></pre>
                <div class="mut" style="font-size:12px"><b>Studi Kasus:</b> ${esc(c.contoh)}</div>
              </div>
              <div style="background:rgba(56,189,248,.08);border-left:3px solid var(--acc);padding:7px 10px;border-radius:6px;font-size:12px"><b><i class="fa-solid fa-lightbulb"></i> Tips DBA:</b> ${esc(c.tips)}</div>
              <div class="row" style="gap:6px">
                <button class="pri" data-prac="${c.id}"><i class="fa-solid fa-bolt"></i> Praktik Langsung di SQL Workbench</button>
                <button data-try="${c.id}"><i class="fa-solid fa-play"></i> Uji Demo di Sini</button>
              </div>
              <div class="out" data-out="${c.id}"></div>
            </div>
          </details>`).join('') || '<p class="mut">Topik tidak ditemukan.</p>';
          $$('[data-prac]', list).forEach(b => b.onclick = () => {
            const mod = CURRICULUM.find(x => x.id === b.dataset.prac);
            if (!mod?.practice) return;
            loadEngine();
            try { engine.run(mod.practice.setup); } catch {}
            (work[engineKey] ||= {}).sql = mod.practice.sql;
            beep('ok');
            launch('sql');
            if (open.sql) RENDER.sql($('.body', open.sql));
            toast(`Lab "${mod.title}" dimuat! Klik Jalankan di SQL Workbench.`);
          });
          $$('[data-try]', list).forEach(b => b.onclick = () => {
            const mod = CURRICULUM.find(x => x.id === b.dataset.try);
            const out = $(`[data-out="${b.dataset.try}"]`, list);
            if (!mod?.practice || !out) return;
            loadEngine();
            try {
              engine.run(mod.practice.setup);
              out.innerHTML = exec(mod.practice.sql).map(table).join('');
              beep('ok');
            } catch (e) {
              out.innerHTML = `<div class="err">✖ ${esc(e.message)}</div>`;
              beep('err');
            }
          });
        } else {
          list.innerHTML = allM.filter(x => (x.title + (x.materi || '') + (x.body || '')).toLowerCase().includes(lq))
            .map(x => `<details class="card" ${cur && x.id === cur.id ? 'open' : ''}><summary style="cursor:pointer"><b>${esc(x.title)}</b> <span class="tag">${esc(x.level || 'Umum')}</span>${x.extra ? ' <span class="tag ok">Dari pengajar</span>' : ''}${x.quiz?.length ? ' <span class="tag">Kuis</span>' : ''}</summary><div style="margin-top:8px">${md(x.materi || x.body)}</div>${x.quiz?.length ? `<button class="pri" data-quiz="${esc(x.id)}" style="margin-top:8px">${ic('brain')} Kerjakan kuis (${x.quiz.length} soal)</button>` : ''}</details>`).join('') || '<p class="mut">Belum ada materi misi.</p>';
          $$('[data-quiz]', list).forEach(b => b.onclick = () => { quizTarget = b.dataset.quiz; launch('review'); });
        }
      };
      $('#matSearch', el).oninput = e => draw(e.target.value);
      draw(query);
    };
    render();
  },

  /* ---------- VS Code-Style IDE: Explorer, Tabs, Line Numbers, Live Preview & Integrated Terminal ---------- */
  code(el) {
    loadEngine();
    const m = mission(), key = engineKey;
    const starter = m?.starter || WEB_SHOP;
    const wk = (work[key] ||= {});
    if (wk.code == null) wk.code = starter;
    if (!wk.files) {
      wk.files = {
        'index.html': wk.code,
        'style.css': `/* Tambahan gaya CSS (otomatis disuntikkan ke Live Preview) */\nbody { transition: background .25s ease; }\n`,
        'script.js': `// Script tambahan untuk halaman web\nconsole.log('DBA VS Code Preview aktif');\n`,
        'query.sql': `-- Jalankan query SQL langsung dari VS Code (Ctrl+Enter atau tombol Run)\nSELECT name AS tabel FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';\n`
      };
    } else {
      wk.files['index.html'] = wk.code;
    }

    let activeFile = el._vscFile && wk.files[el._vscFile] ? el._vscFile : 'index.html';
    let openTabs = el._vscTabs || ['index.html', 'style.css', 'query.sql'];
    openTabs = openTabs.filter(f => f in wk.files);
    if (!openTabs.includes(activeFile)) openTabs.unshift(activeFile);
    let showSide = el._vscSide !== undefined ? el._vscSide : innerWidth > 760;
    let showPreview = el._vscPrev !== undefined ? el._vscPrev : true;
    let showPanel = el._vscPanel !== undefined ? el._vscPanel : true;
    let panelTab = el._vscPTab || 'term';
    let termLines = el._vscTerm || [
      'VS Code Integrated Terminal — dba@workstation:~/dba-project',
      'Ketik "help" untuk daftar perintah (mysql, ls, cat, php artisan, clear).'
    ];
    let sqlOutHtml = el._vscSqlOut || '<div class="mut" style="font-size:12px">Jalankan file <code>.sql</code> atau perintah <code>mysql -e "..."</code> di Terminal untuk melihat hasil tabel.</div>';
    const cmdHist = el._vscHist || [];
    let histIdx = cmdHist.length;

    const fileIcon = f => f.endsWith('.html') ? '<i class="fa-brands fa-html5" style="color:#f97316"></i>'
      : f.endsWith('.css') ? '<i class="fa-brands fa-css3-alt" style="color:#38bdf8"></i>'
      : f.endsWith('.js') ? '<i class="fa-brands fa-js" style="color:#facc15"></i>'
      : f.endsWith('.sql') ? '<i class="fa-solid fa-database" style="color:#34d399"></i>'
      : f.endsWith('.php') ? '<i class="fa-brands fa-php" style="color:#a78bfa"></i>'
      : '<i class="fa-regular fa-file-code" style="color:#94a3b8"></i>';
    const fileLang = f => f.endsWith('.html') ? 'HTML' : f.endsWith('.css') ? 'CSS' : f.endsWith('.js') ? 'JavaScript' : f.endsWith('.sql') ? 'SQL' : f.endsWith('.php') ? 'PHP' : 'Text';

    const combineHtml = () => {
      let html = wk.files['index.html'] || '';
      const css = (wk.files['style.css'] || '').trim();
      const js = (wk.files['script.js'] || '').trim();
      if (css && css !== '/* Tambahan gaya CSS (otomatis disuntikkan ke Live Preview) */\nbody { transition: background .25s ease; }') {
        const tag = `<style>${css}</style>`;
        html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, tag + '</head>') : tag + html;
      }
      if (js && js !== "// Script tambahan untuk halaman web\nconsole.log('DBA VS Code Preview aktif');") {
        const tag = `<script>${js}<\/script>`;
        html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, tag + '</body>') : html + tag;
      }
      return html;
    };

    const getProblems = () => {
      const probs = [];
      const h = wk.files['index.html'] || '';
      if ((h.match(/<script/gi) || []).length !== (h.match(/<\/script>/gi) || []).length) probs.push({ file: 'index.html', msg: 'Tag <script> tidak seimbang dengan </script>.' });
      if ((h.match(/<style/gi) || []).length !== (h.match(/<\/style>/gi) || []).length) probs.push({ file: 'index.html', msg: 'Tag <style> tidak seimbang dengan </style>.' });
      const css = wk.files['style.css'] || '';
      if ((css.match(/\{/g) || []).length !== (css.match(/\}/g) || []).length) probs.push({ file: 'style.css', msg: 'Kurung kurawal { } tidak seimbang.' });
      const sql = (wk.files['query.sql'] || '').trim();
      if (sql && !sql.replace(/--.*$/gm, '').trim().endsWith(';')) probs.push({ file: 'query.sql', msg: 'Disarankan mengakhiri perintah SQL dengan tanda titik koma (;).' });
      return probs;
    };

    el.style.padding = '6px';
    const render = () => {
      el._vscFile = activeFile; el._vscTabs = openTabs; el._vscSide = showSide;
      el._vscPrev = showPreview; el._vscPanel = showPanel; el._vscPTab = panelTab;
      el._vscTerm = termLines; el._vscSqlOut = sqlOutHtml; el._vscHist = cmdHist;
      const probs = getProblems();
      const content = wk.files[activeFile] ?? '';
      const lineCount = Math.max(1, content.split('\n').length);

      el.innerHTML = `<div style="display:flex;flex-direction:column;height:100%;gap:6px">
        ${m ? missionCard(m) : ''}
        <div class="vsc-shell" style="flex:1;min-height:0">
          <div class="vsc-act">
            <button data-va="side" class="${showSide ? 'on' : ''}" title="File Explorer"><i class="fa-regular fa-copy"></i></button>
            <button data-va="run" title="Jalankan / Preview (Ctrl+Enter)"><i class="fa-solid fa-play"></i></button>
            <button data-va="prev" class="${showPreview ? 'on' : ''}" title="Toggle Live Preview"><i class="fa-solid fa-table-columns"></i></button>
            <button data-va="panel" class="${showPanel ? 'on' : ''}" title="Toggle Terminal Bawah"><i class="fa-solid fa-terminal"></i></button>
            <button data-va="browser" title="Buka di Browser Chrome"><i class="fa-solid fa-globe"></i></button>
          </div>
          <div class="vsc-side ${showSide ? '' : 'hide'}">
            <div class="vsc-shd"><span>EXPLORER</span><button data-vnew title="Buat File Baru" style="min-height:22px;padding:1px 6px;font-size:11px"><i class="fa-solid fa-plus"></i></button></div>
            <div style="font-size:11px;color:#64748b;padding:2px 8px"><i class="fa-solid fa-folder-open" style="color:#fbbf24"></i> dba-project</div>
            <div style="flex:1;overflow:auto">
              ${Object.keys(wk.files).map(f => `<button class="vsc-file ${f === activeFile ? 'on' : ''}" data-vf="${esc(f)}">${fileIcon(f)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f)}</span></button>`).join('')}
            </div>
            <div style="border-top:1px solid #262626;padding:6px">
              <div style="font-size:10px;color:#94a3b8;margin-bottom:4px">SNIPPET CEPAT</div>
              <div style="display:flex;flex-wrap:wrap;gap:3px">
                ${['await db.query("")', 'SELECT * FROM ', '<div></div>', 'console.log()'].map(s => `<button data-snip="${esc(s)}" style="min-height:22px;padding:2px 5px;font-size:10px;background:#262626;border:0;color:#cbd5e1">${esc(s.slice(0, 14))}</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="vsc-main">
            <div class="vsc-tabs">
              ${openTabs.map(f => `<button class="vsc-tab ${f === activeFile ? 'on' : ''}" data-vt="${esc(f)}">${fileIcon(f)} ${esc(f)}${openTabs.length > 1 ? `<span data-vtx="${esc(f)}" style="margin-left:4px;opacity:.6">×</span>` : ''}</button>`).join('')}
              <div style="margin-left:auto;display:flex;gap:4px;padding:3px 6px;align-items:center">
                <button class="pri" data-run style="min-height:26px;padding:2px 9px;font-size:11.5px"><i class="fa-solid fa-play"></i> ${activeFile.endsWith('.sql') ? 'Run SQL' : 'Run Preview'}</button>
                <button data-full style="min-height:26px;padding:2px 8px;font-size:11.5px" title="Buka di Browser Chrome"><i class="fa-solid fa-globe"></i></button>
                <button data-def style="min-height:26px;padding:2px 8px;font-size:11.5px" title="Reset index.html ke kode awal"><i class="fa-solid fa-rotate-left"></i></button>
              </div>
            </div>
            <div class="vsc-body">
              <div class="vsc-edwrap">
                <div class="vsc-gutter" id="vscGut">${Array.from({ length: lineCount }, (_, i) => i + 1).join('\n')}</div>
                <textarea class="code vsc-ed" spellcheck="false" autocapitalize="off" aria-label="Editor kode website"></textarea>
              </div>
              ${showPreview ? `<iframe class="pv vsc-pv" title="Preview website" style="flex:0 0 42%;min-width:200px;height:100%;border:0;border-left:1px solid #2b2b2b"></iframe>` : ''}
            </div>
            ${showPanel ? `<div class="vsc-panel">
              <div class="vsc-ptabs">
                <button data-vp="term" class="${panelTab === 'term' ? 'on' : ''}">TERMINAL</button>
                <button data-vp="out" class="${panelTab === 'out' ? 'on' : ''}">OUTPUT / SQL</button>
                <button data-vp="prob" class="${panelTab === 'prob' ? 'on' : ''}">PROBLEMS (${probs.length})</button>
                <button data-vpx style="margin-left:auto" title="Sembunyikan Panel"><i class="fa-solid fa-xmark"></i></button>
              </div>
              <div class="vsc-pbody" id="vscPBody">
                ${panelTab === 'term' ? `<div id="vscTermLog">${esc(termLines.join('\n'))}</div>
                  <form id="vscTermForm" style="display:flex;align-items:center;gap:6px;margin-top:4px">
                    <span style="color:#34d399;white-space:nowrap">dba@vscode:~/project$</span>
                    <input id="vscTermIn" autocomplete="off" spellcheck="false" placeholder="mysql -e &quot;SELECT 1&quot;, ls, cat index.html, php artisan..." style="flex:1;background:transparent;border:0;color:#f8fafc;font:12px/1.4 ui-monospace,monospace;padding:2px">
                  </form>` : panelTab === 'out' ? sqlOutHtml : (probs.length ? probs.map(p => `<div style="color:#fbbf24;padding:3px 0"><i class="fa-solid fa-triangle-exclamation"></i> <b>${esc(p.file)}</b>: ${esc(p.msg)}</div>`).join('') : '<div style="color:#34d399"><i class="fa-solid fa-circle-check"></i> Tidak ada masalah terdeteksi di workspace.</div>')}
              </div>
            </div>` : ''}
            <div class="vsc-stat">
              <span><i class="fa-solid fa-code-branch"></i> main*</span>
              <span><i class="fa-solid fa-triangle-exclamation"></i> ${probs.length}</span>
              <span style="margin-left:auto" id="vscPos">Ln 1, Col 1</span>
              <span>${fileLang(activeFile)}</span>
              <span>UTF-8</span>
              <span>SQLite Ready</span>
            </div>
          </div>
        </div>
      </div>`;

      if (m) bindMission(el);

      const ta = $('textarea.vsc-ed', el), gut = $('#vscGut', el), pv = $('iframe.vsc-pv', el);
      ta.value = content;
      const syncGutter = () => {
        const n = Math.max(1, ta.value.split('\n').length);
        gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
        const upTo = ta.value.slice(0, ta.selectionStart || 0).split('\n');
        const pos = $('#vscPos', el);
        if (pos) pos.textContent = `Ln ${upTo.length}, Col ${upTo[upTo.length - 1].length + 1}`;
      };
      ta.onscroll = () => { gut.scrollTop = ta.scrollTop; };
      ta.onkeyup = ta.onclick = syncGutter;
      ta.oninput = () => {
        wk.files[activeFile] = ta.value;
        if (activeFile === 'index.html') wk.code = ta.value;
        syncGutter();
        typing();
      };
      ta.onchange = save;
      ta.onkeydown = e => {
        if (e.key === 'Tab') { e.preventDefault(); insert(ta, '  '); syncGutter(); }
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runAction(); }
      };

      const runSql = sqlStr => {
        const q = String(sqlStr || '').trim();
        if (!q) return;
        engine.last = null;
        try {
          sqlOutHtml = exec(q).map(table).join('');
          el._vscSqlOut = sqlOutHtml;
          beep('ok');
        } catch (err) {
          sqlOutHtml = `<div class="err">✖ ${esc(err.message)}</div>`;
          el._vscSqlOut = sqlOutHtml;
          beep('err');
        }
        showPanel = true; panelTab = 'out';
        render();
      };

      const runAction = () => {
        if (tired()) return;
        wk.files[activeFile] = ta.value;
        if (activeFile === 'index.html') wk.code = ta.value;
        tick(2, -1, -0.5); save();
        if (activeFile.endsWith('.sql')) {
          runSql(ta.value);
        } else {
          if (pv) mount(pv, combineHtml());
          else { showPreview = true; render(); }
          toast('Live Preview diperbarui!');
        }
      };

      $('[data-run]', el).onclick = runAction;
      $('[data-full]', el).onclick = () => { wk.code = wk.files['index.html']; save(); launch('browser'); };
      $('[data-def]', el).onclick = () => {
        if (confirm('Ganti index.html dengan kode awal?')) {
          wk.files['index.html'] = starter; wk.code = starter; activeFile = 'index.html';
          if (!openTabs.includes('index.html')) openTabs.unshift('index.html');
          render();
        }
      };
      $$('[data-va]', el).forEach(b => b.onclick = () => {
        const a = b.dataset.va;
        if (a === 'side') { showSide = !showSide; render(); }
        else if (a === 'prev') { showPreview = !showPreview; render(); }
        else if (a === 'panel') { showPanel = !showPanel; render(); }
        else if (a === 'run') runAction();
        else if (a === 'browser') { wk.code = wk.files['index.html']; save(); launch('browser'); }
      });
      $$('[data-vf]', el).forEach(b => b.onclick = () => {
        activeFile = b.dataset.vf;
        if (!openTabs.includes(activeFile)) openTabs.push(activeFile);
        render();
      });
      $$('[data-vt]', el).forEach(b => b.onclick = e => {
        if (e.target.dataset.vtx) {
          e.stopPropagation();
          const rm = e.target.dataset.vtx;
          openTabs = openTabs.filter(x => x !== rm);
          if (activeFile === rm) activeFile = openTabs[0] || 'index.html';
          render();
          return;
        }
        activeFile = b.dataset.vt;
        render();
      });
      $('[data-vnew]', el).onclick = () => {
        const name = prompt('Nama file baru (contoh: app.js, schema.sql, about.html):', 'notes.sql');
        if (!name) return;
        const clean = name.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 32);
        if (!clean) return;
        if (!(clean in wk.files)) wk.files[clean] = clean.endsWith('.sql') ? '-- Query baru\nSELECT 1;\n' : '';
        activeFile = clean;
        if (!openTabs.includes(clean)) openTabs.push(clean);
        render();
      };
      $$('[data-snip]', el).forEach(b => b.onclick = () => { insert(ta, b.dataset.snip); syncGutter(); });
      $$('[data-vp]', el).forEach(b => b.onclick = () => { panelTab = b.dataset.vp; render(); });
      const vpx = $('[data-vpx]', el);
      if (vpx) vpx.onclick = () => { showPanel = false; render(); };

      // Integrated VS Code Terminal execution
      const tf = $('#vscTermForm', el), ti = $('#vscTermIn', el), pb = $('#vscPBody', el);
      if (pb) pb.scrollTop = pb.scrollHeight;
      if (tf && ti) {
        ti.onkeydown = e => {
          if (e.key === 'ArrowUp' && histIdx > 0) { e.preventDefault(); ti.value = cmdHist[--histIdx] || ''; }
          if (e.key === 'ArrowDown' && histIdx < cmdHist.length) { e.preventDefault(); ti.value = cmdHist[++histIdx] || ''; }
        };
        tf.onsubmit = e => {
          e.preventDefault();
          const raw = ti.value.trim();
          if (!raw) return;
          cmdHist.push(raw); histIdx = cmdHist.length;
          termLines.push(`dba@vscode:~/project$ ${raw}`);
          const [cmd, ...args] = raw.split(/\s+/);
          const fmt = r => r.message || [r.columns.join(' | '), ...r.values.map(v => v.join(' | '))].join('\n');
          try {
            if (cmd === 'clear') { termLines = []; }
            else if (cmd === 'help') termLines.push('Perintah: ls, cat <file>, touch <file>, pwd, whoami, node -v, npm run dev, php artisan [migrate|serve|route:list], mysql -e "SQL", clear');
            else if (cmd === 'ls') termLines.push(Object.keys(wk.files).join('   '));
            else if (cmd === 'pwd') termLines.push('/home/dba/dba-project');
            else if (cmd === 'whoami') termLines.push(P.name || 'dba');
            else if (cmd === 'node') termLines.push('v22.12.0 (DBA Simulator Runtime)');
            else if (cmd === 'cat') {
              const fn = args[0];
              termLines.push(fn && fn in wk.files ? wk.files[fn].slice(0, 600) : `cat: ${fn || ''}: File tidak ditemukan`);
            } else if (cmd === 'touch' && args[0]) {
              const fn = args[0].replace(/[^a-zA-Z0-9._-]/g, '');
              if (fn && !(fn in wk.files)) wk.files[fn] = '';
              termLines.push(`File ${fn} dibuat.`);
            } else if (cmd === 'npm' && args[0] === 'run') {
              termLines.push('VITE v6.0 ready in 180 ms -> http://localhost:3000/');
              if (pv) mount(pv, combineHtml());
            } else if (cmd === 'php' && args[0] === 'artisan') {
              const sub = args[1] || 'list';
              if (sub === 'migrate') termLines.push('INFO  Running migrations.\n  2026_01_create_users_table ............ DONE (14ms)\n  2026_02_create_orders_table ........... DONE (9ms)');
              else if (sub === 'serve') termLines.push('INFO  Server running on [http://127.0.0.1:8000].');
              else if (sub === 'route:list') termLines.push('GET|HEAD  / ............ HomeController@index\nGET|HEAD  api/produk ... ProdukController@index');
              else termLines.push(`Laravel Artisan 11.x — perintah "${sub}" dieksekusi.`);
            } else if (cmd === 'mysql') {
              const mSql = raw.match(/-e\s+(["'])([\s\S]*)\1/);
              if (mSql) {
                const res = exec(mSql[2]);
                sqlOutHtml = res.map(table).join('');
                el._vscSqlOut = sqlOutHtml;
                termLines.push(res.map(fmt).join('\n'));
              } else {
                termLines.push('Contoh: mysql -e "SELECT sqlite_version();"');
              }
            } else {
              termLines.push(`bash: ${cmd}: perintah tidak dikenal (ketik "help")`);
            }
          } catch (err) {
            termLines.push(`Error: ${err.message}`);
          }
          if (termLines.length > 60) termLines = termLines.slice(-60);
          render();
          setTimeout(() => { const ni = $('#vscTermIn', el); if (ni) ni.focus(); }, 20);
        };
      }

      if (pv) mount(pv, combineHtml());
      syncGutter();
    };
    render();
  }
};
