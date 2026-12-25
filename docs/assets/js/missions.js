/* Data misi bawaan. Misi tambahan dibuat lewat tambah.html. */
const TOKO = `CREATE TABLE produk(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, kategori TEXT, harga INT, stok INT);
INSERT INTO produk VALUES(1,'Keyboard','Aksesoris',150000,20),(2,'Mouse','Aksesoris',75000,35),(3,'Monitor','Display',1800000,7),(4,'Laptop','Komputer',7500000,4),(5,'Flashdisk','Penyimpanan',60000,50),(6,'SSD 512GB','Penyimpanan',650000,12);
CREATE TABLE pelanggan(id INTEGER PRIMARY KEY, nama TEXT, kota TEXT);
INSERT INTO pelanggan VALUES(1,'Andi','Purwokerto'),(2,'Budi','Semarang'),(3,'Citra','Purwokerto'),(4,'Dewi','Jakarta');
CREATE TABLE pesanan(id INTEGER PRIMARY KEY, pelanggan_id INT REFERENCES pelanggan(id), produk_id INT REFERENCES produk(id), jumlah INT);
INSERT INTO pesanan VALUES(1,1,1,2),(2,1,3,1),(3,2,2,3),(4,3,4,1),(5,3,5,5),(6,1,6,1);`;
const BANK = `CREATE TABLE rekening(id INTEGER PRIMARY KEY, pemilik TEXT, saldo INT CHECK(saldo>=0));
INSERT INTO rekening VALUES(1,'Andi',1000000),(2,'Budi',500000);`;
const LOGIN = `CREATE TABLE akun(id INTEGER PRIMARY KEY, username TEXT, password TEXT, nama TEXT);
INSERT INTO akun VALUES(1,'andi','rahasia1','Andi Pratama'),(2,'sari','rahasia2','Sari Wulandari');`;

const WEB_SHOP = `<h2>Toko Komputer</h2>
<table id="t"><tr><th>Nama</th><th>Harga</th></tr></table>
<script>
async function muat() {
  // TODO: ambil data produk dengan await db.query("...")
  //       lalu tambahkan tiap baris ke tabel #t
}
muat();
<\/script>`;
const WEB_LOGIN = `<h3>Cek Akun</h3>
<input id="u" placeholder="username"> <button id="cari">Cari</button>
<div id="hasil"></div>
<script>
cari.onclick = async () => {
  // BERBAHAYA: input digabung langsung ke SQL!
  const rows = await db.query("SELECT nama FROM akun WHERE username = '" + u.value + "'");
  hasil.textContent = rows.map(r => r.nama).join(', ') || 'Tidak ditemukan';
};
<\/script>`;
const WEB_DASH = `<h2>Dashboard Penjualan</h2>
<div id="app">Memuat...</div>
<script>
// Tampilkan nama tiap pelanggan yang pernah memesan beserta total belanjanya (angka polos)
<\/script>`;

const M = (level, id, title, from, materi, story, setup, check, solution, extra = {}) =>
  ({ id, level, title, from, materi, story, setup, check, solution, app: 'sql', ...extra });
const R = (sql, ordered) => ({ type: 'result', sql, ordered });
const S = sql => ({ type: 'state', sql });
const LEVELS = ['Pemula', 'Menengah', 'Mahir', 'Expert'];

const MISSIONS = [
M('Pemula','p1','Lihat semua produk','Bu Rina (Kepala Toko)',
 'Database menyimpan data dalam tabel: baris (record) dan kolom (field). Perintah membaca data adalah SELECT.\n```\nSELECT * FROM nama_tabel;\n```\nTanda * berarti semua kolom.',
 'Selamat datang, DBA baru! Tampilkan seluruh data dari tabel produk.',TOKO,R('SELECT * FROM produk'),'SELECT * FROM produk;'),
M('Pemula','p2','Filter data dengan WHERE','Pak Joko (Gudang)',
 'WHERE menyaring baris.\n```\nSELECT nama, stok FROM produk WHERE stok < 10;\n```\nOperator: = <> < > <= >= AND OR LIKE IN BETWEEN',
 'Barang apa yang hampir habis? Tampilkan kolom nama dan stok untuk produk dengan stok di bawah 10.',TOKO,R('SELECT nama,stok FROM produk WHERE stok<10'),'SELECT nama, stok FROM produk WHERE stok < 10;'),
M('Pemula','p3','Urutkan dan batasi','Bu Rina (Kepala Toko)',
 'ORDER BY mengurutkan (ASC naik, DESC turun). LIMIT membatasi jumlah baris.\n```\nSELECT * FROM produk ORDER BY harga DESC LIMIT 5;\n```',
 'Tampilkan nama dan harga dari 3 produk termahal, urut dari yang paling mahal.',TOKO,R('SELECT nama,harga FROM produk ORDER BY harga DESC LIMIT 3',true),'SELECT nama, harga FROM produk ORDER BY harga DESC LIMIT 3;'),
M('Pemula','p4','Buat tabel baru','Pak Dimas (IT Lead)',
 'CREATE TABLE membuat struktur tabel. Tentukan tipe data dan PRIMARY KEY (penanda unik tiap baris).\n```\nCREATE TABLE nama(\n  id INTEGER PRIMARY KEY,\n  nama TEXT NOT NULL\n);\n```',
 'Buat tabel supplier dengan kolom: id (INTEGER PRIMARY KEY), nama (TEXT, wajib diisi), dan telepon (TEXT).',TOKO,
 S(`SELECT COUNT(*)=3 FROM pragma_table_info('supplier') WHERE (name='id' AND pk=1) OR (name='nama' AND "notnull"=1) OR name='telepon'`),
 'CREATE TABLE supplier(id INTEGER PRIMARY KEY, nama TEXT NOT NULL, telepon TEXT);'),
M('Pemula','p5','Tambah data','Pak Joko (Gudang)',
 'INSERT menambah baris.\n```\nINSERT INTO tabel (kolom1, kolom2) VALUES (\'a\', 10);\n```\nTeks diapit tanda petik tunggal.',
 'Barang baru datang: Webcam, kategori Aksesoris, harga 250000, stok 15. Masukkan ke tabel produk.',TOKO,
 S("SELECT COUNT(*)=1 FROM produk WHERE nama='Webcam' AND kategori='Aksesoris' AND harga=250000 AND stok=15"),
 "INSERT INTO produk(nama,kategori,harga,stok) VALUES('Webcam','Aksesoris',250000,15);"),
M('Pemula','p6','Ubah data dengan aman','Bu Rina (Kepala Toko)',
 'UPDATE mengubah data. SELALU pakai WHERE, kalau tidak semua baris berubah!\n```\nUPDATE produk SET harga = 1000 WHERE id = 1;\n```',
 'Harga Mouse naik menjadi 85000. Ubah hanya Mouse.',TOKO,
 S("SELECT (SELECT harga FROM produk WHERE nama='Mouse')=85000 AND (SELECT SUM(harga) FROM produk)=10245000"),
 "UPDATE produk SET harga=85000 WHERE nama='Mouse';"),
M('Pemula','p7','Hapus data tertentu','Pak Joko (Gudang)',
 'DELETE menghapus baris. Cek dulu dengan SELECT memakai WHERE yang sama sebelum menghapus.\n```\nDELETE FROM tabel WHERE kondisi;\n```',
 'Flashdisk berhenti dijual, tapi masih ada riwayat pesanannya. Hapus dulu pesanan Flashdisk (produk_id 5), baru produknya. Ini contoh foreign key.',TOKO,
 S("SELECT (SELECT COUNT(*) FROM produk)=5 AND (SELECT COUNT(*) FROM pesanan)=5 AND NOT EXISTS(SELECT 1 FROM produk WHERE id=5)"),
 'DELETE FROM pesanan WHERE produk_id=5;\nDELETE FROM produk WHERE id=5;'),

M('Menengah','m1','Agregasi per kategori','Bu Rina (Kepala Toko)',
 'Fungsi agregat: COUNT, SUM, AVG, MIN, MAX. GROUP BY mengelompokkan.\n```\nSELECT kategori, COUNT(*) FROM produk GROUP BY kategori;\n```\nHAVING menyaring hasil kelompok.',
 'Tampilkan kategori dan total stok tiap kategori.',TOKO,R('SELECT kategori,SUM(stok) FROM produk GROUP BY kategori'),'SELECT kategori, SUM(stok) FROM produk GROUP BY kategori;'),
M('Menengah','m2','JOIN tiga tabel','Sari (Sales)',
 'JOIN menggabungkan tabel lewat kunci yang berhubungan.\n```\nSELECT a.nama, b.jumlah\nFROM a JOIN b ON b.a_id = a.id;\n```',
 'Tampilkan nama pelanggan, nama produk, dan jumlah untuk setiap pesanan.',TOKO,
 R('SELECT pl.nama,pr.nama,ps.jumlah FROM pesanan ps JOIN pelanggan pl ON pl.id=ps.pelanggan_id JOIN produk pr ON pr.id=ps.produk_id'),
 'SELECT pl.nama, pr.nama, ps.jumlah FROM pesanan ps\nJOIN pelanggan pl ON pl.id = ps.pelanggan_id\nJOIN produk pr ON pr.id = ps.produk_id;'),
M('Menengah','m3','LEFT JOIN: yang belum belanja','Sari (Sales)',
 'LEFT JOIN mempertahankan semua baris tabel kiri. Baris tanpa pasangan bernilai NULL.\n```\n... LEFT JOIN b ON ... WHERE b.id IS NULL\n```',
 'Tim marketing mau kirim voucher. Tampilkan nama pelanggan yang belum pernah memesan.',TOKO,
 R('SELECT nama FROM pelanggan WHERE id NOT IN(SELECT pelanggan_id FROM pesanan)'),
 'SELECT p.nama FROM pelanggan p LEFT JOIN pesanan s ON s.pelanggan_id=p.id WHERE s.id IS NULL;'),
M('Menengah','m4','Subquery di atas rata-rata','Bu Rina (Kepala Toko)',
 'Subquery adalah query di dalam query.\n```\nSELECT * FROM t WHERE x > (SELECT AVG(x) FROM t);\n```',
 'Tampilkan nama produk yang harganya di atas rata-rata harga semua produk.',TOKO,R('SELECT nama FROM produk WHERE harga>(SELECT AVG(harga) FROM produk)'),'SELECT nama FROM produk WHERE harga > (SELECT AVG(harga) FROM produk);'),
M('Menengah','m5','Ubah struktur tabel','Pak Dimas (IT Lead)',
 'ALTER TABLE mengubah struktur tanpa membuat ulang.\n```\nALTER TABLE t ADD COLUMN kolom TEXT DEFAULT \'x\';\n```',
 'Tambahkan kolom email (TEXT) pada tabel pelanggan, lalu isi email Andi dengan andi@mail.com.',TOKO,
 S("SELECT COUNT(*)=1 FROM pelanggan WHERE nama='Andi' AND email='andi@mail.com'"),
 "ALTER TABLE pelanggan ADD COLUMN email TEXT;\nUPDATE pelanggan SET email='andi@mail.com' WHERE nama='Andi';"),
M('Menengah','m6','Buat VIEW laporan','Sari (Sales)',
 'VIEW adalah query yang disimpan dan bisa dipanggil seperti tabel.\n```\nCREATE VIEW v_nama AS SELECT ...;\n```',
 'Buat view bernama v_omzet berisi kolom nama (pelanggan) dan total (jumlah x harga) per pelanggan yang pernah memesan.',TOKO,
 S("SELECT (SELECT COUNT(*) FROM v_omzet)=3 AND (SELECT total FROM v_omzet WHERE nama='Andi')=2750000"),
 'CREATE VIEW v_omzet AS SELECT pl.nama AS nama, SUM(ps.jumlah*pr.harga) AS total FROM pesanan ps JOIN pelanggan pl ON pl.id=ps.pelanggan_id JOIN produk pr ON pr.id=ps.produk_id GROUP BY pl.id;'),
M('Menengah','m7','Website katalog toko','Pak Dimas (IT Lead)',
 'Aplikasi web membaca database lalu menampilkannya sebagai HTML. Di simulator ini tersedia await db.query(sql, params) yang mengembalikan array objek.\n```\nconst rows = await db.query("SELECT * FROM produk");\nfor (const r of rows) t.insertRow().innerHTML = `<td>${r.nama}</td>`;\n```',
 'Lengkapi website agar menampilkan nama dan harga semua produk dari database. Buka Code Editor, tekan Jalankan, lalu Kirim.',TOKO,
 {type:'web', sql:'SELECT nama,harga FROM produk'},
 WEB_SHOP.replace(/  \/\/ TODO[\s\S]*?tabel #t\n/, '  for (const r of await db.query("SELECT nama, harga FROM produk")) {\n    const b = t.insertRow();\n    b.insertCell().textContent = r.nama;\n    b.insertCell().textContent = r.harga;\n  }\n'),
 {app:'web', starter:WEB_SHOP}),

M('Mahir','a1','Percepat query dengan INDEX','Pak Dimas (IT Lead)',
 'Index seperti daftar isi buku: pencarian tidak perlu membaca seluruh tabel. Periksa rencana query dengan EXPLAIN (SCAN = lambat, SEARCH USING INDEX = cepat).\n```\nCREATE INDEX idx ON tabel(kolom);\n```',
 'Pencarian pesanan per pelanggan lambat. Cek dengan EXPLAIN SELECT * FROM pesanan WHERE pelanggan_id=1; lalu buat index pada kolom itu.',TOKO,
 S("SELECT COUNT(*)>0 FROM pragma_index_list('pesanan') l, pragma_index_info(l.name) i WHERE i.seqno=0 AND i.name='pelanggan_id'"),
 'CREATE INDEX idx_pesanan_pelanggan ON pesanan(pelanggan_id);'),
M('Mahir','a2','Trigger audit harga','Bu Ayu (Auditor)',
 'Trigger berjalan otomatis saat data berubah. OLD = nilai lama, NEW = nilai baru.\n```\nCREATE TRIGGER nama AFTER UPDATE OF kolom ON tabel\nBEGIN\n  INSERT INTO log VALUES(OLD.x, NEW.x);\nEND;\n```',
 'Buat tabel log_harga(produk_id INT, lama INT, baru INT) dan trigger yang mencatat setiap perubahan harga. Setelah itu ubah harga produk id 1 menjadi 175000.',TOKO,
 S("SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='trigger') AND (SELECT COUNT(*) FROM log_harga WHERE produk_id=1 AND lama=150000 AND baru=175000)=1"),
 'CREATE TABLE log_harga(produk_id INT, lama INT, baru INT);\nCREATE TRIGGER trg_harga AFTER UPDATE OF harga ON produk BEGIN INSERT INTO log_harga VALUES(OLD.id, OLD.harga, NEW.harga); END;\nUPDATE produk SET harga=175000 WHERE id=1;'),
M('Mahir','a3','Transaksi transfer bank','Bu Ayu (Auditor)',
 'Transaksi bersifat ACID: semua berhasil atau semua batal.\n```\nBEGIN;\nUPDATE ...;\nUPDATE ...;\nCOMMIT;   -- atau ROLLBACK\n```',
 'Transfer 200000 dari Andi ke Budi secara aman dalam satu transaksi.',BANK,
 S("SELECT (SELECT saldo FROM rekening WHERE id=1)=800000 AND (SELECT saldo FROM rekening WHERE id=2)=700000 AND EXISTS(SELECT 1 FROM _log WHERE action='COMMIT')"),
 'BEGIN;\nUPDATE rekening SET saldo=saldo-200000 WHERE id=1;\nUPDATE rekening SET saldo=saldo+200000 WHERE id=2;\nCOMMIT;'),
M('Mahir','a4','Normalisasi data berulang','Pak Dimas (IT Lead)',
 'Normalisasi mengurangi data ganda. Data yang berulang dipindah ke tabel sendiri lalu dihubungkan dengan id (1NF, 2NF, 3NF).\n```\nINSERT INTO dosen(nama) SELECT DISTINCT dosen FROM jadwal;\n```',
 'Tabel jadwal mengulang nama dosen. Buat tabel dosen(id INTEGER PRIMARY KEY, nama TEXT) berisi dosen unik, tambah kolom jadwal.dosen_id, dan isi dengan id yang sesuai.',
 "CREATE TABLE jadwal(matkul TEXT, dosen TEXT); INSERT INTO jadwal VALUES('Basis Data','Bu Ani'),('SQL Lanjut','Bu Ani'),('Jaringan','Pak Heru'),('Data Mining','Pak Heru'),('Web','Bu Lina');",
 S("SELECT (SELECT COUNT(*) FROM dosen)=3 AND (SELECT COUNT(*) FROM jadwal j JOIN dosen d ON d.id=j.dosen_id AND d.nama=j.dosen)=5"),
 'CREATE TABLE dosen(id INTEGER PRIMARY KEY, nama TEXT);\nINSERT INTO dosen(nama) SELECT DISTINCT dosen FROM jadwal;\nALTER TABLE jadwal ADD COLUMN dosen_id INT;\nUPDATE jadwal SET dosen_id=(SELECT id FROM dosen WHERE nama=jadwal.dosen);'),
M('Mahir','a5','User dan hak akses minimal','Bu Ayu (Auditor)',
 'Prinsip least privilege: beri hanya hak yang dibutuhkan.\n```\nCREATE USER nama IDENTIFIED BY \'password\';\nGRANT SELECT, INSERT ON tabel TO nama;\nSHOW GRANTS FOR nama;\n```',
 'Buat user kasir (password bebas, minimal 6 karakter). Beri SELECT pada produk, serta SELECT dan INSERT pada pesanan. Tidak boleh ada hak lain.',TOKO,
 S("SELECT EXISTS(SELECT 1 FROM _users WHERE name='kasir') AND (SELECT group_concat(x) FROM (SELECT priv||':'||obj AS x FROM _grants WHERE grantee='kasir' ORDER BY x))='INSERT:pesanan,SELECT:pesanan,SELECT:produk'"),
 "CREATE USER kasir IDENTIFIED BY 'Kasir#123';\nGRANT SELECT ON produk TO kasir;\nGRANT SELECT, INSERT ON pesanan TO kasir;"),
M('Mahir','a6','Cabut akses berbahaya','Bu Ayu (Auditor)',
 'REVOKE mencabut hak; DROP USER menghapus akun.\n```\nREVOKE DELETE ON tabel FROM nama;\nDROP USER nama;\n```',
 'Audit: user magang punya hak DELETE pada produk, dan akun tamu tidak terpakai. Cabut DELETE dari magang dan hapus user tamu. Cek dengan SHOW USERS.',
 TOKO + "CREATE USER magang IDENTIFIED BY 'magang123'; CREATE USER tamu IDENTIFIED BY 'tamu1234'; GRANT SELECT, DELETE ON produk TO magang; GRANT ALL ON produk TO tamu;",
 S("SELECT NOT EXISTS(SELECT 1 FROM _users WHERE name='tamu') AND EXISTS(SELECT 1 FROM _grants WHERE grantee='magang' AND priv='SELECT') AND NOT EXISTS(SELECT 1 FROM _grants WHERE grantee='magang' AND priv='DELETE')"),
 'REVOKE DELETE ON produk FROM magang;\nDROP USER tamu;'),
M('Mahir','a7','Tutup celah SQL Injection','Bu Ayu (Auditor)',
 'SQL Injection terjadi bila input pengguna digabung ke string SQL. Solusinya parameterized query:\n```\ndb.query("SELECT * FROM t WHERE u = ?", [input])\n```\nPassword asli juga harus di-hash, bukan teks biasa.',
 "Di website cek akun, ketik ' OR '1'='1 lalu lihat semua nama bocor. Perbaiki kodenya.",LOGIN,
 {type:'web', input:{sel:'#u', val:"' OR '1'='1"}, click:'#cari', require:['Tidak ditemukan'], forbid:['Pratama','Wulandari']},
 WEB_LOGIN.replace(`username = '" + u.value + "'");`, `username = ?", [u.value]);`),
 {app:'web', starter:WEB_LOGIN}),

M('Expert','x1','Disaster recovery','ALARM Sistem (02.00 WIB)',
 'Backup adalah penyelamat. Lihat daftar file lalu pulihkan.\n```\nSHOW BACKUPS;\nRESTORE DATABASE FROM \'file.db\';\n```\nSetelah pulih, verifikasi jumlah data.',
 'DARURAT! Seseorang menghapus semua pesanan. Pulihkan database dari backup semalam, lalu buat backup baru bernama pasca-insiden.db.',TOKO,
 S("SELECT (SELECT COUNT(*) FROM pesanan)=6 AND EXISTS(SELECT 1 FROM _log WHERE action='RESTORE') AND EXISTS(SELECT 1 FROM _log WHERE action='BACKUP' AND detail='pasca-insiden.db')"),
 "RESTORE DATABASE FROM 'semalam.db';\nBACKUP DATABASE TO 'pasca-insiden.db';",
 {incident:"BACKUP DATABASE TO 'semalam.db'; DELETE FROM pesanan;"}),
M('Expert','x2','Matikan query pengunci','Monitoring Server',
 'Query yang berjalan lama dapat memegang lock dan membuat query lain antre.\n```\nSHOW PROCESSLIST;\nKILL id;\n```\nBunuh sumber masalahnya, bukan korbannya.',
 'Aplikasi kasir macet. Cari proses yang memegang lock dan hentikan hanya proses itu.',
 TOKO + "INSERT INTO _process VALUES(11,'kasir','Query',95,'Waiting for lock','UPDATE produk SET stok=stok-1 WHERE id=1'),(12,'report','Query',3600,'Sending data (holding lock)','SELECT * FROM produk, pesanan, pelanggan FOR UPDATE'),(13,'kasir','Query',80,'Waiting for lock','UPDATE produk SET stok=stok-2 WHERE id=2'),(14,'web','Sleep',2,'','');",
 S("SELECT NOT EXISTS(SELECT 1 FROM _process WHERE id=12) AND (SELECT COUNT(*) FROM _process)=3"),'KILL 12;'),
M('Expert','x3','Tuning konfigurasi server','Monitoring Server',
 'Parameter server memengaruhi kapasitas dan diagnosa.\n```\nSHOW VARIABLES;\nSET GLOBAL max_connections = 200;\n```\nslow_query_log mencatat query lambat; log_bin untuk replikasi dan point-in-time recovery.',
 'Server menolak koneksi saat promo. Set max_connections ke 200, aktifkan slow_query_log, set long_query_time ke 2, dan aktifkan log_bin.',TOKO,
 S("SELECT COUNT(*)=4 FROM _vars WHERE (name='max_connections' AND value='200') OR (name='slow_query_log' AND value='ON') OR (name='long_query_time' AND value='2') OR (name='log_bin' AND value='ON')"),
 'SET GLOBAL max_connections=200;\nSET GLOBAL slow_query_log=ON;\nSET GLOBAL long_query_time=2;\nSET GLOBAL log_bin=ON;'),
M('Expert','x4','Window function peringkat','Bu Rina (Kepala Toko)',
 'Window function menghitung tanpa meringkas baris.\n```\nRANK() OVER (PARTITION BY kategori ORDER BY harga DESC)\n```',
 'Tampilkan kategori, nama, harga, dan peringkat harga di dalam kategorinya (termahal = 1).',TOKO,
 R('SELECT kategori,nama,harga,RANK() OVER(PARTITION BY kategori ORDER BY harga DESC) FROM produk'),
 'SELECT kategori, nama, harga, RANK() OVER (PARTITION BY kategori ORDER BY harga DESC) AS peringkat FROM produk;'),
M('Expert','x5','Struktur organisasi rekursif','HRD',
 'Recursive CTE menelusuri data hierarki.\n```\nWITH RECURSIVE t AS (\n  SELECT ... WHERE atasan IS NULL\n  UNION ALL\n  SELECT ... FROM k JOIN t ON k.atasan = t.id\n) SELECT * FROM t;\n```',
 'Tampilkan nama dan level setiap karyawan (pimpinan tertinggi = level 1).',
 "CREATE TABLE karyawan(id INTEGER PRIMARY KEY, nama TEXT, atasan INT); INSERT INTO karyawan VALUES(1,'Direktur',NULL),(2,'Manajer IT',1),(3,'DBA Senior',2),(4,'DBA Junior',3),(5,'Manajer Sales',1);",
 R('WITH RECURSIVE t(id,nama,l) AS(SELECT id,nama,1 FROM karyawan WHERE atasan IS NULL UNION ALL SELECT k.id,k.nama,t.l+1 FROM karyawan k JOIN t ON k.atasan=t.id) SELECT nama,l FROM t'),
 'WITH RECURSIVE t(id,nama,level) AS (\n SELECT id,nama,1 FROM karyawan WHERE atasan IS NULL\n UNION ALL\n SELECT k.id,k.nama,t.level+1 FROM karyawan k JOIN t ON k.atasan=t.id\n) SELECT nama, level FROM t;'),
M('Expert','x6','Bersihkan duplikat dan cegah lagi','Bu Ayu (Auditor)',
 'Hapus duplikat dengan menyisakan id terkecil, lalu pasang UNIQUE INDEX agar tidak terulang.\n```\nDELETE FROM t WHERE id NOT IN (SELECT MIN(id) FROM t GROUP BY kolom);\nCREATE UNIQUE INDEX ux ON t(kolom);\n```',
 'Tabel member punya email ganda. Sisakan satu per email (id terkecil) dan cegah duplikat baru.',
 "CREATE TABLE member(id INTEGER PRIMARY KEY, email TEXT); INSERT INTO member VALUES(1,'a@x.id'),(2,'b@x.id'),(3,'a@x.id'),(4,'c@x.id'),(5,'b@x.id');",
 S("SELECT (SELECT group_concat(id) FROM member)='1,2,4' AND EXISTS(SELECT 1 FROM pragma_index_list('member') WHERE \"unique\"=1)"),
 'DELETE FROM member WHERE id NOT IN (SELECT MIN(id) FROM member GROUP BY email);\nCREATE UNIQUE INDEX ux_email ON member(email);'),
M('Expert','x7','Kelola akses dengan ROLE','Pak Dimas (IT Lead)',
 'Role mengelompokkan hak akses sehingga mudah diberikan ke banyak user.\n```\nCREATE ROLE analis;\nGRANT SELECT ON tabel TO analis;\nGRANT analis TO budi;\n```',
 'Buat role analis dengan SELECT pada produk dan pesanan. Buat user rani dan tono, lalu berikan role itu ke keduanya.',TOKO,
 S("SELECT (SELECT COUNT(*) FROM _roles WHERE role='analis' AND user IN('rani','tono'))=2 AND (SELECT COUNT(*) FROM _grants WHERE grantee='analis' AND priv='SELECT' AND obj IN('produk','pesanan'))=2"),
 "CREATE ROLE analis;\nGRANT SELECT ON produk TO analis;\nGRANT SELECT ON pesanan TO analis;\nCREATE USER rani IDENTIFIED BY 'rani123';\nCREATE USER tono IDENTIFIED BY 'tono123';\nGRANT analis TO rani;\nGRANT analis TO tono;"),
M('Expert','x8','Proyek akhir: dashboard web','Direktur',
 'Gabungkan JOIN, agregasi, dan tampilan web.\n```\nSELECT pl.nama, SUM(ps.jumlah*pr.harga) AS total ... GROUP BY pl.id\n```',
 'Buat dashboard web berisi setiap pelanggan yang pernah memesan beserta total belanjanya.',TOKO,
 {type:'web', sql:'SELECT pl.nama,SUM(ps.jumlah*pr.harga) FROM pesanan ps JOIN pelanggan pl ON pl.id=ps.pelanggan_id JOIN produk pr ON pr.id=ps.produk_id GROUP BY pl.id'},
 WEB_DASH.replace(/\/\/ Tampilkan[^\n]*/, 'db.query("SELECT pl.nama n, SUM(ps.jumlah*pr.harga) t FROM pesanan ps JOIN pelanggan pl ON pl.id=ps.pelanggan_id JOIN produk pr ON pr.id=ps.produk_id GROUP BY pl.id")\n  .then(r => app.innerHTML = r.map(x => `<p>${x.n}: <b>${x.t}</b></p>`).join(""));'),
 {app:'web', starter:WEB_DASH}),
M('Mahir','h8','CTE: produk di atas rata-rata','Bu Rina (Kepala Toko)',
 'Common Table Expression (CTE) membuat query bertahap lebih rapi dan mudah dibaca.\n```\nWITH rata AS (\n  SELECT kategori, AVG(harga) AS avg_h FROM produk GROUP BY kategori\n)\nSELECT p.nama, p.harga FROM produk p JOIN rata r ON p.kategori = r.kategori WHERE p.harga > r.avg_h;\n```',
 'Tampilkan nama dan harga produk yang harganya lebih tinggi dari rata-rata harga di kategorinya sendiri.',TOKO,
 R('WITH rata AS (SELECT kategori, AVG(harga) AS avg_h FROM produk GROUP BY kategori) SELECT p.nama, p.harga FROM produk p JOIN rata r ON p.kategori=r.kategori WHERE p.harga > r.avg_h'),
 'WITH rata AS (\n  SELECT kategori, AVG(harga) AS avg_h FROM produk GROUP BY kategori\n)\nSELECT p.nama, p.harga FROM produk p JOIN rata r ON p.kategori = r.kategori WHERE p.harga > r.avg_h;'),
M('Expert','x9','Partisi tabel transaksi per tahun','Pak Dimas (IT Lead)',
 'Partisi horizontal memecah tabel besar per periode agar query arsip lebih cepat, lalu disatukan lewat VIEW bila perlu laporan gabungan.\n```\nCREATE TABLE t_2025 AS SELECT * FROM transaksi WHERE tahun = 2025;\nCREATE VIEW v_all AS SELECT * FROM t_2025 UNION ALL SELECT * FROM t_2026;\n```',
 'Tabel transaksi mulai berat. Buat tabel partisi `transaksi_2025` (tahun=2025) dan `transaksi_2026` (tahun=2026), lalu buat VIEW `v_transaksi` yang menggabungkan keduanya dengan UNION ALL.',
 "CREATE TABLE transaksi(id INTEGER PRIMARY KEY, tahun INT, nominal INT); INSERT INTO transaksi VALUES(1,2025,100000),(2,2025,250000),(3,2026,400000),(4,2026,150000),(5,2026,300000);",
 S("SELECT (SELECT COUNT(*) FROM transaksi_2025)=2 AND (SELECT COUNT(*) FROM transaksi_2026)=3 AND (SELECT COUNT(*) FROM v_transaksi)=5"),
 "CREATE TABLE transaksi_2025 AS SELECT * FROM transaksi WHERE tahun = 2025;\nCREATE TABLE transaksi_2026 AS SELECT * FROM transaksi WHERE tahun = 2026;\nCREATE VIEW v_transaksi AS SELECT * FROM transaksi_2025 UNION ALL SELECT * FROM transaksi_2026;"),
M('Expert','x10','Replikasi otomatis ke tabel replica','Pak Dimas (IT Lead)',
 'Replikasi menjaga salinan data tetap sinkron untuk failover dan pembacaan laporan. Di SQLite kita simulasikan dengan tabel replica + trigger AFTER INSERT.\n```\nCREATE TABLE produk_replica AS SELECT * FROM produk;\nCREATE TRIGGER trg_rep AFTER INSERT ON produk BEGIN\n  INSERT INTO produk_replica VALUES(NEW.id, NEW.nama, NEW.kategori, NEW.harga, NEW.stok);\nEND;\n```',
 'Buat tabel `produk_replica` berisi salinan awal `produk`, pasang trigger `trg_replika` (AFTER INSERT ON produk) agar setiap produk baru otomatis masuk ke `produk_replica`, lalu uji dengan INSERT produk baru: id 7, nama `Headset`, kategori `Aksesoris`, harga 320000, stok 10.',TOKO,
 S("SELECT (SELECT COUNT(*) FROM produk_replica)=7 AND EXISTS(SELECT 1 FROM produk_replica WHERE id=7 AND nama='Headset') AND EXISTS(SELECT 1 FROM sqlite_master WHERE type='trigger' AND name='trg_replika')"),
 "CREATE TABLE produk_replica AS SELECT * FROM produk;\nCREATE TRIGGER trg_replika AFTER INSERT ON produk BEGIN\n  INSERT INTO produk_replica VALUES(NEW.id, NEW.nama, NEW.kategori, NEW.harga, NEW.stok);\nEND;\nINSERT INTO produk VALUES(7,'Headset','Aksesoris',320000,10);"),
];
